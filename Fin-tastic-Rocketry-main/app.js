(() => {
  'use strict';
  const config = window.FTR_CONFIG || {};
  const pages = new Set(['home','about','team','engineering','technical','updates','support','donate','outreach','get-involved']);
  const nav = document.getElementById('primaryNav');
  const menuToggle = document.getElementById('menuToggle');
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  function showPage(page, updateHistory = true) {
    const target = pages.has(page) ? page : 'home';
    document.querySelectorAll('[data-page]').forEach(section => {
      const active = section.dataset.page === target;
      section.classList.toggle('active', active);
      section.setAttribute('aria-hidden', active ? 'false' : 'true');
    });
    document.querySelectorAll('[data-nav]').forEach(link => {
      const active = link.dataset.nav === target;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    if (updateHistory && location.hash !== `#${target}`) history.pushState({page: target}, '', `#${target}`);
    if (nav) nav.classList.remove('open');
    if (menuToggle) {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation');
    }
    window.scrollTo({top: 0, behavior: 'instant'});
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-nav]');
    if (!link) return;
    event.preventDefault();
    showPage(link.dataset.nav);
  });
  window.addEventListener('popstate', () => showPage(location.hash.slice(1), false));
  window.addEventListener('hashchange', () => {
    const hash = location.hash.slice(1);
    if (pages.has(hash)) showPage(hash, false);
  });
  showPage(location.hash.slice(1) || 'home', false);

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    });
  }

  const donationAction = document.getElementById('donationAction');
  if (donationAction && config.donationUrl) {
    const link = document.createElement('a');
    link.className = 'button button-primary';
    link.href = config.donationUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Open official contribution page ↗';
    const note = document.createElement('p');
    note.className = 'form-note';
    note.textContent = 'You are leaving this website for the official contribution page. Review its recipient and terms before completing a contribution.';
    donationAction.replaceChildren(link, note);
  }

  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const subject = `Fin-tastic Rocketry inquiry — ${data.get('interest')}`;
      const body = [
        `Name: ${data.get('name')}`,
        `Email: ${data.get('email')}`,
        `Inquiry type: ${data.get('interest')}`,
        '',
        'Message:',
        data.get('message')
      ].join('\n');
      if (config.contactEmail && config.contactEmail.includes('@')) {
        const mailto = `mailto:${encodeURIComponent(config.contactEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.location.href = mailto;
        if (status) status.textContent = 'Your email app should open with the message prepared. Review it and send it from your email account.';
      } else {
        if (status) status.textContent = 'The form is ready, but no official inbox is configured yet. Add contactEmail in assets/config.js. Your information has not been sent or stored.';
      }
    });
  }
})();
