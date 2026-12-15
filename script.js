const year = document.querySelector("[data-year]");
if (year) year.textContent = new Date().getFullYear();

const requestForm = document.querySelector("#request-form");
if (requestForm) {
  const result = document.querySelector("#request-result");
  const preview = document.querySelector("#request-preview");
  const copyButton = document.querySelector("#copy-request");

  requestForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!requestForm.reportValidity()) return;

    const formData = new FormData(requestForm);
    preview.textContent = [
      "Project inquiry — Help in the Lion's Den",
      "",
      `Name: ${formData.get("name")}`,
      `Preferred contact: ${formData.get("contact")}`,
      `Service: ${formData.get("service")}`,
      `When: ${formData.get("timing")}`,
      `Project details: ${formData.get("details")}`,
    ].join("\n");
    result.hidden = false;
    result.scrollIntoView({ behavior: "smooth", block: "nearest" });
    copyButton.focus({ preventScroll: true });
  });

  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(preview.textContent);
      copyButton.innerHTML = 'Copied to clipboard <span aria-hidden="true">✓</span>';
    } catch (error) {
      copyButton.textContent = "Copy unavailable — select the note above";
    }
  });
}
