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
  const choices = Array.from(house.querySelectorAll('[data-house-flow]'));
  const layers = house.querySelectorAll('[data-house-layer]');
  const replay = house.querySelector('[data-house-replay]');
  const key = house.querySelector('[data-house-key]');
  const canvas = house.querySelector('.house-trace');
  const drawing = canvas.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const layerDetails = {
    supply: {
      colour: '#d9fa57', label: 'Water supply shown',
      path: 'M 634 202 H 602 Q 592 202 592 218 V 326 Q 592 344 575 344 V 363 H 454 Q 434 363 434 346 V 301 Q 434 290 422 290 H 416 M 454 363 H 246 Q 224 363 224 346 V 289 Q 224 278 212 278 H 208',
    },
    drainage: {
      colour: '#ffb281', label: 'Drainage route shown',
      path: 'M 194 279 H 208 V 301 Q 208 310 198 310 H 191 Q 181 310 181 322 V 379 Q 181 410 217 410 H 677 M 388 300 V 378 Q 388 410 355 410',
    },
  };
  const canTrace = drawing && typeof Path2D === 'function';
  const paths = canTrace && Object.fromEntries(Object.entries(layerDetails).map(([id, detail]) => [id, new Path2D(detail.path)]));
  let frame;
  let currentLayer;

  function renderTrace(offset = 0) {
    const { colour } = layerDetails[currentLayer];
    const path = paths[currentLayer];
    drawing.clearRect(0, 0, 750, 500);
    drawing.lineJoin = 'round';
    drawing.lineCap = 'round';
    drawing.setLineDash([]);
    drawing.strokeStyle = '#111522';
    drawing.lineWidth = 8;
    drawing.stroke(path);
    drawing.strokeStyle = colour;
    drawing.lineWidth = 4.5;
    drawing.stroke(path);
    drawing.strokeStyle = '#ffffff';
    drawing.lineWidth = 3;
    drawing.setLineDash([5, 25]);
    drawing.lineDashOffset = -offset;
    drawing.stroke(path);
  }

  function showLayer(layer, animate = true) {
    if (!canTrace) return;
    currentLayer = layer;
    house.dataset.layer = layer;
    key.textContent = layerDetails[layer].label;
    layers.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.houseLayer === layer)));
    cancelAnimationFrame(frame);
    renderTrace();
    if (!animate || motion.matches) return;

    let start;
    function flow(timestamp) {
      start ??= timestamp;
      const elapsed = timestamp - start;
      renderTrace(Math.min(elapsed, 1250) / 6);
      if (elapsed < 1250) frame = requestAnimationFrame(flow);
    }
    frame = requestAnimationFrame(flow);
  }

  house.addEventListener('click', event => {
    const choice = event.target.closest('[data-house-select]');
    const layer = event.target.closest('[data-house-layer]');
    if (choice) {
      const selected = choice.dataset.houseSelect;
      controls.forEach(control => {
        control.setAttribute('aria-pressed', String(control.dataset.houseSelect === selected));
      });
      results.forEach(result => {
        result.hidden = result.dataset.houseResult !== selected;
      });
      showLayer(choices.find(control => control.dataset.houseSelect === selected).dataset.houseFlow);
    } else if (layer) {
      showLayer(layer.dataset.houseLayer);
    } else if (event.target.closest('[data-house-replay]')) {
      showLayer(currentLayer);
    }
  });

  house.querySelectorAll('[data-house-controls]').forEach(group => { group.hidden = false; });
  if (canTrace) {
    const density = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(750 * density);
    canvas.height = Math.round(500 * density);
    drawing.scale(canvas.width / 750, canvas.height / 500);
    house.querySelector('[data-house-layers]').hidden = false;
    replay.hidden = motion.matches;
    showLayer(choices[0].dataset.houseFlow, false);
    motion.addEventListener('change', () => {
      replay.hidden = motion.matches;
      if (motion.matches) showLayer(currentLayer, false);
    });
  }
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
