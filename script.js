/* Footer year, service panels, section bar, photo viewer, enquiry forms, mission statement and the slow settle on photos. */
(() => {
  const $$ = selector => [...document.querySelectorAll(selector)];
  document.querySelector('[data-year]').textContent = new Date().getFullYear();

  /* The panel being pointed at, or reached with the keyboard, opens and stays open. */
  const panels = $$('.panel');
  const open = panel => panels.forEach(item => item.classList.toggle('is-open', item === panel));
  panels.forEach(panel => {
    panel.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') open(panel); });
    panel.addEventListener('focusin', () => open(panel));
  });

  /* The bar under the header marks the section being read. */
  const jumps = $$('.jump a');
  if (jumps.length) {
    const bar = document.querySelector('.jump ul');
    const targets = jumps.map(link => document.querySelector(link.hash));
    let here = -1;
    const mark = () => {
      const line = bar.getBoundingClientRect().bottom + innerHeight * .3;
      const now = targets.findLastIndex(target => target.getBoundingClientRect().top <= line);
      if (now === here) return;
      here = now;
      jumps.forEach((link, index) => {
        link.classList.toggle('is-here', index === now);
        if (index === now) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
      });
      bar.scrollTo({ left: now < 0 ? 0 : jumps[now].offsetLeft - 24, behavior: 'smooth' });
    };
    addEventListener('scroll', mark, { passive: true });
    addEventListener('resize', mark);
    mark();
  }

  /* Gallery: a photo opens in the viewer. Arrow keys, buttons and swiping move between photos. */
  const viewer = document.querySelector('.viewer');
  if (viewer) {
    const shots = $$('.shot');
    const find = selector => viewer.querySelector(selector);
    let at = 0;
    let startX;
    const show = index => {
      at = (index + shots.length) % shots.length;
      const from = shots[at].querySelector('img');
      const photo = new Image(from.getAttribute('width'), from.getAttribute('height'));
      photo.src = from.getAttribute('src');
      photo.alt = from.alt;
      find('.viewer-photo').replaceChildren(photo);
      find('[data-count]').textContent = `${at + 1} of ${shots.length}`;
      find('[data-caption]').textContent = from.alt;
      new Image().src = shots[(at + 1) % shots.length].querySelector('img').getAttribute('src');
    };
    shots.forEach((shot, index) => shot.addEventListener('click', () => { show(index); viewer.showModal(); }));
    viewer.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => show(at + Number(button.dataset.step))));
    find('[data-close]').addEventListener('click', () => viewer.close());
    find('.viewer-photo').addEventListener('click', event => { if (event.target === event.currentTarget) viewer.close(); });
    viewer.addEventListener('close', () => shots[at].focus());
    viewer.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight') show(at + 1);
      if (event.key === 'ArrowLeft') show(at - 1);
    });
    viewer.addEventListener('touchstart', event => { startX = event.touches.length === 1 ? event.touches[0].clientX : undefined; }, { passive: true });
    viewer.addEventListener('touchend', event => {
      if (startX === undefined) return;
      const moved = event.changedTouches[0].clientX - startX;
      if (Math.abs(moved) > 50) show(at + (moved < 0 ? 1 : -1));
    });
  }

  /* EMAIL PAUSED: enquiries go by WhatsApp only. To send by email again, set this to true, do the same in send.php,
     and put the two buttons back in contact.html (the line is there as a comment). */
  const EMAIL_ON = false;

  /* Enquiry forms: the one on the Contact page, and the pop-up that Contact Us and Enquire buttons open on the other pages.
     Both open WhatsApp with the message filled in. With email on, both can also send to send.php, which emails the business. */
  const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12h15M12 5l7 7-7 7"/></svg>';
  const services = {
    residential: 'Residential Security',
    commercial: 'Commercial Security',
    patrol: 'Access & Patrol Guarding',
    events: 'Event & Function Security',
    bouncer: 'Bouncer Services',
    escort: 'Escort Services',
  };
  const rules = {
    name: value => value ? '' : 'Please enter your name.',
    phone: value => /^\+?[\d\s()-]{9,20}$/.test(value) && value.replace(/\D/g, '').length >= 9 ? '' : 'Please enter a phone number we can call, such as 082 123 4567.',
    email: value => !value || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) ? '' : 'Please check your email address.',
  };
  const enquiryForm = form => {
    const status = form.querySelector('.sent');
    const send = form.querySelector('[value="email"]'); // not there while email is paused
    const value = name => String(new FormData(form).get(name) || '').trim();
    const message = () => {
      const lines = [`Hello Never Gave Up Security${value('name') ? `, my name is ${value('name')}` : ''}.`];
      if (value('service')) lines.push(`I am looking for: ${value('service')}`);
      if (value('area')) lines.push(`Area: ${value('area')}`);
      if (value('phone')) lines.push(`Phone: ${value('phone')}`);
      if (value('email')) lines.push(`Email: ${value('email')}`);
      if (value('notes')) lines.push('', value('notes'));
      return lines.join('\n');
    };
    const mark = (name, error) => {
      form.querySelector(`[data-error="${name}"]`).textContent = error;
      form.elements[name].setAttribute('aria-invalid', String(Boolean(error)));
      return !error;
    };
    const check = name => mark(name, rules[name](value(name)));
    const say = (text, failed = false) => {
      status.textContent = text;
      status.classList.toggle('is-failed', failed);
    };
    const thank = () => {
      const done = document.createElement('div');
      done.className = 'thanks';
      done.tabIndex = -1;
      // LANDLINE: done.innerHTML = '<h3>Enquiry sent</h3><p></p><p>Need us right now? Call <a href="tel:+27117769081">011 776 9081</a>, day or night.</p>';
      done.innerHTML = '<h3>Enquiry sent</h3><p></p><p>Need us right now? Call <a href="tel:+27645315353">064 531 5353</a>, day or night.</p>';
      done.querySelector('p').textContent = `Thank you, ${value('name')}. We have your enquiry and will contact you on ${value('phone').replace(/ /g, '\u00a0')}.`;
      form.replaceWith(done);
      done.focus({ preventScroll: true });
      done.scrollIntoView({ block: 'nearest' });
    };
    form.addEventListener('input', event => {
      say('');
      if (event.target.getAttribute('aria-invalid') === 'true') check(event.target.name);
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (send?.disabled) return;
      const wrong = Object.keys(rules).filter(name => !check(name));
      if (wrong.length) { form.elements[wrong[0]].focus(); return; }
      if (!EMAIL_ON || !send || event.submitter?.value === 'whatsapp') {
        window.open(`https://wa.me/27645315353?text=${encodeURIComponent(message())}`, '_blank', 'noopener');
        say('Continue in WhatsApp to send your message.');
        return;
      }
      const label = send.innerHTML;
      send.disabled = true;
      send.textContent = 'Sending…';
      say('');
      let reply = {};
      try {
        const answer = await fetch('send.php', { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(40000) });
        reply = await answer.json();
      } catch { /* No connection, or the server gave no proper answer: handled below. */ }
      send.disabled = false;
      send.innerHTML = label;
      if (reply.ok) { thank(); return; }
      const errors = Object.entries(reply.errors || {}).filter(([name]) => name in rules);
      errors.forEach(([name, error]) => mark(name, error));
      if (errors.length) form.elements[errors[0][0]].focus();
      // LANDLINE: else say(reply.message || 'Your enquiry was not sent. Please call 011 776 9081 or send it on WhatsApp.', true);
      else say(reply.message || 'Your enquiry was not sent. Please call 064 531 5353 or send it on WhatsApp.', true);
    });
  };

  const page = document.querySelector('#enquiry form');
  if (page) {
    /* A link such as contact.html?service=events arrives with that service already chosen. */
    const wanted = services[new URLSearchParams(location.search).get('service')];
    if (wanted) {
      page.elements.service.value = wanted;
      document.querySelector('#enquiry').scrollIntoView({ behavior: 'instant' });
    }
    enquiryForm(page);
  } else {
    /* Without scripts these links simply go to the Contact page. */
    const popup = document.createElement('dialog');
    popup.className = 'popup';
    popup.setAttribute('aria-labelledby', 'popup-title');
    const field = (name, label, attributes, optional = false, wide = false) => `<div class="field${wide ? ' is-wide' : ''}"><label for="popup-${name}">${label}${optional ? ' <small>(optional)</small>' : ''}</label>${
      name === 'notes' ? `<textarea id="popup-notes" name="notes" ${attributes}></textarea>` : `<input id="popup-${name}" name="${name}" ${attributes}>`}${
      name in rules ? `<p class="error" id="popup-${name}-error" data-error="${name}"></p>` : ''}</div>`;
    const build = () => {
      /* LANDLINE: <a class="popup-number" href="tel:+27117769081">011 776 9081</a> */
      popup.innerHTML = `<div class="form-panel-side"><h2 id="popup-title">Send an enquiry</h2><p>Tell us what you need protected, or call us any time.</p><a class="popup-number" href="tel:+27645315353">064 531 5353</a></div>
        <div class="form-panel-main"><button class="popup-close" type="button" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>
        <form action="send.php" method="post" novalidate>
        <div class="field is-wide"><label for="popup-service">What do you need?</label><select id="popup-service" name="service"><option value="">Choose a service</option>${Object.values(services).map(service => `<option>${service.replace('&', '&amp;')}</option>`).join('')}</select></div>
        ${field('name', 'Your name', 'autocomplete="name" maxlength="80" required aria-describedby="popup-name-error"')}
        ${field('phone', 'Phone number', 'type="tel" autocomplete="tel" maxlength="20" required aria-describedby="popup-phone-error"')}
        ${field('email', 'Email', 'type="email" autocomplete="email" maxlength="120" aria-describedby="popup-email-error"', true)}
        ${field('area', 'Area', 'autocomplete="address-level2" maxlength="80"', true)}
        ${field('notes', 'Anything we should know?', 'rows="3" maxlength="600"', true, true)}
        <div class="extra" aria-hidden="true"><label>Leave this empty <input name="extra_details" tabindex="-1" autocomplete="off"></label></div>
        <div class="send">${EMAIL_ON ? `<button class="button primary" type="submit" value="email">Send Enquiry ${arrow}</button>` : ''}<button class="button ${EMAIL_ON ? 'outline' : 'primary'}" type="submit" value="whatsapp">Send on WhatsApp ${arrow}</button></div>
        <p class="sent" role="status"></p></form></div>`;
      popup.querySelector('.popup-close').addEventListener('click', () => popup.close());
      enquiryForm(popup.querySelector('form'));
    };
    document.body.append(popup);
    /* Closing keeps what was typed. After an enquiry is sent, the next opening starts fresh. */
    $$('main .button[href^="contact.html"], .extras a[href^="contact.html"]').forEach(link => link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      if (!popup.querySelector('form')) build();
      const wanted = services[new URL(link.href).searchParams.get('service')];
      if (wanted) popup.querySelector('select').value = wanted;
      popup.showModal();
    }));
    let pressed;
    popup.addEventListener('pointerdown', event => { pressed = event.target; });
    popup.addEventListener('click', event => { if (event.target === popup && pressed === popup) popup.close(); });
  }

  /* The mission statement lights up word by word as it is scrolled into view. */
  const light = document.querySelector('[data-light]');
  if (light && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    light.innerHTML = light.textContent.trim().split(/\s+/).map(word => `<span>${word}</span>`).join(' ');
    const words = [...light.children];
    const paint = () => {
      const box = light.getBoundingClientRect();
      const done = (innerHeight * .9 - box.top) / (innerHeight * .3 + box.height * .35);
      words.forEach((word, index) => word.classList.toggle('is-dim', index / words.length >= done));
    };
    addEventListener('scroll', paint, { passive: true });
    addEventListener('resize', paint);
    paint();
  }

  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }), { threshold: .1 });
    $$('[data-settle]').forEach(photo => observer.observe(photo));
  }
})();
