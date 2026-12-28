/* Never Gave Up Security: scroll reveals, section bar, service tabs, photo cards, gallery viewer and enquiry form */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- Sections rise into place as you reach them ---------- */

  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const arrive = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("is-in");
          arrive.unobserve(e.target);
        }),
      { rootMargin: "99999px 0px -8%" } // anything already scrolled past counts as reached
    );
    $$(".split > *, .statement, .row-head, .benefits li, .tabs, .letters figure, .cards, .shot, .also > div, .closing > *, .direct > div").forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      const order = [...el.parentElement.children].indexOf(el);
      el.style.setProperty("--wait", `${Math.min(order, 4) * 0.08}s`);
      el.classList.add("reveal");
      arrive.observe(el);
    });
  }

  /* ---------- Services menu: Escape closes it ---------- */

  const group = $(".has-drop");
  group.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    $("a", group).focus();
    group.classList.add("is-shut");
  });
  ["pointerenter", "focusout"].forEach((type) => group.addEventListener(type, () => group.classList.remove("is-shut")));

  /* ---------- Section bar: underlines the part being read ---------- */

  const jumps = $$(".jump a");
  if (jumps.length) {
    const targets = jumps.map((a) => $(a.hash));
    let here;
    const spy = () => {
      const line = innerHeight * 0.4;
      let n = targets.findLastIndex((t) => t.getBoundingClientRect().top <= line);
      n = Math.max(n, 0);
      if (n === here) return;
      here = n;
      jumps.forEach((a, i) => {
        a.classList.toggle("is-here", i === n);
        i === n ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
      });
      jumps[n].closest("ul").scrollTo({ left: jumps[n].offsetLeft - 24, behavior: "smooth" });
    };
    addEventListener("scroll", spy, { passive: true });
    spy();
  }

  /* ---------- Service tabs ---------- */

  const tabs = $$("[role=tab]");
  const select = (n, focus) => {
    tabs.forEach((t, i) => {
      const on = i === n;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      panel.hidden = !on;
      panel.classList.toggle("is-new", on);
    });
    const bar = tabs[n].parentElement;
    bar.scrollTo({ left: tabs[n].offsetLeft - bar.offsetLeft - 24, behavior: "smooth" });
    if (focus) tabs[n].focus({ preventScroll: true });
  };
  tabs.forEach((t, n) => {
    t.addEventListener("click", () => select(n));
    t.addEventListener("keydown", (e) => {
      const to = { ArrowRight: n + 1, ArrowLeft: n - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      select((to + tabs.length) % tabs.length, true);
    });
  });

  /* ---------- Photo cards ---------- */

  const cards = $(".cards");
  if (cards) {
    const [back, next] = $$("[data-slide]");
    const ends = () => {
      back.disabled = cards.scrollLeft < 8;
      next.disabled = cards.scrollLeft > cards.scrollWidth - cards.clientWidth - 8;
    };
    [back, next].forEach((b) =>
      b.addEventListener("click", () => cards.scrollBy({ left: +b.dataset.slide * (cards.firstElementChild.offsetWidth + 20), behavior: "smooth" }))
    );
    cards.addEventListener("scroll", ends, { passive: true });
    addEventListener("resize", ends);
    ends();
  }

  /* ---------- The time in Germiston ---------- */

  const clock = $(".now");
  if (clock) {
    const format = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Africa/Johannesburg" });
    const tick = () => (clock.textContent = `It is ${format.format(new Date())} in Germiston, and we are on duty.`);
    tick();
    setInterval(tick, 10000);
  }

  /* ---------- Gallery viewer ---------- */

  const viewer = $(".viewer");
  if (viewer) {
    const shots = $$(".shot");
    let at = 0;
    const show = (n) => {
      at = (n + shots.length) % shots.length;
      const from = $("img", shots[at]);
      const img = new Image();
      img.src = shots[at].dataset.full;
      img.alt = from.alt;
      $(".viewer img").replaceWith(img);
      $("[data-count]").textContent = `${at + 1} of ${shots.length}`;
    };
    shots.forEach((s, n) => s.addEventListener("click", () => { show(n); viewer.showModal(); }));
    $$("[data-step]").forEach((b) => b.addEventListener("click", () => show(at + +b.dataset.step)));
    $("[data-close]").addEventListener("click", () => viewer.close());
    viewer.addEventListener("close", () => shots[at].focus());
    viewer.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") show(at + 1);
      if (e.key === "ArrowLeft") show(at - 1);
    });
    let x;
    viewer.addEventListener("touchstart", (e) => (x = e.touches.length === 1 ? e.touches[0].clientX : undefined), { passive: true });
    viewer.addEventListener("touchend", (e) => {
      if (x === undefined) return;
      const by = e.changedTouches[0].clientX - x;
      if (Math.abs(by) > 50) show(at + (by < 0 ? 1 : -1));
    });
  }

  /* ---------- Enquiry form: writes the message, then opens WhatsApp or email with it ready to send ---------- */

  const form = $("form");
  if (form) {
    const value = (name) => (new FormData(form).get(name) || "").trim();
    const message = () => {
      const lines = [`Hello Never Gave Up Security${value("name") ? `, my name is ${value("name")}` : ""}.`];
      if (value("service")) lines.push(`I am looking for: ${value("service")}`);
      if (value("area")) lines.push(`Area: ${value("area")}`);
      if (value("phone")) lines.push(`Phone: ${value("phone")}`);
      if (value("notes")) lines.push("", value("notes"));
      return lines.join("\n");
    };
    const preview = $("output");
    const update = () => (preview.textContent = message());

    const wanted = new URLSearchParams(location.search).get("service");
    const chip = $$("[name=service]").find((c) => c.dataset.key === wanted);
    if (chip) chip.checked = true;
    update();

    const rules = {
      name: () => (value("name") ? "" : "Please enter your name."),
      phone: () => (/^\+?[\d\s()-]{9,20}$/.test(value("phone")) ? "" : "Please enter a phone number we can call, such as 082 123 4567."),
    };
    const check = (name) => {
      const input = form.elements[name];
      const error = rules[name]();
      $(`#${name}-error`).textContent = error;
      input.setAttribute("aria-invalid", !!error);
      return !error;
    };
    form.addEventListener("input", (e) => {
      update();
      if (e.target.getAttribute("aria-invalid") === "true") check(e.target.name);
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const bad = Object.keys(rules).filter((name) => !check(name));
      if (bad.length) return form.elements[bad[0]].focus();
      const text = encodeURIComponent(message());
      if (e.submitter?.value === "email") {
        location.href = `mailto:info@nevergaveupsecurity.co.za?subject=${encodeURIComponent("Security enquiry")}&body=${text.replace(/%0A/g, "%0D%0A")}`;
      } else {
        open(`https://wa.me/27645315353?text=${text}`, "_blank", "noopener");
      }
    });
  }
})();
