const cfg = window.HTH_CONFIG || {};
const $ = (s) => document.querySelector(s);
$("#year").textContent = new Date().getFullYear();

const nav = $("#mainNav");
$("#menuToggle").addEventListener("click", () => nav.classList.toggle("open"));
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));

const waNumber = (cfg.WHATSAPP_DISPLAY_NUMBER || "918679250505").replace(/\D/g, "");
$("#whatsappLink").href = `https://wa.me/${waNumber}?text=${encodeURIComponent("Hello Holiday To Himalaya! I would like to plan a customised Himalayan trip.")}`;

document.querySelectorAll("[data-destination]").forEach(link => {
  link.addEventListener("click", () => {
    const select = document.querySelector('[name="destination"]');
    const value = link.dataset.destination;
    if (select && [...select.options].some(o => o.value === value || o.text === value)) select.value = value;
  });
});

const form = $("#tripForm");
const message = $("#formMessage");
const departure = form.elements.departure_date;
const returning = form.elements.return_date;
const today = new Date().toISOString().slice(0, 10);
departure.min = today;
returning.min = today;
departure.addEventListener("change", () => { returning.min = departure.value || today; if (returning.value && returning.value < departure.value) returning.value = ""; });

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.className = "form-message";
  message.textContent = "";
  if (returning.value < departure.value) {
    message.textContent = "Return date must be on or after the departure date.";
    message.classList.add("error");
    return;
  }
  const data = Object.fromEntries(new FormData(form).entries());
  data.flexible_dates = form.elements.flexible_dates.checked;
  data.consent = form.elements.consent.checked;
  data.adults = Number(data.adults);
  data.children = Number(data.children || 0);
  const button = form.querySelector("button[type=submit]");
  button.disabled = true;
  button.textContent = "Submitting your request…";
  try {
    const response = await fetch("/.netlify/functions/submit-enquiry", {
      method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "We could not submit your enquiry. Please try again.");
    form.reset();
    message.innerHTML = `<strong>Your Himalayan adventure starts here!</strong><br>Thank you, ${escapeHtml(data.name)}. Your enquiry reference is <strong>${escapeHtml(result.reference)}</strong>. Our team will contact you within 24 hours. You can also reach us on WhatsApp.`;
    message.classList.add("success");
  } catch (err) {
    message.textContent = err.message + " You can call 086792 50505 for assistance.";
    message.classList.add("error");
  } finally {
    button.disabled = false;
    button.innerHTML = 'Submit my trip request <span>↗</span>';
  }
});

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
