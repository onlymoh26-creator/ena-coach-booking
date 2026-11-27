/* ENA COACH — app.js
   Homepage booking-search interactions.
   This is a frontend starter: it does not reserve seats or confirm a booking.
   Real availability and booking confirmation will be connected to Cloudflare
   Workers + D1 in the backend stage.
*/
(() => {
  "use strict";

  const WHATSAPP_NUMBER = "254786738701";

  const byId = (id) => document.getElementById(id);
  const first = (selectors) => {
    for (const selector of selectors) {
      const el = document.querySelector(selector);
      if (el) return el;
    }
    return null;
  };

  function getTripType() {
    return document.querySelector('input[name="tripType"]:checked')?.value ||
      document.querySelector('input[name="trip"]:checked')?.value ||
      "one-way";
  }

  function getField(selectors) {
    const el = first(selectors);
    return el ? (el.value || "").trim() : "";
  }

  function showMessage(message, type = "info") {
    let box = byId("ena-booking-message");
    if (!box) {
      box = document.createElement("div");
      box.id = "ena-booking-message";
      box.setAttribute("role", "status");
      box.style.cssText = "margin-top:12px;padding:12px;border-radius:10px;font-weight:600;";
      const form = first(["#bookingForm", "#booking-form", "form"]);
      if (form) form.appendChild(box);
      else return;
    }
    box.textContent = message;
    box.style.background = type === "error" ? "#fff1f0" : "#fff7ed";
    box.style.color = type === "error" ? "#9b1c1c" : "#7c2d12";
    box.style.border = "1px solid " + (type === "error" ? "#fecaca" : "#fed7aa");
  }

  function makeBookingEnquiry() {
    const from = getField(["#from", "#origin", '[name="from"]', '[name="origin"]']);
    const to = getField(["#to", "#destination", '[name="to"]', '[name="destination"]']);
    const date = getField(["#travelDate", "#date", '[name="travelDate"]', '[name="date"]']);
    const time = getField(["#departureTime", "#time", '[name="departureTime"]', '[name="time"]']);
    const passengers = getField(["#passengers", "#passengerCount", '[name="passengers"]']);
    const tripType = getTripType();

    if (!from || !to || !date) {
      showMessage("Please choose your departure town, destination and travel date.", "error");
      return;
    }
    if (from.toLowerCase() === to.toLowerCase()) {
      showMessage("Departure and destination cannot be the same.", "error");
      return;
    }

    const text = [
      "Hello ENA COACH, I would like to check bus availability.",
      `Trip: ${tripType === "return" ? "Return" : "One-way"}`,
      `From: ${from}`,
      `To: ${to}`,
      `Travel date: ${date}`,
      time ? `Departure time: ${time}` : "",
      passengers ? `Passengers: ${passengers}` : "",
      "Please confirm available buses, seat options and fare."
    ].filter(Boolean).join("\n");

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    showMessage("Your enquiry is ready in WhatsApp. Availability is not confirmed until ENA COACH approves it.");
  }

  function setReturnDateVisibility() {
    const returnWrap = first(["#returnDateWrap", "#return-date-wrap", ".return-date-wrap"]);
    const returnInput = first(["#returnDate", "#return-date", '[name="returnDate"]']);
    if (!returnWrap) return;
    const isReturn = getTripType() === "return";
    returnWrap.hidden = !isReturn;
    if (returnInput) returnInput.required = isReturn;
  }

  function wire() {
    const form = first(["#bookingForm", "#booking-form"]);
    if (form) {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        makeBookingEnquiry();
      });
    }

    document.querySelectorAll('input[name="tripType"], input[name="trip"]').forEach((input) => {
      input.addEventListener("change", setReturnDateVisibility);
    });
    setReturnDateVisibility();

    // Prevent date fields from selecting dates before today.
    const today = new Date();
    const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
      .toISOString().slice(0, 10);
    document.querySelectorAll('input[type="date"]').forEach((input) => {
      if (!input.min) input.min = localToday;
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wire);
  } else {
    wire();
  }
})();
