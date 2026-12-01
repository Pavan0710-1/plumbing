import config from './config.js';

const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#main-nav');
if (menu && navigation) {
  document.body.classList.add('has-menu');
  const closeMenu = () => menu.setAttribute('aria-expanded', 'false');
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') === 'true';
    menu.setAttribute('aria-expanded', String(!open));
  });
  navigation.addEventListener('click', closeMenu);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menu.focus();
    }
  });
}

const issue = document.querySelector('[data-issue]');
if (issue) {
  const results = document.querySelectorAll('[data-result]');
  const showRecommendation = () => {
    const selected = issue.elements.flooding.checked ? 'emergency-plumbing' : issue.elements.issue.value;
    results.forEach(result => { result.hidden = result.dataset.result !== selected; });
  };
  issue.addEventListener('change', showRecommendation);
  showRecommendation();
  issue.hidden = false;
  document.querySelector('[data-issue-fallback]').hidden = true;
}

const house = document.querySelector('[data-house]');
if (house) {
  const controls = house.querySelectorAll('[data-house-select]');
  const results = house.querySelectorAll('[data-house-result]');

  house.addEventListener('click', event => {
    const choice = event.target.closest('[data-house-select]');
    if (!choice || choice.getAttribute('aria-pressed') === 'true') return;
    const selected = choice.dataset.houseSelect;
    controls.forEach(control => {
      control.setAttribute('aria-pressed', String(control.dataset.houseSelect === selected));
    });
    results.forEach(result => {
      result.hidden = result.dataset.houseResult !== selected;
    });
  });

  house.querySelectorAll('[data-house-controls]').forEach(group => { group.hidden = false; });
}

const coverage = document.querySelector('[data-coverage]');
if (coverage) {
  const result = document.querySelector('.coverage-result');
  coverage.hidden = false;
  document.querySelector('[data-coverage-fallback]').hidden = true;
  const normalize = value => value.trim().toLocaleLowerCase('en-AU').replace(/\s+/g, ' ');
  coverage.addEventListener('submit', event => {
    event.preventDefault();
    const search = normalize(coverage.elements.suburb.value);
    const matches = config.areas.filter(area => normalize(area.name) === search || area.postcode === search);
    if (!search) {
      result.textContent = 'Enter a suburb or a four-digit postcode.';
      return;
    }
    const names = matches.map(area => `${area.name} (${area.postcode})`);
    result.textContent = names.length
      ? `${names.join(', ')} is in our example coverage area.`
      : 'That location isn’t listed in the demo coverage. Try the exact suburb name or a four-digit postcode.';
  });
}

for (const comparison of document.querySelectorAll('[data-comparison]')) {
  const range = comparison.querySelector('input');
  const image = comparison.querySelector('.comparison-image');
  const render = () => {
    image.style.setProperty('--split', range.value + '%');
    range.setAttribute('aria-valuetext', range.value + '% before image visible');
  };
  range.addEventListener('input', render);
  render();
}

const quote = document.querySelector('[data-quote]');
if (quote) {
  const steps = Array.from(quote.querySelectorAll('[data-step]'));
  const indicators = Array.from(quote.querySelectorAll('.progress li'));
  const summary = quote.querySelector('[data-quote-summary]');
  const success = quote.querySelector('[data-quote-success]');
  const service = quote.elements.service;
  let index = 0;
  const choice = new URLSearchParams(location.search).get('service');

  function focusStep() {
    steps[index].querySelector('legend').focus();
  }
  function showStep(next, focus = true) {
    index = next;
    steps.forEach((step, position) => {
      step.hidden = position !== index;
      step.disabled = position !== index;
    });
    indicators.forEach((indicator, position) => {
      if (position === index) indicator.setAttribute('aria-current', 'step');
      else indicator.removeAttribute('aria-current');
    });
    if (index === steps.length - 1) {
      const details = [
        ['Service', service.selectedOptions[0].textContent],
        ['Location', quote.elements.location.value],
        ['Issue', quote.elements.description.value],
        ['Name', quote.elements.name.value],
        ['Email', quote.elements.email.value],
      ];
      summary.replaceChildren();
      for (const [title, value] of details) {
        const label = document.createElement('dt');
        const item = document.createElement('dd');
        label.textContent = title;
        item.textContent = value;
        summary.append(label, item);
      }
    }
    if (focus) focusStep();
  }
  function reset(focus = false) {
    quote.reset();
    if (choice && Array.from(service.options).some(option => option.value === choice)) service.value = choice;
    success.hidden = true;
    quote.querySelector('.progress').hidden = false;
    showStep(0, focus);
  }
  function advance() {
    for (const field of steps[index].querySelectorAll('input, textarea, select')) {
      if (!field.reportValidity()) return;
    }
    showStep(index + 1);
  }
  quote.addEventListener('click', event => {
    if (event.target.closest('[data-next]')) advance();
    if (event.target.closest('[data-back]')) showStep(index - 1);
    if (event.target.closest('[data-quote-reset]')) reset(true);
  });
  quote.addEventListener('input', event => {
    const field = event.target;
    if (field.required && typeof field.setCustomValidity === 'function') {
      field.setCustomValidity(field.value && !field.value.trim() ? 'Enter a value, rather than only spaces.' : '');
    }
  });
  quote.addEventListener('submit', event => {
    event.preventDefault();
    if (index !== steps.length - 1) {
      advance();
      return;
    }
    steps[index].hidden = true;
    steps[index].disabled = true;
    summary.replaceChildren();
    quote.reset();
    quote.querySelector('.progress').hidden = true;
    success.hidden = false;
    success.focus();
  });
  reset();
  quote.hidden = false;
  document.querySelector('[data-demo-fallback]').hidden = true;
}

const booking = document.querySelector('[data-booking]');
if (booking) {
  const { weekdays, times, weeksAhead } = config.booking;
  const { date, time, service } = booking.elements;
  const result = booking.querySelector('[data-booking-result]');
  const dayFormatter = new Intl.DateTimeFormat('en-AU', {
    timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
  const today = Object.fromEntries(new Intl.DateTimeFormat('en-AU', {
    timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts().map(part => [part.type, part.value]));
  const firstDay = new Date(Date.UTC(Number(today.year), Number(today.month) - 1, Number(today.day)));
  const lastDay = new Date(firstDay);
  lastDay.setUTCDate(lastDay.getUTCDate() + weeksAhead * 7);
  date.min = firstDay.toISOString().slice(0, 10);
  date.max = lastDay.toISOString().slice(0, 10);
  for (const window of times) time.add(new Option(window, window));

  function selectedDate() {
    return new Date(date.value + 'T00:00:00Z');
  }
  function validateDate() {
    const weekday = selectedDate().getUTCDay();
    date.setCustomValidity(date.value && !weekdays.includes(weekday)
      ? 'Choose a day within the example booking schedule.' : '');
  }
  booking.addEventListener('input', () => {
    validateDate();
    result.hidden = true;
    result.replaceChildren();
  });
  booking.addEventListener('submit', event => {
    event.preventDefault();
    validateDate();
    if (!booking.reportValidity()) return;
    const title = document.createElement('h2');
    title.textContent = 'Demo appointment preview';
    const schedule = document.createElement('p');
    schedule.textContent = `${service.selectedOptions[0].textContent} · ${dayFormatter.format(selectedDate())} · ${time.value} Sydney time`;
    const notice = document.createElement('p');
    notice.textContent = 'This is a simulation. No appointment has been booked.';
    result.replaceChildren(title, schedule, notice);
    result.hidden = false;
    result.focus();
  });
  booking.hidden = false;
  document.querySelector('[data-demo-fallback]').hidden = true;
}

const waterVisual = document.querySelector('[data-water]');
if (waterVisual) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const surface = waterVisual.querySelector('.water-effect');
  let lastRipple = Number.NEGATIVE_INFINITY;
  function ripple(event, interval) {
    const now = performance.now();
    if (motion.matches || now - lastRipple < interval || surface.childElementCount >= 3) return;
    lastRipple = now;
    const rect = waterVisual.getBoundingClientRect();
    const ring = document.createElement('span');
    ring.className = 'ripple';
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    ring.style.setProperty('--x', x + 'px');
    ring.style.setProperty('--y', y + 'px');
    if (event.pointerType === 'mouse') {
      waterVisual.style.setProperty('--water-x', ((x / rect.width - 0.5) * 8) + 'px');
      waterVisual.style.setProperty('--water-y', ((y / rect.height - 0.5) * 8) + 'px');
    }
    ring.addEventListener('animationend', () => ring.remove(), { once: true });
    surface.append(ring);
  }
  waterVisual.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse') ripple(event, 290);
  }, { passive: true });
  waterVisual.addEventListener('pointerleave', () => {
    waterVisual.style.removeProperty('--water-x');
    waterVisual.style.removeProperty('--water-y');
  });
  waterVisual.addEventListener('pointerdown', event => ripple(event, 0), { passive: true });
}
