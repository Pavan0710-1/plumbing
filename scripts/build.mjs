import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const site = JSON.parse(await readFile(resolve(root, 'content/site.json'), 'utf8'));
const { business, services, hero, studio, estimate, cutaway, areas, projects, faqs, guides } = site;
const issuePath = '/services/#issue-finder';
const quotePath = '/request-a-quote/';
const emergencyPath = '/services/emergency-plumbing/';
const portfolio = site.portfolioUrl;
const routes = [];

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const serviceSlugs = services.map(service => service.slug);
if (serviceSlugs.some(slug => !slugPattern.test(slug)) ||
    new Set(serviceSlugs).size !== serviceSlugs.length ||
    !serviceSlugs.includes('emergency-plumbing')) {
  throw new Error('Use unique lowercase service slugs, including emergency-plumbing.');
}
if (!projects.length || projects.some(project => !slugPattern.test(project.id)) ||
    new Set(projects.map(project => project.id)).size !== projects.length) {
  throw new Error('Provide at least one project with a unique lowercase ID.');
}

function escape(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}
const e = escape;
const list = items => items.map(item => `<li>${e(item)}</li>`).join('');
const iconPaths = {
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  down: '<path d="M12 5v14m-6-6 6 6 6-6"/>',
  upRight: '<path d="M6 18 18 6M7 6h11v11"/>',
  pin: '<path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  bolt: '<path d="m13 2-8 12h6l-1 8 9-12h-6l1-8Z"/>',
  drain: '<circle cx="12" cy="12" r="9"/><path d="M6 10h12M6 14h12m-8-8v12m4-12v12"/>',
  drop: '<path d="M12 3C10 7 6 10 6 15a6 6 0 0 0 12 0c0-5-4-8-6-12Z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/>',
  tap: '<path d="M4 14v-3h10a5 5 0 0 1 5 5v2h-5v-2a1 1 0 0 0-1-1H4m5-4V5m-3 0h6m5 16h.01"/>',
  building: '<path d="M4 21h16M6 21V4h9v17m0-12h3v12M9 8h3m-3 4h3m-3 4h3"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-12 5h6"/>',
  check: '<path d="m5 12 5 5L20 7"/>',
};
function icon(name) {
  return `<svg class="icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] ?? iconPaths.drop}</svg>`;
}
const link = (href, label, className = 'button', arrow = 'arrow') =>
  `<a class="${className}" href="${e(href)}">${e(label)} ${icon(arrow)}</a>`;
const brand = `<a class="brand" href="/"><img src="/assets/brand.svg" width="43" height="43" alt=""><span>${e(business.name.replace(/ Plumbing$/, ''))} <small>${business.name.endsWith(' Plumbing') ? 'PLUMBING' : ''}</small></span></a>`;
const nav = [
  ['/water-lab/', 'Water lab'], ['/services/', 'Services'], ['/service-areas/', 'Service areas'],
  ['/projects/', 'Projects'], ['/about/', 'About'], ['/contact/', 'Contact'],
];
const navLinks = path => nav.map(([href, label]) => {
  const current = href === path ? ' aria-current="page"' : href !== '/' && path.startsWith(href) ? ' aria-current="location"' : '';
  return `<a href="${href}"${current}>${label}</a>`;
}).join('');
const demoStrip = business.demo ? `<div class="demo-strip"><div class="wrap demo-inner"><span><i aria-hidden="true"></i> Portfolio demonstration by <a href="${e(portfolio)}">PAVANP</a></span><a class="portfolio-link" href="${e(portfolio)}">Want a website like this? ${icon('upRight')}</a></div></div>` : '';
const emergencyLabel = 'Emergency help';
const header = path => `${demoStrip}<header class="header"><div class="wrap nav-wrap">${brand}
  <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="main-nav">Menu</button>
  <nav id="main-nav" aria-label="Main navigation">${navLinks(path)}</nav>
  <div class="nav-actions">${link(emergencyPath, 'Emergency', 'nav-urgent', 'bolt')}${link(quotePath, 'Request a quote', 'button nav-quote')}</div>
</div></header>`;
const footer = `<footer class="footer"><div class="wrap footer-grid"><div>${brand}
  <p>${e(business.region)}</p>${business.demo ? '<p>A demonstration plumbing website designed and developed by <a href="' + e(portfolio) + '">PAVANP</a>.</p>' : ''}</div>
  <div><strong>Explore</strong><a href="/services/">Plumbing services</a><a href="/projects/">Project showcases</a><a href="/faqs/">FAQs & guides</a><a href="/service-areas/">Service areas</a></div>
  <div><strong>Get in touch</strong><a href="/contact/">Contact</a><a href="${quotePath}">Request a quote</a><a href="${emergencyPath}">Emergency help</a><a href="/privacy/">Privacy information</a></div>
  </div><div class="wrap footer-bottom"><span>© ${e(business.name)}</span>${business.demo ? link(portfolio, 'Want a website like this?', 'text-link', 'upRight') : ''}</div></footer>
  <nav class="mobile-actions" aria-label="Quick contact">${link(emergencyPath, emergencyLabel, 'button button-outline', 'bolt')}${link(quotePath, 'Request a quote')}</nav>`;

function sectionHead(kicker, title, description = '') {
  return `<div class="section-head"><p class="kicker">${e(kicker)}</p><h2>${e(title)}</h2>${description ? `<p>${e(description)}</p>` : ''}</div>`;
}
function pageIntro(kicker, title, description, action = '') {
  return `<section class="page-intro"><div class="wrap"><p class="kicker">${e(kicker)}</p><h1>${e(title)}</h1><p>${e(description)}</p>${action}</div></section>`;
}
function cta(title, copy) {
  return `<section class="cta"><div class="wrap cta-inner"><div><h2>${e(title)}</h2><p>${e(copy)}</p></div>${link(quotePath, 'Request a quote', 'button button-accent')}</div></section>`;
}
function image(src, alt, options = '') {
  return `<img src="${e(src)}" alt="${e(alt)}" ${options}>`;
}
function serviceList() {
  return `<div class="service-grid">${services.map(service => `<a href="/services/${e(service.slug)}/" class="service-item" data-audience="${e((service.audiences || []).join(' '))}">
    <span class="service-icon">${icon(service.icon)}</span><h3>${e(service.name)}</h3><p>${e(service.short)}</p>${icon('upRight')}</a>`).join('')}</div>`;
}
function selector() {
  return `<section class="section issue-section" id="issue-finder"><div class="wrap issue-layout">
    ${sectionHead('PLUMBING ISSUE FINDER', 'Start with what you’re seeing.', 'Choose the closest match for a suggested service and practical next steps.')}
    <div class="issue-panel"><form data-issue hidden>
      <fieldset><legend>What’s happening?</legend><div class="issue-options">
      ${services.map(service => `<label><input type="radio" name="issue" value="${e(service.slug)}"><span>${icon(service.icon)}${e(service.issue)}</span></label>`).join('')}
      </div></fieldset>
      <label class="urgency-option"><input type="checkbox" name="flooding"> Water is actively spreading</label>
    </form><div class="issue-results" aria-live="polite">
      ${services.map(service => `<div class="issue-result" data-result="${e(service.slug)}" hidden><strong>Suggested service: ${e(service.name)}</strong><p>${e(service.guidance)}</p><div class="inline-links">
      ${link('/services/' + service.slug + '/', 'View service', 'text-link')}${link(quotePath + '?service=' + service.slug, 'Try a quote', 'text-link')}</div></div>`).join('')}
    </div><p data-issue-fallback>Choose a service from the links above to see guidance.</p></div>
  </div></section>`;
}
function comparison(project) {
  return `<figure class="comparison" data-comparison>
    <div class="comparison-image">
    ${image(project.after, project.afterAlt, 'width="768" height="512" loading="lazy"')}
    ${image(project.before, project.beforeAlt, 'class="comparison-before" width="768" height="512" loading="lazy"')}
    <span class="comparison-tag before-tag">Before</span><span class="comparison-tag after-tag">After</span><span class="comparison-marker" aria-hidden="true">↔</span>
    </div><figcaption><label for="compare-${e(project.id)}">Compare before and after<span>Illustrative images</span></label>
    <input id="compare-${e(project.id)}" type="range" min="0" max="100" value="50" aria-valuetext="50% before image visible"></figcaption>
  </figure>`;
}
function details(items) {
  return `<div class="details-list">${items.map(([title, content]) => `<details><summary>${e(title)}<span aria-hidden="true"></span></summary><div>${content}</div></details>`).join('')}</div>`;
}

function houseDemo() {
  if (!cutaway?.image) return '';
  const points = [
    { slug: 'leak-detection', label: 'Drip or damp patch', spot: 'kitchen', flow: 'supply', location: 'Kitchen sink' },
    { slug: 'bathroom-kitchen-plumbing', label: 'Fixture or fit-out', spot: 'bathroom', flow: 'supply', location: 'Bathroom basin' },
    { slug: 'hot-water-systems', label: 'No hot water', spot: 'cylinder', flow: 'supply', location: 'Hot water cylinder' },
    { slug: 'blocked-drains', label: 'Slow or blocked drain', spot: 'drain', flow: 'drainage', location: 'Main drain' },
  ].flatMap(point => {
    const service = services.find(item => item.slug === point.slug);
    return service ? [{ ...point, service }] : [];
  });
  if (!points.length) return '';

  return `<div class="house-demo" data-house>
      <div class="house-figure">
        <div class="house-toolbar">
          <p>Inside a home’s plumbing</p>
          <div class="house-layers" role="group" aria-label="Pipe overlay" data-house-layers hidden>
            <button type="button" data-house-layer="supply" aria-pressed="false">Water supply</button>
            <button type="button" data-house-layer="drainage" aria-pressed="false">Drainage</button>
          </div>
        </div>
        <div class="house-scene">
          ${image(cutaway.image, cutaway.imageAlt, 'width="1200" height="800" fetchpriority="high"')}
          <canvas class="house-trace" width="750" height="500" aria-hidden="true"></canvas>
          <div class="house-hotspots" data-house-controls hidden>
            ${points.map(({ service, label, spot, location }, index) => `<button class="hotspot hotspot-${spot}" type="button" aria-label="${e(location + ': ' + label)}" aria-controls="house-${e(service.slug)}" aria-pressed="${index === 0}" data-house-select="${e(service.slug)}">${icon(service.icon)}<span class="hotspot-label" aria-hidden="true">${e(location)}</span></button>`).join('')}
          </div>
        </div>
        <div class="house-key"><span><i aria-hidden="true"></i><span data-house-key>Illustrative pipe routes</span></span><button type="button" data-house-replay hidden>Replay flow ${icon('arrow')}</button></div>
      </div>
      <div class="house-console">
        <div data-house-controls hidden>
          <h2>Choose a symptom.</h2>
          <div class="house-choices" role="group" aria-label="Choose a plumbing issue">
            ${points.map(({ service, label, flow }, index) => `<button class="house-choice" type="button" aria-controls="house-${e(service.slug)}" aria-pressed="${index === 0}" data-house-select="${e(service.slug)}" data-house-flow="${flow}">${icon(service.icon)}<span>${e(label)}</span>${icon('arrow')}</button>`).join('')}
          </div>
        </div>
        <div class="house-answer" aria-live="polite">
          ${points.map(({ service }, index) => `<div class="house-result" id="house-${e(service.slug)}" data-house-result="${e(service.slug)}"${index ? ' hidden' : ''}>
            <p class="kicker">RECOMMENDED SERVICE</p><h3>${e(service.name)}</h3><p>${e(service.guidance)}</p>
            <div class="inline-links">${link('/services/' + service.slug + '/', 'View service', 'text-link')}${link(quotePath + '?service=' + service.slug, 'Try a quote', 'text-link')}</div>
          </div>`).join('')}
        </div>
        <a href="${issuePath}" class="house-all text-link">See all plumbing issues ${icon('arrow')}</a>
      </div>
    </div>`;
}

function pipeFigure(initial = 'supply', eager = false) {
  const mode = studio.modes.find(item => item.id === initial) || studio.modes[0];
  return `<figure class="pipe-figure" data-pipe data-initial="${e(mode.id)}">
    <div class="pipe-stage">${image(studio.pipeImage, studio.pipeAlt, `width="1200" height="800" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}`)}
    <canvas hidden aria-label="Interactive chrome pipe section"></canvas></div>
    <figcaption class="pipe-caption"><span><i aria-hidden="true"></i> Pipe cross-section</span><button class="launch" type="button" data-launch hidden>Explore in 3D ${icon('upRight')}</button></figcaption>
    <div class="pipe-interface" data-interface hidden>
      <div class="pipe-modes" role="group" aria-label="Pipe demonstration">${studio.modes.map(item => `<button data-mode="${e(item.id)}" type="button" aria-pressed="${item.id === mode.id}">${e(item.title)}</button>`).join('')}</div>
      <div class="pipe-live-controls" data-live hidden><label>Rotate<input type="range" min="-80" max="80" value="0" aria-label="Rotate pipe"></label><button data-shell type="button" aria-pressed="true">Cutaway</button><button data-pause type="button" aria-pressed="false">Pause flow</button></div>
      <div aria-live="polite">${studio.modes.map(item => `<p data-mode-copy="${e(item.id)}"${item.id === mode.id ? '' : ' hidden'}>${e(item.description)} <a href="/services/${e(item.service)}/">Service details</a></p>`).join('')}</div>
    </div><p role="status" class="pipe-status"></p>
  </figure>`;
}

function architecturalIntro(label, title, copy, action = '', photo = null) {
  return `<section class="arch-intro"><div class="wrap arch-grid"><div><p class="kicker">${e(label)}</p><h1>${e(title)}</h1><p>${e(copy)}</p>${action}</div>
    ${image(photo?.src || studio.architectureImage, photo?.alt || studio.architectureAlt, 'width="1300" height="867" fetchpriority="high"')}</div></section>`;
}

const homeDemo = houseDemo();
const featured = projects[0];
routes.push({
  path: '/', title: 'Plumbing services for Western Sydney', description: hero.description,
  body: `<section class="precision-hero"><div class="wrap precision-grid"><div class="precision-copy"><p class="kicker"><span class="dash"></span> ${e(business.region)}</p>
    <h1>${e(hero.title)} <em>${e(hero.accent)}</em></h1><p>${e(hero.description)}</p>
    <div class="hero-links">${link(quotePath, 'Estimate a job')}${link('/services/', 'Explore services', 'text-link')}</div>
    </div>${pipeFigure('supply', true)}</div></section>
  <div class="utility"><div class="wrap utility-grid">
    <a href="${emergencyPath}">${icon('bolt')} Emergency guidance ${icon('upRight')}</a>
    <a href="/service-areas/#coverage">${icon('pin')} Check your suburb ${icon('upRight')}</a>
    <a href="/contact/#booking">${icon('calendar')} Try a demo booking ${icon('upRight')}</a>
  </div></div>
  <section class="section system-chapter" id="plumbing-demo"><div class="wrap"><div class="chapter-heading">
    ${sectionHead('THE PLUMBING FIELD GUIDE', 'Inside the system.')}<p>Choose a fixture to find the service that fits your symptoms. ${link('/water-lab/', 'Take the 3D tour', 'text-link')}</p></div>
    ${homeDemo || link(issuePath, 'Find the right service')}</div></section>
  <section class="section home-case"><div class="wrap feature-grid">
    <div>${sectionHead('BEFORE & AFTER', featured.title, featured.description)}
      ${link('/projects/', 'Explore project examples', 'text-link')}</div>
    ${comparison(featured)}
  </div></section>
  <section class="section" id="services"><div class="wrap home-directory">
    <div>${sectionHead('SERVICE DIRECTORY', 'Find the right fix.')}${link('/services/', 'All plumbing services', 'text-link')}</div>
    ${serviceList()}
  </div></section>
  <section class="section showcase"><div class="wrap feature-grid faq-feature">
    <div>${sectionHead('FAQS & GUIDES', 'Before you call.')}${link('/faqs/', 'Explore FAQs & guides', 'text-link')}</div>${details(faqs.slice(0, 3).map(item => [item.question, `<p>${e(item.answer)}</p>`]))}
  </div></section>
  ${cta('Tell us what needs fixing.', 'Explore an example quote request in a few short steps.')}`,
});
routes.push({
  path: '/water-lab/', title: 'Water lab · Interactive pipe study', description: 'Explore a chrome pipe in cross-section and follow four illustrated studies of supply, blockage, leaks and hot water.',
  body: `<section class="lab-heading"><div class="wrap"><p class="kicker">INTERACTIVE WATER LAB</p><h1>Inside the <em>pipe.</em></h1><p>Open the model and scroll through the studies, or choose a condition on the instrument.</p></div></section>
    <section class="wrap lab-layout" data-tour aria-label="Pipe studies"><div class="lab-instrument">${pipeFigure('supply', true)}</div>
    <div class="lab-studies">${studio.modes.map(mode => `<article data-study="${e(mode.id)}"><h2>${e(mode.title)}</h2><p>${e(mode.description)}</p>${link('/services/' + mode.service + '/', 'Explore this service', 'text-link')}</article>`).join('')}</div></section>`,
});
routes.push({
  path: '/services/', title: 'Plumbing services', description: 'Explore six plumbing services for homes and businesses and find the right help with the AquaFlow issue finder.',
  body: `${architecturalIntro('RESIDENTIAL & COMMERCIAL', 'Plumbing services.', 'Practical options for homes, renovations and commercial premises. Use our issue finder to point you in the right direction.', link(issuePath, 'Find my service', 'button button-accent', 'down'))}
    <section class="section"><div class="wrap" data-service-directory><div class="directory-filter" role="group" aria-label="Filter services by property" hidden><button type="button" data-audience-filter="all" aria-pressed="true">All services</button><button type="button" data-audience-filter="residential" aria-pressed="false">Residential</button><button type="button" data-audience-filter="commercial" aria-pressed="false">Commercial</button></div>${serviceList()}</div></section>${selector()}${cta('Ready to describe the job?', 'Try the quote form to see what details a plumber would ask for.')}`,
});
for (const service of services) {
  const urgent = service.slug === 'emergency-plumbing';
  const demoMode = studio.modes.find(item => item.service === service.slug);
  const intro = urgent ? pageIntro : architecturalIntro;
  const photo = service.image ? { src: service.image, alt: service.imageAlt } : null;
  const href = quotePath + '?service=' + service.slug;
  const emergency = urgent ? `<aside class="notice urgent" aria-label="Urgent plumbing guidance"><h2>Dealing with an active leak?</h2><p>${e(service.guidance)}</p>${business.demo ? '<p>AquaFlow is a demonstration. For an urgent plumbing issue, call a qualified local plumber. The demo contact form is not monitored.</p>' : ''}${business.phone ? link('tel:' + business.phone.replace(/[^\d+]/g, ''), 'Call ' + business.phone, 'button') : link('https://www.google.com/maps/search/?api=1&query=emergency+plumber+Western+Sydney', 'Find a local emergency plumber', 'button', 'upRight')}</aside>` : '';
  routes.push({
    path: '/services/' + service.slug + '/', title: service.name, description: service.intro,
    body: `${intro('PLUMBING SERVICES', service.name, service.intro, link(urgent ? '#urgent-help' : href, urgent ? 'Get emergency guidance' : 'Request a quote', 'button button-accent', urgent ? 'down' : 'arrow'), photo)}
      <section class="section" id="urgent-help"><div class="wrap detail-layout"><div>
        ${urgent ? emergency : ''}
        ${demoMode ? pipeFigure(demoMode.id) : ''}
        <h2>When to ask for help</h2><ul class="check-list">${list(service.symptoms)}</ul>
        <h2>What to expect</h2><p>${e(service.approach)}</p>
        ${details([['What can I do before a plumber arrives?', `<p>${e(service.guidance)}</p>`], ['How would the work be priced?', `<p>${e(business.pricing)}</p>`]])}
      </div><aside class="side-panel"><p class="kicker">NEXT STEPS</p><h2>Tell us what’s happening.</h2><p>${business.demo ? 'Try an example request. The form does not contact a plumber.' : 'Share the details so we can discuss your options.'}</p>${link(href, 'Request a quote')}${link('/contact/?service=' + service.slug + '#booking', 'Preview a visit', 'text-link')}${link('/services/', 'Explore all services', 'text-link')}</aside></div></section>`,
  });
}

routes.push({
  path: '/about/', title: 'About AquaFlow Plumbing', description: 'Meet the concept behind AquaFlow Plumbing, a premium Western Sydney plumbing website designed and developed by PAVANP.',
  body: `${pageIntro('ABOUT AQUAFLOW', 'Care in the details.', 'AquaFlow explores what it should feel like to find, understand and contact a local plumbing business.')}
    <section class="section"><div class="wrap feature-grid"><div><p class="kicker">THE AQUAFLOW APPROACH</p><h2>Clear advice. Considered work.</h2><p>We built the AquaFlow concept around the questions people ask first: is this urgent, can someone help in my area and what happens when I request a quote?</p><p>The example workflows show how a plumbing business could explain the scope, protect a customer’s home and hand over a job with practical advice.</p>${link('/services/', 'Explore plumbing services', 'text-link')}</div>
    <figure class="editorial-photo">${image(hero.image, hero.imageAlt, 'width="1200" height="800" loading="lazy"')}<figcaption>Illustrative image</figcaption></figure></div></section>
    <section class="section showcase"><div class="wrap detail-layout"><div><h2>Built by PAVANP.</h2><p>AquaFlow is a demonstration website. The project imagery and sample service coverage illustrate how the experience can be tailored to a real business.</p></div><div>${link(portfolio, 'Want a website like this?', 'button', 'upRight')}</div></div></section>`,
});
routes.push({
  path: '/service-areas/', title: 'Service areas', description: 'Check example plumbing coverage across Western Sydney by suburb or postcode.',
  body: `${pageIntro('WESTERN SYDNEY', 'Check your suburb.', 'Search a suburb or postcode to see the example service coverage for AquaFlow.')}
    <section class="section" id="coverage"><div class="wrap feature-grid"><div>${sectionHead('SERVICE AREA CHECKER', 'Find your area.', 'Try Blacktown, Parramatta or 2750.')}<form data-coverage class="coverage-form" hidden><label for="suburb">Suburb or postcode</label><div class="field-inline"><input id="suburb" name="suburb" autocomplete="off" required placeholder="e.g. Penrith or 2750"><button type="submit" class="button">Check area ${icon('arrow')}</button></div></form><p class="coverage-result" role="status"></p><p data-coverage-fallback>Use the suburb list to check example coverage.</p></div>
    <div class="area-list">${[...new Set(areas.map(area => area.region))].map(region => `<section><h3>${e(region)}</h3><ul>${areas.filter(area => area.region === region).map(area => `<li><span>${e(area.name)}</span><span>${e(area.postcode)}</span></li>`).join('')}</ul></section>`).join('')}</div></div></section>
    ${cta('Have something in mind?', 'See how a plumbing enquiry would work for your suburb.')}`,
});
routes.push({
  path: '/projects/', title: 'Project showcases', description: 'Explore illustrative before-and-after plumbing project comparisons for a vanity and a hot water installation.',
  body: `${architecturalIntro('PROJECT GALLERY', 'Details of a refit.', 'Explore illustrative project scenarios. These are examples and do not show completed customer jobs.')}
    <div class="section"><div class="wrap project-list">${projects.map(project => `<section class="feature-grid gallery-project" id="${e(project.id)}">${comparison(project)}<div>${sectionHead(project.type, project.title, project.description)}${link(quotePath, 'Try a project enquiry', 'text-link')}</div></section>`).join('')}</div></div>`,
});
routes.push({
  path: '/faqs/', title: 'Frequently asked questions and plumbing guides', description: 'Get answers to common plumbing questions and explore guides for shut-off valves, leaks and preparing for a visit.',
  body: `${pageIntro('FAQS & GUIDES', 'Good to know.', 'Find quick answers and practical guides for the things that tend to come up before a plumbing visit.')}
    <section class="section"><div class="wrap feature-grid faq-feature">${sectionHead('COMMON QUESTIONS', 'Before you book.')}${details(faqs.map(item => [item.question, `<p>${e(item.answer)}</p>`]))}</div></section>
    <section class="section showcase"><div class="wrap feature-grid faq-feature">${sectionHead('PLUMBING GUIDES', 'Get to know your plumbing.')}${details(guides.map(item => [item.title, `<p>${e(item.text)}</p>`]))}</div></section>`,
});

const serviceOptions = `<option value="">Choose a service</option>${services.map(service => `<option value="${e(service.slug)}">${e(service.name)}</option>`).join('')}<option value="other">Other or unsure</option>`;
const startDemo = 'Use fictional details only. Nothing is sent and no appointment is created.';
const formNote = `<p class="form-note">${startDemo}</p><p data-demo-fallback>Enable JavaScript to use the interactive demo.</p>`;
const quoteForm = `<form class="panel workflow" data-quote hidden>
  <ol class="progress" aria-label="Quote steps"><li aria-current="step">Job details</li><li>Contact details</li><li>Review</li></ol>
  <fieldset data-step><legend tabindex="-1">Tell us about the job</legend>
    <label>Service<select name="service" required>${serviceOptions}</select></label>
    <div class="estimate-fields"><label>Property type<select name="property">${estimate.property.map((item, i) => `<option value="${i}">${e(item.name)}</option>`).join('')}</select></label>
    <label>Work area<select name="access">${estimate.access.map((item, i) => `<option value="${i}">${e(item.name)}</option>`).join('')}</select></label></div>
    <div class="estimate-preview"><strong>Indicative visit range</strong><output data-estimate aria-live="polite">Select a service</output><small>${e(estimate.note)}</small></div>
    <label>Suburb or postcode<input name="location" required placeholder="e.g. Penrith" maxlength="60"></label>
    <label>What’s happening?<textarea name="description" rows="4" required maxlength="600" placeholder="Describe the issue and when you first noticed it"></textarea></label>
    <div class="form-actions"><button class="button" type="button" data-next>Continue ${icon('arrow')}</button></div>
  </fieldset>
  <fieldset data-step hidden><legend tabindex="-1">Add sample contact details</legend>
    <label>Name<input name="name" placeholder="e.g. Alex Sample" required maxlength="80"></label>
    <label>Email<input name="email" type="email" placeholder="alex@example.com" required maxlength="120"></label>
    <div class="form-actions"><button class="button button-outline" type="button" data-back>Back</button><button class="button" type="button" data-next>Review request ${icon('arrow')}</button></div>
  </fieldset>
  <fieldset data-step hidden><legend tabindex="-1">Review your demo request</legend>
    <dl class="summary" data-quote-summary></dl>
    <div class="form-actions"><button class="button button-outline" type="button" data-back>Back</button><button class="button" type="submit">Finish demo request ${icon('check')}</button></div>
  </fieldset>
  <div class="form-success" tabindex="-1" data-quote-success hidden><h2>Demo quote complete.</h2><p>Your example request was reviewed in this browser. No details were sent.</p><button class="button button-outline" type="button" data-quote-reset>Start again</button></div>
</form>`;
routes.push({
  path: quotePath, title: 'Request a quote', description: 'Try the AquaFlow multi-step quote request demonstration. No enquiry is sent.',
  body: `${pageIntro('INDICATIVE QUOTE CALCULATOR', 'Estimate a plumbing visit.', 'Choose a service and access conditions to see an example price range before adding any sample contact details.')}
    <section class="section"><div class="wrap detail-layout form-layout"><div>${formNote}${quoteForm}</div>
    <aside class="side-panel"><p class="kicker">NEED HELP CHOOSING?</p><h2>Start with your symptoms.</h2><p>The issue finder suggests a service based on what you’re seeing at the property.</p>${link(issuePath, 'Use the issue finder', 'text-link')}${link(emergencyPath, 'Emergency guidance', 'text-link')}</aside></div></section>`,
});

const bookingForm = `<form class="panel booking-form" data-booking hidden>
  <label>Service<select name="service" required>${serviceOptions}</select></label>
  <label>Sample appointment date<input type="date" name="date" required></label>
  <button type="button" class="date-shortcut" data-first-slot>Use first sample slot</button>
  <label>Preferred time<select name="time" required><option value="">Choose a time</option></select></label>
  <button class="button" type="submit">Preview appointment ${icon('calendar')}</button>
  <div class="form-success" data-booking-result tabindex="-1" hidden></div>
</form>`;
routes.push({
  path: '/contact/', title: 'Contact and demo booking', description: 'Explore the AquaFlow contact options, emergency guidance and a simulated appointment booking.',
  body: `${architecturalIntro('CONTACT & BOOKINGS', 'Plan a visit.', 'Choose an enquiry, preview an appointment or find guidance for an urgent problem.')}
    <section class="section" id="booking"><div class="wrap detail-layout form-layout">
    <div>${sectionHead('TRY A BOOKING', 'Choose a sample appointment.', 'Explore how a customer could select a preferred visit window.')}${formNote}${bookingForm}</div>
    <aside class="side-panel contact-panel"><p class="kicker">CONTACT OPTIONS</p><h2>Get to the right place.</h2>
    <p>${e(business.region)}<br>${e(business.hours)}</p>
    ${business.phone ? link('tel:' + business.phone.replace(/[^\d+]/g, ''), business.phone, 'text-link') : ''}
    ${business.email ? link('mailto:' + business.email, business.email, 'text-link') : ''}
    ${link(quotePath, 'Request a quote', 'text-link')}
    ${link('/service-areas/', 'Check service areas', 'text-link')}
    ${link(emergencyPath, 'Emergency guidance', 'text-link')}
    ${business.demo ? '<p>There is no monitored plumbing phone number or inbox for this demonstration.</p>' : ''}</aside>
    </div></section>`,
});
routes.push({
  path: '/privacy/', title: 'Privacy information', description: 'Learn how the AquaFlow Plumbing demonstration handles form data, hosting and external links.',
  body: `${pageIntro('PRIVACY', 'Privacy information.', 'How information is handled in the AquaFlow Plumbing portfolio demonstration.')}
    <section class="section"><div class="wrap prose"><h2>Forms and interactions</h2><p>Quote requests, appointment previews and suburb lookups are processed in your browser. The demonstration does not submit your entries, create appointments, or retain them in cookies or browser storage. Use fictional details when trying the forms.</p>
    <h2>Hosting and external websites</h2><p>The website contains no analytics or advertising scripts. The hosting provider may process standard web requests and access logs. Links to PAVANP and third-party sites are subject to the privacy practices of those websites.</p>
    <h2>Questions about this demonstration</h2><p>To discuss the design or ask about privacy, visit the portfolio website.</p>${link(portfolio, 'Visit PAVANP', 'text-link', 'upRight')}</div></section>`,
});

const browserConfig = JSON.stringify({ areas, booking: business.booking, estimate }).replace(/</g, '\\u003c');
const structuredData = (path, title, description) => JSON.stringify({
  '@context': 'https://schema.org',
  '@type': path === '/' ? 'WebSite' : 'WebPage',
  name: title,
  url: site.siteUrl + path,
  description,
  inLanguage: 'en-AU',
  ...(path === '/' && business.demo ? { creator: { '@type': 'Organization', name: 'PAVANP', url: portfolio } } : {}),
}).replace(/</g, '\\u003c');

function document({ path, title, description, body }) {
  const fullTitle = title + ' | ' + business.name;
  return `<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${e(fullTitle)}</title>
<meta name="description" content="${e(description)}">
<link rel="canonical" href="${e(site.siteUrl + path)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${e(fullTitle)}">
<meta property="og:description" content="${e(description)}">
<meta property="og:url" content="${e(site.siteUrl + path)}">
<meta property="og:image" content="${e(site.siteUrl + hero.image)}">
<meta name="theme-color" content="#111522">
<link rel="icon" href="/assets/brand.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/site.css">
<script type="application/ld+json">${structuredData(path, title, description)}</script>
<script type="module" src="/assets/site.js"></script>
</head>
<body data-path="${e(path)}">
<a class="skip" href="#main">Skip to content</a>
${header(path)}
<main id="main">${body}</main>
${footer}
</body>
</html>
`;
}

for (const route of routes) {
  const output = resolve(root, '.' + route.path + 'index.html');
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, document(route).replace(/[\t ]+$/gm, ''));
}
await writeFile(resolve(root, 'assets/config.js'), `// Generated by scripts/build.mjs.\nexport default ${browserConfig};\n`);
await writeFile(resolve(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(route => `  <url><loc>${e(site.siteUrl + route.path)}</loc></url>`).join('\n')}
</urlset>
`);
await writeFile(resolve(root, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site.siteUrl}/sitemap.xml\n`);
console.log(`Generated ${routes.length} static pages, sitemap and browser configuration.`);
