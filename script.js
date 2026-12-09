const API_KEY = "bsuvMpgDLZTwhcH6yWFR8hoQRgVYrRumaV5B4lrt";
const API_BASE = "https://api.api-ninjas.com/v2";
const CATEGORIES = ["wisdom", "philosophy", "life", "truth", "inspirational", "relationships", "love", "faith", "humor", "success",
  "courage", "happiness", "art", "writing", "fear", "nature", "time", "freedom", "death", "leadership"];

let currentQuote = {
  id: "024",
  quote: "One must love life more than the meaning of life.",
  author: "Fyodor Dostoevsky",
  work: "«Brothers Karamazov»",
  category: "Life"
};

let quoteCounter = 24;
let dailyQuote = null;
let dailyDay = "";
let searchResults = [];
let shareText = "";
let selectedCategory = "all";

let favourites = JSON.parse(localStorage.getItem("quotebook_favs")) || [
  {
    quote: "Everything should be fine in a person: face, clothes, soul, and thoughts.",
    author: "Anton Chekhov",
    category: "HUMAN"
  },
  {
    quote: "I think, therefore I am.",
    author: "Rene Descartes",
    category: "WISDOM"
  }
];

document.addEventListener("DOMContentLoaded", () => {
  renderMainQuote();
  renderFavourites();
  setupEvents();
  setupSearch();
  setupShare();
  loadDailyQuote();
});

function setupEvents() {
  document.getElementById("new-quote-btn").addEventListener("click", fetchNewQuote);

  document.getElementById("copy-quote-btn").addEventListener("click", () => {
    copyTextToClipboard(`"${currentQuote.quote}" — ${currentQuote.author}`, document.getElementById("copy-quote-btn"));
  });

  document.getElementById("fav-quote-btn").addEventListener("click", toggleCurrentFavourite);

  document.getElementById("clean-fav-btn").addEventListener("click", () => {
    if (favourites.length === 0) return;
    favourites = [];
    saveFavourites();
    renderFavourites();
    updateMainFavButton();
  });

  const pillButtons = document.querySelectorAll(".pill-btn");
  pillButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      pillButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      selectedCategory = btn.dataset.category;
      fetchNewQuote();
    });
  });
}

async function fetchNewQuote() {
  const card = document.getElementById("main-quote-card");
  card.classList.add("loading");

  try {
    const params = selectedCategory === "all" ? {} : { categories: selectedCategory };
    const data = await apiGet("randomquotes", params);

    if (Array.isArray(data) && data.length > 0) {
      const item = data[0];
      quoteCounter += 1;

      const rawCategory = Array.isArray(item.categories) && item.categories.length > 0
        ? item.categories[0]
        : (selectedCategory !== "all" ? selectedCategory : "Wisdom");

      currentQuote = {
        id: String(quoteCounter).padStart(3, "0"),
        quote: item.quote,
        author: item.author || "Unknown Author",
        work: item.work ? `«${item.work}»` : "",
        category: capitalize(rawCategory)
      };

      remember([currentQuote]);
      renderMainQuote();
    }
  } catch (error) {
    console.error("Ошибка при получении цитаты:", error);
    alert("Не удалось загрузить новую цитату. Проверьте подключение к интернету или лимит API.");
  } finally {
    card.classList.remove("loading");
  }
}

function renderMainQuote() {
  document.getElementById("quote-number").textContent = `QUOTE № ${currentQuote.id}`;
  document.getElementById("quote-category").textContent = currentQuote.category;
  document.getElementById("quote-text").textContent = currentQuote.quote;
  document.getElementById("quote-author").textContent = currentQuote.author;

  const workEl = document.getElementById("quote-work");
  if (currentQuote.work) {
    workEl.textContent = currentQuote.work;
    workEl.style.display = "block";
  } else {
    workEl.style.display = "none";
  }

  updateMainFavButton();
}

function toggleCurrentFavourite() {
  const existingIndex = favourites.findIndex(item => item.quote === currentQuote.quote);

  if (existingIndex !== -1) {
    favourites.splice(existingIndex, 1);
  } else {
    favourites.unshift({
      quote: currentQuote.quote,
      author: currentQuote.author,
      category: currentQuote.category.toUpperCase()
    });
  }

  saveFavourites();
  renderFavourites();
  updateMainFavButton();
}

function updateMainFavButton() {
  updateSaveButtons();
  const isSaved = favourites.some(item => item.quote === currentQuote.quote);
  const btn = document.getElementById("fav-quote-btn");
  const star = document.getElementById("main-fav-star");

  if (isSaved) {
    btn.classList.add("active");
    star.textContent = "★";
  } else {
    btn.classList.remove("active");
    star.textContent = "☆";
  }
}

function renderFavourites() {
  const grid = document.getElementById("favourites-grid");
  document.getElementById("header-fav-count").textContent = favourites.length;
  document.getElementById("section-fav-count").textContent = favourites.length;

  if (favourites.length === 0) {
    grid.innerHTML = `<div class="empty-fav-msg">No favourite quotes yet. Click ☆ on a quote to keep it here.</div>`;
    return;
  }

  grid.innerHTML = favourites.map((item, idx) => `
    <article class="fav-card">
      <div>
        <div class="fav-card-top">
          <span class="fav-card-cat">${escapeHtml(item.category)}</span>
          <button class="fav-remove-btn" onclick="removeFavourite(${idx})" aria-label="Remove quote" title="Remove">×</button>
        </div>
        <p class="fav-card-text">${escapeHtml(item.quote)}</p>
      </div>
      <div class="fav-card-bottom">
        <span class="fav-card-author">${escapeHtml(item.author)}</span>
        <button class="fav-card-copy" onclick="copyFavourite(${idx}, this)">Copy</button>
      </div>
    </article>
  `).join("");
}

function removeFavourite(index) {
  favourites.splice(index, 1);
  saveFavourites();
  renderFavourites();
  updateMainFavButton();
}

function copyFavourite(index, btnElement) {
  const item = favourites[index];
  if (!item) return;
  copyTextToClipboard(formatQuote(item), btnElement);
}

async function copyTextToClipboard(text, buttonEl) {
  try {
    await navigator.clipboard.writeText(text);
    const originalText = buttonEl.textContent;
    buttonEl.textContent = "Copied!";
    setTimeout(() => {
      buttonEl.textContent = originalText;
    }, 1500);
  } catch (err) {
    console.error("Ошибка копирования:", err);
  }
}

function saveFavourites() {
  localStorage.setItem("quotebook_favs", JSON.stringify(favourites));
}

function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
/* ---------- API ---------- */

async function apiGet(endpoint, params = {}) {
  const query = new URLSearchParams(params).toString();
  const response = await fetch(`${API_BASE}/${endpoint}${query ? "?" + query : ""}`, {
    headers: { "X-Api-Key": API_KEY }
  });
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
  return response.json();
}

function normalize(item) {
  const category = item.category || (item.categories && item.categories[0]) || "Wisdom";
  return {
    quote: item.quote,
    author: item.author || "Unknown Author",
    work: item.work || "",
    category: category.toUpperCase()
  };
}

function formatQuote(item) {
  return `"${item.quote}" — ${item.author}`;
}

function readStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

// История увиденных цитат: по ней работает поиск по ключевому слову
function remember(items) {
  const unique = uniqueQuotes([...items.map(normalize), ...readStorage("quotebook_seen", [])]);
  localStorage.setItem("quotebook_seen", JSON.stringify(unique.slice(0, 300)));
}

function uniqueQuotes(items) {
  return [...new Map(items.map(item => [item.quote, item])).values()];
}

/* ---------- Избранное для цитаты дня и поиска ---------- */

function toggleSaved(item) {
  const index = favourites.findIndex(f => f.quote === item.quote);
  if (index !== -1) favourites.splice(index, 1);
  else favourites.unshift(normalize(item));
  saveFavourites();
  renderFavourites();
  updateMainFavButton();
}

function updateSaveButtons() {
  const label = item => favourites.some(f => f.quote === item.quote) ? "Saved ★" : "Save";
  if (dailyQuote) document.getElementById("daily-save-btn").textContent = label(dailyQuote);
  document.querySelectorAll("[data-save]").forEach(btn => {
    btn.textContent = label(searchResults[btn.dataset.save]);
  });
}

/* ---------- Цитата дня ---------- */

async function loadDailyQuote() {
  let isStale = false;
  try {
    const data = await apiGet("quoteoftheday");
    if (!data.length) throw new Error("Empty response");
    dailyQuote = normalize(data[0]);
    dailyDay = new Date().toDateString();
    localStorage.setItem("quotebook_daily", JSON.stringify(dailyQuote));
    remember([dailyQuote]);
  } catch (error) {
    console.error("Ошибка при получении цитаты дня:", error);
    dailyQuote = readStorage("quotebook_daily", null);
    isStale = true;
  }

  document.getElementById("daily-date").textContent = isStale
    ? "OFFLINE"
    : new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long" });
  document.getElementById("daily-text").textContent = dailyQuote ? dailyQuote.quote : "Could not load today's quote.";
  document.getElementById("daily-author").textContent = dailyQuote ? dailyQuote.author : "";
  document.getElementById("daily-actions").hidden = !dailyQuote;
  updateSaveButtons();
}

// Если вкладка открыта несколько дней, обновляем цитату при возвращении на неё
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && dailyDay !== new Date().toDateString()) loadDailyQuote();
});

/* ---------- Поиск ---------- */

function setupSearch() {
  document.getElementById("search-form").addEventListener("submit", event => {
    event.preventDefault();
    searchQuotes();
  });
  document.getElementById("daily-save-btn").addEventListener("click", () => toggleSaved(dailyQuote));
  document.getElementById("daily-copy-btn").addEventListener("click", e => copyTextToClipboard(formatQuote(dailyQuote), e.target));
  document.getElementById("daily-share-btn").addEventListener("click", () => openShare(dailyQuote));
}

async function searchQuotes() {
  const mode = document.getElementById("search-mode").value;
  const query = document.getElementById("search-input").value.trim();
  if (query.length < 2) return;

  const status = document.getElementById("search-status");
  const button = document.getElementById("search-btn");
  const needle = query.toLowerCase();
  button.disabled = true;
  status.textContent = "Searching…";

  let local = [];
  let requests = [];

  if (mode === "author") {
    // Бесплатный тариф отдаёт 1 цитату за запрос, поэтому делаем несколько
    requests = Array.from({ length: 5 }, () => apiGet("randomquotes", { author: query }));
  } else {
    local = [...favourites, ...readStorage("quotebook_seen", [])]
      .filter(item => `${item.quote} ${item.work || ""}`.toLowerCase().includes(needle));
    // В API нет поиска по тексту: дополнительно ищем по теме и названию произведения
    requests = Array.from({ length: 3 }, () => apiGet("randomquotes", { work: query }));
    if (CATEGORIES.includes(needle)) {
      requests.push(...Array.from({ length: 3 }, () => apiGet("randomquotes", { categories: needle })));
    }
  }

  const responses = await Promise.allSettled(requests);
  const remote = responses.filter(r => r.status === "fulfilled").flatMap(r => r.value).map(normalize);
  remember(remote);
  searchResults = uniqueQuotes([...local.map(normalize), ...remote]).slice(0, 20);
  renderSearchResults();

  const failed = responses.some(r => r.status === "rejected");
  if (searchResults.length) {
    status.textContent = `Found: ${searchResults.length}${failed ? " (some requests failed)" : ""}`;
  } else {
    status.textContent = failed ? "Search failed. Check your connection or API limit." : "Nothing found.";
  }
  button.disabled = false;
}

function renderSearchResults() {
  document.getElementById("search-results").innerHTML = searchResults.map((item, idx) => `
    <article class="fav-card">
      <div>
        <div class="fav-card-top"><span class="fav-card-cat">${escapeHtml(item.category)}</span></div>
        <p class="fav-card-text">${escapeHtml(item.quote)}</p>
      </div>
      <div class="fav-card-bottom">
        <span class="fav-card-author">${escapeHtml(item.author)}</span>
        <div class="card-actions">
          <button class="fav-card-copy" data-save="${idx}" onclick="toggleSaved(searchResults[${idx}])">Save</button>
          <button class="fav-card-copy" onclick="copyTextToClipboard(formatQuote(searchResults[${idx}]), this)">Copy</button>
          <button class="fav-card-copy" onclick="openShare(searchResults[${idx}])">Share</button>
        </div>
      </div>
    </article>
  `).join("");
  updateSaveButtons();
}

/* ---------- Отправка в соцсети и мессенджеры ---------- */

function setupShare() {
  document.getElementById("share-quote-btn").addEventListener("click", () => openShare(currentQuote));

  const nativeBtn = document.getElementById("share-native");
  nativeBtn.hidden = !navigator.share;
  nativeBtn.addEventListener("click", async () => {
    try {
      await navigator.share({ text: shareText });
    } catch (err) {
      if (err.name !== "AbortError") console.error("Ошибка отправки:", err);
    }
  });
}

function openShare(item) {
  shareText = formatQuote(item);
  const text = encodeURIComponent(shareText);
  // Telegram требует параметр url: у опубликованного сайта это его адрес, локально — сам текст
  const isPublic = location.protocol.startsWith("http") && !["localhost", "127.0.0.1"].includes(location.hostname);
  const telegram = isPublic
    ? `url=${encodeURIComponent(location.origin + location.pathname)}&text=${text}`
    : `url=${text}`;

  document.getElementById("share-preview").textContent = shareText;
  document.getElementById("share-telegram").href = `https://t.me/share/url?${telegram}`;
  document.getElementById("share-whatsapp").href = `https://wa.me/?text=${text}`;
  document.getElementById("share-x").href = `https://twitter.com/intent/tweet?text=${text}`;
  document.getElementById("share-dialog").showModal();
}
