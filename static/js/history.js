const historyList = document.querySelector("#history-list");
const historyCount = document.querySelector("#history-count");
const feedback = document.querySelector("#feedback");
const clearButton = document.querySelector("#clear-button");

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function showEmpty(message) {
  const empty = document.createElement("div");
  empty.className = "empty-state";
  const mark = document.createElement("span");
  mark.className = "empty-mark";
  mark.textContent = "✳";
  const text = document.createElement("p");
  text.textContent = message;
  empty.append(mark, text);
  historyList.replaceChildren(empty);
}

function renderHistory(quotes) {
  historyList.replaceChildren();
  historyCount.textContent = `${quotes.length} ${quotes.length === 1 ? "saved thought" : "saved thoughts"}`;
  clearButton.hidden = quotes.length === 0;
  if (!quotes.length) {
    showEmpty("No saved quotes just yet. When a thought speaks to you, generate it and it will find a home here.");
    return;
  }
  for (const quote of quotes) {
    const article = document.createElement("article");
    article.className = "history-item";
    const index = document.createElement("span");
    index.className = "history-index";
    index.textContent = String(quote.id).padStart(2, "0");
    const text = document.createElement("p");
    text.className = "history-quote";
    text.textContent = `“${quote.quote_text}”`;
    const meta = document.createElement("p");
    meta.className = "history-meta";
    meta.textContent = `— ${quote.author}  ·  ${formatDate(quote.created_at)}`;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "delete-button";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Delete quote by ${quote.author}`);
    remove.addEventListener("click", () => deleteQuote(quote.id, remove));
    article.append(index, text, meta, remove);
    historyList.append(article);
  }
}

async function loadHistory() {
  try {
    const response = await fetch("/api/quotes/history");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "History is unavailable.");
    renderHistory(data.quotes);
  } catch {
    historyCount.textContent = "History unavailable";
    showEmpty("Your history couldn't be loaded. Please refresh the page to try again.");
  }
}

async function deleteQuote(id, button) {
  button.disabled = true;
  try {
    const response = await fetch(`/api/quotes/${id}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "That quote could not be deleted.");
    feedback.textContent = data.message;
    feedback.classList.remove("error");
    await loadHistory();
  } catch (error) {
    button.disabled = false;
    feedback.textContent = error.message;
    feedback.classList.add("error");
  }
}

clearButton.addEventListener("click", async () => {
  if (!window.confirm("Clear all saved quotes? This cannot be undone.")) return;
  clearButton.disabled = true;
  try {
    const response = await fetch("/api/quotes/history/clear", { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "History could not be cleared.");
    feedback.textContent = data.message;
    feedback.classList.remove("error");
    await loadHistory();
  } catch (error) {
    feedback.textContent = error.message;
    feedback.classList.add("error");
  } finally {
    clearButton.disabled = false;
  }
});

loadHistory();
