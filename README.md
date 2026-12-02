# AquaFlow Plumbing

A static Western Sydney plumbing portfolio demonstration designed and developed by [PAVANP](https://pavanp.me). The website uses local HTML, CSS, JavaScript, WebP images and fonts. Three.js ships in the local scene bundle and loads when a visitor opens the model. The static host serves all assets directly.

## Develop locally

From the repository root, generate the site with Node.js 20 or later and serve it locally with Python 3.

```sh
node scripts/build.mjs
python3 -m http.server 3000 --bind 127.0.0.1
```

Open the server root. The quote, appointment and coverage flows run entirely in the browser. Use fictional form details when testing. The committed pages and sitemap are deployable as static files. The host does not need Node or Python.

To change the 3D model or GLSL water shader, edit [scripts/pipe-scene.js](scripts/pipe-scene.js), run `npm ci` and `npm run build`, then commit the generated scene and pages. The committed bundle is sufficient for hosting. The Water lab scroll tour changes the camera framing and flow mode across the four studies. Reduced-motion users start with flow paused. Visitors without WebGL see the pipe illustration and study text.

## Customise the site

- Edit [content/site.json](content/site.json) for the business name, region, public contact details, hours, pricing copy, booking weekdays and windows, service content, coverage, projects, FAQs and guides. The suburb checker matches exact configured suburbs and postcodes. Booking times are shown in Sydney time. The `estimate` object holds sample AUD amounts and property and access multipliers. The calculator rounds the multiplied low and high values to the nearest five dollars. Replace these illustrative rates and exclusions with client-approved figures before commercial use.
- Under `studio`, configure the architectural photograph, static pipe poster and service links for the supply, blockage, leak and heat studies. Set each service’s `audiences` to residential, commercial or both. The same JSON feeds the static generator and the CMS schema.
- Replace [assets/brand.svg](assets/brand.svg) and adjust the variables and font declarations in [assets/site.css](assets/site.css). Local DM Sans and Instrument Serif font licences live in [assets/licenses](assets/licenses). CSS contains scroll and page transitions. [assets/site.js](assets/site.js) contains the pipe-tracing demonstration and other interactive controls. Both respect reduced motion.
- Put approved photographs in [media](media), reference them from the content file and write descriptive alt text. The homepage uses a 3:2 house cutaway. If you replace it, align the hotspot positions in the stylesheet and trace coordinates in the client script with the new scene. Use matched framing and a common aspect ratio for comparison pairs. The supplied images are generated illustrations. They do not depict the business or client work.
- Update the canonical origin in the content file and edit page metadata and any fixed editorial copy in [scripts/build.mjs](scripts/build.mjs). Keep the emergency route and image paths aligned with the configured service slugs. If you remove or rename routes, delete the old generated directories and configure redirects on the existing host where appropriate.
- [.pages.yml](.pages.yml) describes the editable content for your existing Pages CMS connection. After a CMS content change, run the generator and commit the updated HTML, browser configuration and sitemap. The CMS content file alone does not regenerate the static site.

## Convert to a real business website

1. Replace sample copy, areas, hours, contact details, portfolio imagery and branding with client-approved information. Only publish reviews, qualifications, licences and project claims you can verify and have permission to use.
2. Replace the demo notices and test-only language across the page templates, client-side success messages and privacy page. The demo flag controls portfolio branding and example contact notices. It does not activate form submissions or booking.
3. Connect an approved, client-owned enquiry endpoint and scheduling system before accepting actual customer information. Implement server-side validation, anti-spam, appropriate retention and timezone-aware availability. Confirm an appointment only after the backend accepts it.
4. Review the privacy copy and add verified business structured data where appropriate. The demo publishes general website metadata with no fictional business credentials or reviews.
5. Run the generator, test all contact and booking paths with the approved integration, commit output and source together, and deploy through the site's existing host. Keep hosting and DNS under the site owner's control.

## Publish changes

Regenerate and commit from the repository root. Deploy the committed static pages through the existing repository-connected host. Keep the configured custom domain and publish directory. For a quick deployment check, open the homepage, a service detail page, and the sitemap on the production domain.
