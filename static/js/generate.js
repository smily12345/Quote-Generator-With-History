const generateButton = document.querySelector("#generate-button");
const quoteText = document.querySelector("#quote-text");
const quoteAuthor = document.querySelector("#quote-author");
const copyButton = document.querySelector("#copy-button");
const feedback = document.querySelector("#feedback");
let currentQuote = null;
let isGenerating = false;

generateButton.addEventListener("click", async () => {
  if (isGenerating) return;
  isGenerating = true;
  generateButton.disabled = true;
  generateButton.classList.add("loading");
  generateButton.querySelector(".button-label").textContent = "Finding a thought…";
  feedback.textContent = "";
  feedback.classList.remove("error");
  try {
    const response = await fetch("/api/quote/random");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "We couldn't fetch a quote. Please try again.");
    currentQuote = data.quote;
    quoteText.textContent = `“${currentQuote.quote_text}”`;
    quoteAuthor.textContent = `— ${currentQuote.author}`;
    copyButton.disabled = false;
    feedback.textContent = data.message;
  } catch (error) {
    feedback.textContent = error.message || "We couldn't fetch a quote. Please try again.";
    feedback.classList.add("error");
  } finally {
    isGenerating = false;
    generateButton.disabled = false;
    generateButton.classList.remove("loading");
    generateButton.querySelector(".button-label").textContent = "Generate New Quote";
  }
});

copyButton.addEventListener("click", async () => {
  if (!currentQuote) return;
  try {
    await navigator.clipboard.writeText(`“${currentQuote.quote_text}” — ${currentQuote.author}`);
    feedback.textContent = "Quote copied to your clipboard.";
    feedback.classList.remove("error");
  } catch {
    feedback.textContent = "Clipboard access is unavailable in this browser.";
    feedback.classList.add("error");
  }
});
