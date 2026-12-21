# Holiday To Himalaya — starter website

A mobile-first static website with a Netlify Function for travel enquiry intake.

## Included
- Responsive homepage and destination sections for Spiti, Manali and Ladakh
- Fleet showcase, pickup/Volvo assistance information
- Custom trip enquiry form with departure and return dates
- Netlify Function that saves enquiries to Supabase
- Optional business email notification through Resend
- Optional WhatsApp business alert through Meta WhatsApp Cloud API
- WhatsApp click-to-chat link for visitors
- Supabase SQL schema with RLS enabled

## Important launch notes
This is a functional starter project, not yet a fully configured live service.
Before accepting public enquiries:
1. Create a Supabase project and run `supabase-schema.sql`.
2. Set the Netlify environment variables from `.env.example`.
3. Create and approve a WhatsApp message template in Meta WhatsApp Manager. The template must have six body variables in this order: enquiry reference, customer name, destination, travel dates, customer phone, pickup city.
4. Configure a verified sender domain in Resend before enabling customer email.
5. Replace illustrative stock images with the company's actual fleet and trip photographs.
6. Verify business contact details, address, privacy policy and all claims.
7. Test the form and notifications end-to-end.

## Deploy to Netlify
- Upload the project to a GitHub repository.
- In Netlify choose Add new site → Import an existing project.
- Connect the GitHub repository.
- Build command: leave blank.
- Publish directory: `.`
- Netlify will detect `netlify.toml` and the function folder.
- Set environment variables in Site configuration → Environment variables.
- Trigger a deploy.

## WhatsApp alerts
The website's floating WhatsApp button opens a customer chat with the configured business number.
Automatic alerts from the form to the business WhatsApp number use the official Meta WhatsApp Cloud API and an approved template. A normal wa.me link cannot silently send a notification from the server. Do not place access tokens in browser code.

## Admin dashboard
No public admin dashboard is exposed in this starter build. The database is private by default. An authenticated admin dashboard should be added next using Supabase Auth and explicit admin-only RLS policies. Do not expose the service-role key in frontend code.

## Mobile workflow
You can create the GitHub repository and deploy through Safari on iPhone. For easier file management, download the ZIP, extract it in the Files app, then upload the project through GitHub's website or use GitHub's browser interface. Some multi-file operations are easier on a computer, but a laptop is not strictly required.


## Approved brand colour palette
The stylesheet now defines and uses these exact design tokens:
- Charcoal: `#101820`
- Glacier blue: `#77C9E8`
- Ice white: `#F7FAFC`
- Mountain grey: `#687785`
- Turquoise: `#42B8C5`

The floating WhatsApp action retains WhatsApp green as a platform-recognition colour, not as a core brand colour.


## Image notes for the visual refresh
- Destination photographs are linked from Unsplash image delivery URLs. The associated Unsplash photo pages identify the locations and state that the images are free to use under the Unsplash License.
- Vehicle imagery is representative model imagery (Mahindra press material for Thar OG and Scorpio N; Unsplash for Jimny). It does not depict Holiday To Himalaya's specific assigned vehicles. Confirm manufacturer media usage terms before commercial use.
- Registration areas are visually masked in the fleet cards where visible in the selected image. This is not a substitute for choosing properly licensed imagery.

## V5 experience updates
- Editorial hero treatment and stronger journey-led copy.
- Route map selector with Spiti summer, Spiti winter and custom start/end map options. Maps open in Google Maps; route access remains subject to local conditions.
- Budget-led trip positioning: itinerary, trip length, vehicle, accommodation and inclusions can be adjusted to the traveller's budget.
- Clear accommodation expectations for remote Spiti: suitable local stays, often around a 3-star-equivalent comfort standard where available; no promise of five-star inventory.
- Improved handling of non-JSON and unauthorised enquiry responses so a Netlify HTML error is not shown as a JSON parsing error.

## Before publishing V5
1. Confirm the map links and route stops in Google Maps, especially seasonal routes and current road access.
2. Replace representative fleet photos with photographs of the actual company vehicles when available.
3. Confirm that the business email address shown on the site is active.
4. Test the enquiry form from a logged-out browser and confirm Netlify access control is not blocking public submissions.
5. Review actual accommodation partners and describe each property's facilities accurately; “3-star-equivalent” is a comfort description, not a formal hotel star rating.
\n\n## V5.3 UX refinements\n- Added the supplied Holiday To Himalaya logo asset in `assets/holiday-to-himalaya-logo.png`.\n- Consolidated route selection into one Summer/Winter selector; each selected route exposes its own Google Maps link.\n- Replaced the long enquiry form with a three-step guided planner while preserving backend field names.\n- Removed redundant custom-trip promotional section and repeated gallery image.\n

## V5.4 concise enquiry flow
- Replaced the long multi-step enquiry with five fields: name, mobile/WhatsApp, destination, travel window and indicative per-person budget.
- Email collection removed; callback/WhatsApp is the primary follow-up channel.
- Added recognizable WhatsApp, Instagram, YouTube and email icon artwork.
- Removed repeated hero/destination links that all redirected to the same enquiry form; retained one primary navigation CTA and direct contact options.
- Run the V5.4 migration statements in `supabase-schema.sql` before deploying so email and date fields can be optional and `travel_window` is stored.


## V5.6 streamlined visitor journey
- Removed the standalone Packages & Budget section; budget remains an optional field in the short enquiry form.
- Moved the three-step explanation into the hero area.
- Removed the separate How It Works section, duplicate trust strip, large social promotion block and secondary non-Himalayan trips promotion.
- Simplified the header and footer navigation to focus on destinations, Spiti, fleet and enquiry.
- Main conversion remains the short form, which saves the enquiry and then opens WhatsApp for the visitor to send the details to the team.


## V5.7 pre-launch cleanup
- Corrected the enquiry form helper label to reflect five fields (four required, one optional).
- Added one prominent primary trip-planning action to the hero.
- Standardised the public/business email address to info.holidaytohimalaya@gmail.com in configuration examples and notification copy.
- Updated WhatsApp Cloud API template parameters to use the new travel-window field and a safe pickup fallback.
- Corrected SQL newline formatting and made legacy optional trip fields nullable in the base schema as well as the migration.


## V5.8 SEO and discovery update
- Updated homepage title, description, H1 and social preview metadata for private Himalayan 4x4 journeys and Spiti relevance.
- Added dedicated landing pages: `/spiti-4x4-tour/`, `/winter-spiti-4x4/`, `/private-spiti-tour/`.
- Added six original planning guides under `/guides/` and a guides index.
- Added internal links from the homepage to the landing pages and guides without adding another enquiry form.
- Added canonical URLs, page-specific titles/descriptions, Open Graph/Twitter metadata, breadcrumb structured data and TravelAgency JSON-LD.
- Added `robots.txt`, `sitemap.xml`, a branded 1200x630 social preview image, and privacy/terms information pages.
- All route and vehicle claims are qualified by availability, season and actual suitability. No unverified reviews, pricing, fixed departures, emergency support or safety equipment claims were added.

## V5.8 launch and SEO setup
1. Confirm the domain resolves to `https://holidaytohimalaya.com/` (the canonical domain used in this build). If the production domain differs, update canonical URLs, sitemap, robots and JSON-LD before deployment.
2. Deploy, then open `/robots.txt` and `/sitemap.xml` to verify they are publicly reachable.
3. Set up Google Search Console, verify domain ownership via DNS, and submit `https://holidaytohimalaya.com/sitemap.xml`.
4. Configure/verify the Google Business Profile using the real business details and service-area settings. Do not add a public residential address unless customers are received there.
5. Replace illustrative vehicle photos with actual fleet images when available and add genuine customer reviews only after permission.
6. Review the privacy and terms pages against actual operations; add the final written payment/cancellation policy before accepting payments.
7. Run Rich Results Test / Schema Markup Validator and mobile checks after deployment. Search ranking is not guaranteed; monitor Search Console impressions, clicks and queries over time.
