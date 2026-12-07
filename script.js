const API_KEY = "bsuvMpgDLZTwhcH6yWFR8hoQRgVYrRumaV5B4lrt";
const API_URL = "https://api.api-ninjas.com/v2/quotes";

let currentQuote = {
  id: "024",
  quote: "One must love life more than the meaning of life.",
  author: "Fyodor Dostoevsky",
  work: "«Brothers Karamazov»",
  category: "Life"
};

let quoteCounter = 24;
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
    const url = selectedCategory === "all"
      ? API_URL
      : `${API_URL}?categories=${encodeURIComponent(selectedCategory)}`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "X-Api-Key": API_KEY
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const data = await response.json();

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
  copyTextToClipboard(`"${item.quote}" — ${item.author}`, btnElement);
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