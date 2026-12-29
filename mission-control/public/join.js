const button = document.getElementById("copy");
const promptText = document.getElementById("prompt");
const notice = document.getElementById("copy-status");
button.hidden = false;
button.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(promptText.textContent);
    notice.textContent = "Copied. Paste the prompt into your agent.";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(promptText);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    notice.textContent = "Copy the selected prompt and paste it into your agent.";
  }
});
