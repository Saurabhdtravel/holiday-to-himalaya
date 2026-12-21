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


// Switch between the summer and winter Spiti expedition itineraries.
document.querySelectorAll("[data-route-tab]").forEach(tab => {
  tab.addEventListener("click", () => {
    const route = tab.dataset.routeTab;
    document.querySelectorAll("[data-route-tab]").forEach(item => {
      const active = item === tab;
      item.classList.toggle("active", active);
      item.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".route-panel").forEach(panel => {
      const active = panel.id === `${route}Route`;
      panel.classList.toggle("active", active);
      panel.hidden = !active;
    });
  });
});


// Route map picker: users can open a suggested seasonal circuit or build a simple custom map.
const mapRoutes = {
  summer: {url:"https://www.google.com/maps/dir/?api=1&origin=Shimla,Himachal+Pradesh&destination=Manali,Himachal+Pradesh&waypoints=Narkanda,Himachal+Pradesh%7CSangla,Himachal+Pradesh%7CKalpa,Himachal+Pradesh%7CNako,Himachal+Pradesh%7CTabo,Himachal+Pradesh%7CKaza,Himachal+Pradesh%7CKunzum+Pass,Himachal+Pradesh%7CChandratal,Himachal+Pradesh&travelmode=driving", label:"Spiti summer circuit"},
  winter: {url:"https://www.google.com/maps/dir/?api=1&origin=Shimla,Himachal+Pradesh&destination=Shimla,Himachal+Pradesh&waypoints=Rampur,Himachal+Pradesh%7CSangla,Himachal+Pradesh%7CKalpa,Himachal+Pradesh%7CNako,Himachal+Pradesh%7CTabo,Himachal+Pradesh%7CKaza,Himachal+Pradesh&travelmode=driving", label:"Spiti winter circuit"}
};
const mapButtons = document.querySelectorAll("[data-map-choice]");
const mapHelper = document.querySelector("#mapHelper");
const customFields = document.querySelector("#customMapFields");
mapButtons.forEach(button => button.addEventListener("click", () => {
  const choice = button.dataset.mapChoice;
  mapButtons.forEach(item => item.classList.toggle("active", item === button));
  customFields.hidden = choice !== "custom";
  if (choice === "custom") { mapHelper.textContent = "Enter your starting point and destination, then open your route in Google Maps."; return; }
  const route = mapRoutes[choice];
  mapHelper.textContent = `Selected: ${route.label}. Use the seasonal tabs below to review the matching itinerary and access notes.`;
  const seasonTab = document.querySelector(`[data-route-tab="${choice}"]`);
  if (seasonTab) seasonTab.click();
  const routeLink = document.querySelector(choice === "summer" ? "#summerRoute .route-map-card a" : "#winterRoute .route-map-card a");
  if (routeLink) routeLink.href = route.url;
}));
document.querySelector("#openCustomMap")?.addEventListener("click", () => {
  const origin = document.querySelector("#mapOrigin").value.trim();
  const destination = document.querySelector("#mapDestination").value.trim();
  if (!origin || !destination) { mapHelper.textContent = "Please enter both a starting point and destination."; return; }
  const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=driving`;
  window.open(url, "_blank", "noopener");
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
    const contentType = response.headers.get("content-type") || "";
    const result = contentType.includes("application/json") ? await response.json() : null;
    if (!response.ok) throw new Error(result?.error || (response.status === 401 || response.status === 403 ? "The enquiry service is currently not publicly accessible. Please contact us by phone or WhatsApp." : `We could not submit your enquiry (error ${response.status}). Please try again or contact us.`));
    if (!result) throw new Error("The enquiry service returned an unexpected response. Please contact us by phone or WhatsApp.");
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
