const year = document.querySelector("[data-year]");
if (year) year.textContent = new Date().getFullYear();

const requestForm = document.querySelector("#request-form");
if (requestForm) {
  const result = document.querySelector("#request-result");
  const status = document.querySelector("#request-status");
  const emailFallback = document.querySelector("#request-email-fallback");
  const submitButton = requestForm.querySelector("[type=submit]");
  const submitButtonText = submitButton.textContent.trim();

  const currentUrl = new URL(window.location.href);
  if (currentUrl.searchParams.get("sent") === "1") {
    result.hidden = false;
    status.textContent = "Your inquiry was accepted by FormSubmit. If this is the first submission, check handy.help.small.jobs@gmail.com for its activation email; FormSubmit delivers inquiries after you confirm.";
    currentUrl.searchParams.delete("sent");
    window.history.replaceState(null, "", `${currentUrl.pathname}${currentUrl.search}#request`);
  }

  requestForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!requestForm.reportValidity()) return;

    const formData = new FormData(requestForm);
    const contact = String(formData.get("contact") || "").trim();
    const payload = {};
    for (const [key, value] of formData.entries()) {
      if (typeof value === "string" && key !== "contact") payload[key] = value;
    }
    payload.name = String(formData.get("name") || "").trim();
    payload.contact = contact;
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) payload._replyto = contact;

    result.hidden = true;
    emailFallback.hidden = true;
    submitButton.disabled = true;
    submitButton.textContent = "Sending…";

    try {
      const response = await fetch("https://formsubmit.co/ajax/handy.help.small.jobs@gmail.com", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const responseData = await response.json().catch(() => ({}));
      const accepted = response.ok && (responseData.success === true || responseData.success === "true");
      if (!accepted) {
        throw new Error("We couldn't send the inquiry yet. Please check your email for FormSubmit's one-time activation message, or email us directly.");
      }

      requestForm.reset();
      const successUrl = new URL(window.location.href);
      successUrl.searchParams.set("sent", "1");
      successUrl.hash = "request";
      window.location.assign(successUrl.toString());
    } catch (error) {
      status.textContent = error.message || "We couldn't send your inquiry right now. Please try again.";
      result.hidden = false;
      emailFallback.hidden = false;
      result.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = submitButtonText;
    }
  });
}
