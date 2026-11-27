/* ENA COACH — invoice.js
   Invoice-page display and WhatsApp sharing helpers.
   Important: this does NOT create a secure invoice or store bookings.
   Invoice details must eventually be fetched from the Cloudflare backend
   using a unique, unguessable invoice token.
*/
(() => {
  "use strict";

  const WHATSAPP_NUMBER = "254786738701";

  const qs = (selector) => document.querySelector(selector);
  const getParam = (name) => new URLSearchParams(window.location.search).get(name);

  function setText(selector, value) {
    const el = qs(selector);
    if (el && value !== null && value !== undefined && value !== "") {
      el.textContent = String(value);
    }
  }

  function formatCurrency(value) {
    const amount = Number(value);
    if (!Number.isFinite(amount)) return "—";
    return "KSh " + amount.toLocaleString("en-KE", { maximumFractionDigits: 0 });
  }

  function shareInvoice() {
    const name = qs("[data-invoice-passenger]")?.textContent?.trim() || "Passenger";
    const ref = qs("[data-invoice-reference]")?.textContent?.trim() || "";
    const invoiceUrl = window.location.href;
    const message = `Hello, it's ${name}. I have made a booking reservation. Kindly share payment details. My invoice${ref ? " (" + ref + ")" : ""}: ${invoiceUrl}`;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function wireInvoiceActions() {
    const shareButton = qs("[data-share-invoice]");
    if (shareButton) shareButton.addEventListener("click", shareInvoice);

    const printButton = qs("[data-print-invoice]");
    if (printButton) printButton.addEventListener("click", () => window.print());

    // If the invoice template uses a total in data-total, format it.
    const total = qs("[data-invoice-total]");
    if (total && total.dataset.total) total.textContent = formatCurrency(total.dataset.total);

    // Display a reference passed in the URL for a demo/template only.
    // Production invoice details must be loaded securely from the backend.
    const ref = getParam("ref");
    if (ref) setText("[data-invoice-reference]", ref);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wireInvoiceActions);
  } else {
    wireInvoiceActions();
  }
})();
