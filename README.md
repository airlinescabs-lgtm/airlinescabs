# AIRLINES CABS — Multi-Page Website (HTML5 / CSS3 / Bootstrap 5 / Vanilla JS)

A clean, responsive, multi-page cab-service website containing **33 independent HTML5 pages** with strict file separation, reusable CSS and Vanilla JavaScript components, Bootstrap 5 grid and UI components, accessible navigation, validated WhatsApp booking enquiry workflow, and technical SEO metadata.

## Project Structure

- Root main pages (`index.html`, `about.html`, `services.html`, `fleet.html`, `routes.html`, `booking.html`, `corporate.html`, `contact.html`, `faq.html`)
- `pages/about/` — `company-overview.html`, `why-choose-us.html`, `our-commitment.html`
- `pages/services/` — `airport-transfers.html`, `airport-pickup.html`, `airport-drop.html`, `local-transfers.html`, `outstation.html`, `corporate-travel.html`, `one-way.html`, `round-trip.html`
- `pages/fleet/` — `hatchback.html`, `sedan.html`, `suv.html`, `luxury-cars.html`, `tempo-traveller.html`, `innova-hybrid.html`, `innova-crysta.html`, `ertiga.html`, `etios.html`, `swift-dzire.html`
- `pages/legal/` — `privacy-policy.html`, `terms.html`, `cancellation-policy.html`
- `css/` — `style.css`, `components.css`, `responsive.css`
- `js/` — `config.js`, `components.js`, `navigation.js`, `booking.js`, `main.js`
- `assets/` — organized folders for `images/{logo,vehicles,banners,services,general}`, `icons/`, and `fonts/`
- `sitemap.xml` and `robots.txt`

## First-Time Configuration (Required Before Publishing)

No phone numbers, WhatsApp numbers, email addresses, office addresses, social media links, fares, seating capacities, or route lists were invented. Before going live:

1. Open **`js/config.js`** and enter the verified company information:
   - `phoneDisplay` and `phoneDigits` (e.g., `'+91 98XXXXXXXX'` and `'9198XXXXXXXX'`)
   - `whatsappDisplay` and `whatsappDigits` (digits only for `https://wa.me/`)
   - `email`, `officeAddress`, `serviceArea`, `operatingHours`
   - `socialLinks` (only populated links are rendered in the footer)
   - `verifiedRoutes` (optional list of confirmed routes shown on `routes.html`)
   - `logoDarkPath` / `logoLightPath` (to use your existing official logo image file)
2. Replace representative vehicle photos with actual AIRLINES CABS photographs in `assets/images/vehicles/`.
3. Update the canonical domain (`https://www.airlinescabs.com`) in `sitemap.xml`, `robots.txt`, and HTML `<link rel="canonical">` tags to your verified live domain.
4. Review the legal policy drafts in `pages/legal/` and update with your company's finalized policies.

## Deployment

Upload the contents of the `airlines-cabs/` folder directly to any static web host (cPanel/Apache, Nginx, Netlify, Cloudflare Pages, or GitHub Pages). No Node.js server or build step is required.
