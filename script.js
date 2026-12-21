const cfg = window.HTH_CONFIG || {};
const $ = (selector) => document.querySelector(selector);
$("#year").textContent = new Date().getFullYear();

const nav = $("#mainNav");
$("#menuToggle").addEventListener("click", () => nav.classList.toggle("open"));
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));

const waNumber = (cfg.WHATSAPP_DISPLAY_NUMBER || "918679250505").replace(/\D/g, "");
const waMessage = "Hello Holiday To Himalaya! I would like to plan a customised Himalayan trip.";
$("#whatsappLink").href = `https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}`;

document.querySelectorAll("[data-destination]").forEach(link => link.addEventListener("click", () => {
  const select = document.querySelector('[name="destination"]');
  if (select) select.value = link.dataset.destination;
}));

document.querySelectorAll("[data-route-tab]").forEach(tab => tab.addEventListener("click", () => {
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
}));

const form = $("#tripForm");
const message = $("#formMessage");
form.addEventListener("submit", async event => {
  event.preventDefault();
  message.className = "form-message";
  message.textContent = "";
  if (!form.reportValidity()) return;
  const data = Object.fromEntries(new FormData(form).entries());
  data.consent = true;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = "Sending request…";
  try {
    const response = await fetch("/.netlify/functions/submit-enquiry", {
      method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(data)
    });
    const type = response.headers.get("content-type") || "";
    const result = type.includes("application/json") ? await response.json() : null;
    if (!response.ok) throw new Error(result?.error || "We couldn't send your request. Please call or WhatsApp us.");
    const whatsappLines = [
      "Hello Holiday To Himalaya! I'd like to discuss my trip enquiry.",
      "",
      `Enquiry reference: ${result.reference}`,
      `Name: ${data.name}`,
      `Mobile / WhatsApp: ${data.phone}`,
      `Destination: ${data.destination}`,
      `Travel dates: ${data.travel_window}`,
      `Budget per person: ${data.budget || "Need guidance"}`,
      "",
      "Please help me plan the trip and share the next steps."
    ];
    const whatsappUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(whatsappLines.join("\n"))}`;
    message.textContent = `Your enquiry ${result.reference} has been received. Opening WhatsApp so you can share these details with our team. Please tap Send in WhatsApp to start the conversation.`;
    message.classList.add("success");
    button.textContent = "Opening WhatsApp…";
    // Same-tab navigation works reliably on mobile and avoids popup blockers.
    window.location.assign(whatsappUrl);
  } catch (error) {
    message.textContent = `${error.message} Call 086792 50505 or WhatsApp us directly.`;
    message.classList.add("error");
  } finally {
    button.disabled = false;
    button.textContent = "Continue on WhatsApp ↗";
  }
});
