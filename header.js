/* Shared header: the time in Germiston, the gliding marker, the services panel and the phone menu */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const mast = $(".mast");
  const nav = $(".mast-nav");

  const format = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Africa/Johannesburg" });
  const tick = () => ($("[data-duty]").textContent = `It is ${format.format(new Date())} in Germiston`);
  tick();
  setInterval(tick, 10000);

  const stick = () => mast.classList.toggle("is-stuck", mast.getBoundingClientRect().top <= 0 && scrollY > 0);
  addEventListener("scroll", stick, { passive: true });
  stick();

  /* ---------- Red marker: rests under the current page and glides to the link you point at ---------- */

  const links = $$("a", nav);
  const marker = nav.appendChild(Object.assign(document.createElement("span"), { className: "mast-marker" }));
  const current = $("[aria-current]", nav);
  const moveTo = (a) => {
    if (!a) return (marker.style.opacity = 0);
    const pad = parseFloat(getComputedStyle(a).paddingLeft);
    const left = a.getBoundingClientRect().left - nav.getBoundingClientRect().left + pad;
    marker.style.opacity = 1;
    marker.style.transform = `translateX(${left}px) scaleX(${a.offsetWidth - pad * 2})`;
  };
  const rest = () => moveTo(panel.classList.contains("is-open") ? $("a", group) : current);
  links.forEach((a) => {
    a.addEventListener("pointerenter", () => moveTo(a));
    a.addEventListener("focus", () => moveTo(a));
  });
  nav.addEventListener("pointerleave", () => rest());
  nav.addEventListener("focusout", () => rest());
  addEventListener("resize", () => rest());
  document.fonts.ready.then(() => rest());

  /* ---------- Services panel: opens on hover, or with its own button for touch and keyboard ---------- */

  const group = $(".mast-item", nav);
  const toggle = $(".mast-toggle", nav);
  const panel = $(".mast-panel");
  const shade = $(".mast-shade");
  const inside = (el) => group.contains(el) || panel.contains(el);
  let timer;
  const open = (on, delay = 0) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      [group, panel, shade].forEach((el) => el.classList.toggle("is-open", on));
      toggle.setAttribute("aria-expanded", on);
      rest();
    }, delay);
  };
  [group, panel].forEach((el) => {
    el.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && open(true, 110));
    el.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && open(false, 220));
    el.addEventListener("focusout", (e) => e.relatedTarget && !inside(e.relatedTarget) && open(false));
  });
  toggle.addEventListener("click", () => open(!panel.classList.contains("is-open")));
  document.addEventListener("pointerdown", (e) => !inside(e.target) && open(false));
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !panel.classList.contains("is-open")) return;
    if (inside(document.activeElement)) toggle.focus();
    open(false);
  });
  panel.addEventListener("click", (e) => e.target.closest("a") && open(false));
  nav.classList.add("has-marker");
  rest();

  const photos = $$(".mast-photos figure");
  const show = (n) => photos.forEach((f, i) => f.classList.toggle("is-on", i === n));
  $$(".mast-services a").forEach((a, n) => ["pointerenter", "focus"].forEach((type) => a.addEventListener(type, () => show(n))));

  /* ---------- Phone menu ---------- */

  const menu = $(".mast-menu");
  $(".mast-burger").addEventListener("click", () => menu.showModal());
  $(".mast-close").addEventListener("click", () => menu.close());
  menu.addEventListener("click", (e) => e.target.closest("a") && menu.close());
  matchMedia("(min-width: 64.01rem)").addEventListener("change", (e) => e.matches && menu.close());
})();
