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
