import { createClient } from "@supabase/supabase-js";

const json = (statusCode, body) => ({
  statusCode,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  body: JSON.stringify(body)
});

const clean = (v, max = 1000) => String(v ?? "").trim().slice(0, max);
const esc = (s) => clean(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

export async function handler(event) {
  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed" });
  try {
    const body = JSON.parse(event.body || "{}");
    const required = ["name","phone","email","destination","departure_date","return_date","pickup_city","transport"];
    for (const field of required) if (!clean(body[field])) return json(400, { error: `Please provide ${field.replaceAll("_"," ")}.` });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean(body.email, 200))) return json(400, { error: "Please enter a valid email address." });
    if (clean(body.name).length > 120 || clean(body.notes, 2000).length > 2000) return json(400, { error: "One or more fields are too long." });
    if (body.return_date < body.departure_date) return json(400, { error: "Return date must be on or after departure date." });
    if (body.consent !== true && body.consent !== "true") return json(400, { error: "Please accept the contact consent to continue." });

    const reference = `HTH-${Date.now().toString(36).toUpperCase()}`;
    const enquiry = {
      reference, name: clean(body.name,120), phone: clean(body.phone,40), email: clean(body.email,200),
      destination: clean(body.destination,120), departure_date: body.departure_date, return_date: body.return_date,
      flexible_dates: Boolean(body.flexible_dates), pickup_city: clean(body.pickup_city,160),
      dropoff_city: clean(body.dropoff_city,160), transport: clean(body.transport,160),
      vehicle: clean(body.vehicle,100), adults: Number(body.adults || 1), children: Number(body.children || 0),
      trip_type: clean(body.trip_type,100), accommodation: clean(body.accommodation,160),
      budget: clean(body.budget,80), notes: clean(body.notes,2000), status: "New"
    };

    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      console.error("Supabase environment variables are missing");
      return json(503, { error: "Enquiry service is being configured. Please contact us by phone or WhatsApp." });
    }
    const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
    const { error: dbError } = await supabase.from("enquiries").insert(enquiry);
    if (dbError) {
      console.error("Supabase insert failed", dbError.message);
      return json(500, { error: "We could not save your enquiry. Please try again." });
    }

    const lines = [
      `New Holiday To Himalaya enquiry: ${reference}`,
      `Name: ${enquiry.name}`, `Phone: ${enquiry.phone}`, `Email: ${enquiry.email}`,
      `Destination: ${enquiry.destination}`, `Dates: ${enquiry.departure_date} to ${enquiry.return_date}`,
      `Flexible dates: ${enquiry.flexible_dates ? "Yes" : "No"}`, `Pickup: ${enquiry.pickup_city}`,
      `Drop-off: ${enquiry.dropoff_city || "Not specified"}`, `Transport: ${enquiry.transport}`,
      `Vehicle: ${enquiry.vehicle || "Recommend a vehicle"}`,
      `Travellers: ${enquiry.adults} adults, ${enquiry.children} children`,
      `Trip type: ${enquiry.trip_type}`, `Accommodation: ${enquiry.accommodation}`,
      `Budget: ${enquiry.budget}`, `Notes: ${enquiry.notes || "None"}`
    ];
    const results = { email: "not_configured", whatsapp: "not_configured", customer_email: "not_configured" };

    // Business email notification through Resend
    if (process.env.RESEND_API_KEY && process.env.BUSINESS_NOTIFICATION_EMAIL) {
      const emailResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || "Holiday To Himalaya <onboarding@resend.dev>",
          to: [process.env.BUSINESS_NOTIFICATION_EMAIL],
          subject: `New travel enquiry ${reference} – ${enquiry.name}`,
          html: `<h2>New travel enquiry</h2><p>Reference: <b>${esc(reference)}</b></p><pre style="font:14px/1.7 Arial,sans-serif;white-space:pre-wrap">${esc(lines.join("\n"))}</pre>`
        })
      });
      results.email = emailResponse.ok ? "sent" : "failed";
      if (!emailResponse.ok) console.error("Business email failed", await emailResponse.text());
    }

    // WhatsApp Cloud API: sends an approved template to the registered business WhatsApp number.
    // Template must be created/approved in Meta WhatsApp Manager and match the configured name/language.
    if (process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID &&
        process.env.WHATSAPP_BUSINESS_ALERT_TO && process.env.WHATSAPP_TEMPLATE_NAME) {
      const waResponse = await fetch(`https://graph.facebook.com/${process.env.WHATSAPP_API_VERSION || "v21.0"}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          messaging_product: "whatsapp", to: process.env.WHATSAPP_BUSINESS_ALERT_TO,
          type: "template",
          template: {
            name: process.env.WHATSAPP_TEMPLATE_NAME,
            language: { code: process.env.WHATSAPP_TEMPLATE_LANGUAGE || "en" },
            components: [{ type: "body", parameters: [
              { type: "text", text: reference }, { type: "text", text: enquiry.name },
              { type: "text", text: enquiry.destination }, { type: "text", text: `${enquiry.departure_date} to ${enquiry.return_date}` },
              { type: "text", text: enquiry.phone }, { type: "text", text: enquiry.pickup_city }
            ]}]
          }
        })
      });
      results.whatsapp = waResponse.ok ? "sent" : "failed";
      if (!waResponse.ok) console.error("WhatsApp alert failed", await waResponse.text());
    }

    // Customer acknowledgement email (optional until sender domain is verified)
    if (process.env.RESEND_API_KEY && process.env.CUSTOMER_EMAIL_ENABLED === "true") {
      const customerResponse = await fetch("https://api.resend.com/emails", {
        method: "POST", headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || "Holiday To Himalaya <onboarding@resend.dev>",
          to: [enquiry.email], subject: "Your Himalayan trip enquiry has been received",
          html: `<p>Dear ${esc(enquiry.name)},</p><p>Thank you for contacting Holiday To Himalaya. We have received your enquiry <b>${esc(reference)}</b>.</p><p>Our team will review your preferences and contact you within <b>24 hours</b>.</p><p>Call: 086792 50505<br>Email: info@holidaytohimalaya.com</p><p>Warm regards,<br>Team Holiday To Himalaya</p>`
        })
      });
      results.customer_email = customerResponse.ok ? "sent" : "failed";
      if (!customerResponse.ok) console.error("Customer email failed", await customerResponse.text());
    }

    // The enquiry is safely stored even if notification providers are not configured.
    return json(200, { ok: true, reference, notifications: results });
  } catch (error) {
    console.error("Unexpected enquiry error", error);
    return json(500, { error: "Something went wrong. Please try again or contact us directly." });
  }
}
