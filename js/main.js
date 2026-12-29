/* Shared interactions used across SWEATY pages. */
document.addEventListener("DOMContentLoaded", () => {
  setupPopupSystem();
  setupMobileMenu();
  setupScrollReveals();
  renderHomeProducts();
  setupStorePage();
  renderProductDetail();
  renderWishlist();
  updateHeaderCounts();
});

function setupPopupSystem() {
  if (document.getElementById("sweaty-toast-stack")) return;

  const toastStack = document.createElement("div");
  toastStack.id = "sweaty-toast-stack";
  toastStack.className = "sweaty-toast-stack";
  toastStack.setAttribute("aria-live", "polite");
  toastStack.setAttribute("aria-atomic", "true");
  document.body.appendChild(toastStack);

  const dialog = document.createElement("dialog");
  dialog.id = "sweaty-popup";
  dialog.className = "sweaty-popup";
  dialog.setAttribute("aria-labelledby", "sweaty-popup-title");
  dialog.innerHTML = `
    <div class="sweaty-popup-icon" aria-hidden="true">✓</div>
    <div class="sweaty-popup-copy">
      <p class="eyebrow">SWEATY STUDIO</p>
      <h2 id="sweaty-popup-title"></h2>
      <p id="sweaty-popup-message"></p>
    </div>
    <button class="sweaty-popup-close" type="button" aria-label="Close popup">×</button>
  `;
  document.body.appendChild(dialog);

  const closeButton = dialog.querySelector(".sweaty-popup-close");
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  window.showToast = function showToast(message, actionLabel, actionHref) {
    const toast = document.createElement("div");
    toast.className = "sweaty-toast";
    toast.innerHTML = `
      <span class="sweaty-toast-mark" aria-hidden="true">✓</span>
      <span class="sweaty-toast-message"></span>
    `;
    toast.querySelector(".sweaty-toast-message").textContent = message;

    if (actionLabel && actionHref) {
      const action = document.createElement("a");
      action.className = "sweaty-toast-action";
      action.href = actionHref;
      action.textContent = actionLabel;
      toast.appendChild(action);
    }

    toastStack.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add("visible"));

    window.setTimeout(() => {
      toast.classList.remove("visible");
      window.setTimeout(() => toast.remove(), 220);
    }, 3800);
  };

  window.showPopup = function showPopup(title, message) {
    dialog.querySelector("#sweaty-popup-title").textContent = title;
    dialog.querySelector("#sweaty-popup-message").textContent = message;
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  };
}

function setupMobileMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");

  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.textContent = isOpen ? "×" : "☰";
  });
}

function setupScrollReveals() {
  const revealItems = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          currentObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );

  revealItems.forEach((item) => observer.observe(item));
}

function getProductCard(product) {
  const savedItems = getSavedItems();
  const isSaved = savedItems.includes(product.id);

  return `
    <article class="product-card">
      <div class="product-image-wrap">
        <a href="product.html?id=${encodeURIComponent(product.id)}" aria-label="View ${product.name}">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
        </a>
        <span class="product-tag">${product.tag}</span>
        <button class="wishlist-button ${isSaved ? "saved" : ""}" data-wishlist="${product.id}" aria-label="Toggle ${product.name} in wishlist">${isSaved ? "♥" : "♡"}</button>
        <button class="quick-add" data-add="${product.id}">QUICK ADD / M</button>
      </div>
      <div class="product-info">
        <div><h3>${product.name}</h3><p>${product.color}</p></div>
        <span class="product-price">$${product.price.toFixed(2)}</span>
      </div>
    </article>
  `;
}

function renderHomeProducts() {
  const container = document.getElementById("home-products");
  if (!container || !window.SWEATY_PRODUCTS) return;

  container.innerHTML = window.SWEATY_PRODUCTS.slice(0, 4)
    .map(getProductCard)
    .join("");
}

function setupStorePage() {
  const container = document.getElementById("store-products");
  if (!container || !window.SWEATY_PRODUCTS) return;

  const filterButtons = document.querySelectorAll("[data-filter]");
  const sortSelect = document.getElementById("sort-products");
  const params = new URLSearchParams(window.location.search);
  let activeCategory = params.get("category") || "All";

  function render() {
    let products = [...window.SWEATY_PRODUCTS];

    if (activeCategory !== "All") {
      products = products.filter(
        (product) => product.category === activeCategory,
      );
    }

    if (sortSelect && sortSelect.value === "low") {
      products.sort((a, b) => a.price - b.price);
    }

    if (sortSelect && sortSelect.value === "high") {
      products.sort((a, b) => b.price - a.price);
    }

    container.innerHTML = products.length
      ? products.map(getProductCard).join("")
      : '<p class="empty-state">No products in this category yet.</p>';

    filterButtons.forEach((button) => {
      button.classList.toggle(
        "active",
        button.dataset.filter === activeCategory,
      );
    });
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.filter;
      render();
    });
  });

  if (sortSelect) sortSelect.addEventListener("change", render);
  render();
}

function renderProductDetail() {
  const container = document.getElementById("product-detail");
  if (!container || !window.SWEATY_PRODUCTS) return;

  const params = new URLSearchParams(window.location.search);
  const product = window.SWEATY_PRODUCTS.find(
    (item) => item.id === params.get("id"),
  );

  if (!product) {
    container.innerHTML =
      '<div class="page-intro"><p class="eyebrow">STORE / PRODUCT</p><h1>PRODUCT NOT FOUND.</h1><a class="button button-dark" href="store.html">RETURN TO STORE ↗</a></div>';
    return;
  }

  container.innerHTML = `
    <p class="eyebrow">STORE / ${product.category.toUpperCase()}</p>
    <div class="product-detail-layout">
      <img class="detail-image" src="${product.image}" alt="${product.name}">
      <div class="detail-info">
        <p class="eyebrow">${product.tag}</p>
        <h1>${product.name}</h1>
        <p class="detail-price">$${product.price.toFixed(2)} USD</p>
        <p class="detail-description">${product.description}</p>
        <p class="muted">Colour: ${product.color}</p>
        <span class="size-label">SELECT SIZE</span>
        <div class="size-options">
          ${["XS", "S", "M", "L", "XL"].map((size) => `<button class="size-option ${size === "M" ? "selected" : ""}" data-size="${size}">${size}</button>`).join("")}
        </div>
        <button class="button button-dark detail-add" data-detail-add="${product.id}">ADD TO BAG — $${product.price.toFixed(2)}</button>
        <p class="muted small">Demo product information. Confirm actual materials, sizing and stock before launch.</p>
      </div>
    </div>
  `;

  container.querySelectorAll("[data-size]").forEach((button) => {
    button.addEventListener("click", () => {
      container
        .querySelectorAll("[data-size]")
        .forEach((item) => item.classList.remove("selected"));
      button.classList.add("selected");
    });
  });
}

function getSavedItems() {
  try {
    return JSON.parse(localStorage.getItem("sweaty-wishlist")) || [];
  } catch {
    return [];
  }
}

function renderWishlist() {
  const container = document.getElementById("wishlist-products");
  if (!container || !window.SWEATY_PRODUCTS) return;

  const savedIds = getSavedItems();
  const savedProducts = window.SWEATY_PRODUCTS.filter((product) =>
    savedIds.includes(product.id),
  );

  container.innerHTML = savedProducts.length
    ? savedProducts.map(getProductCard).join("")
    : '<div class="empty-state">Your wishlist is empty. <a class="text-link" href="store.html">DISCOVER THE STORE ↗</a></div>';
}

function updateHeaderCounts() {
  const cart = JSON.parse(localStorage.getItem("sweaty-cart") || "[]");
  const wishlist = getSavedItems();
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  document
    .querySelectorAll("#cart-count")
    .forEach((element) => (element.textContent = cartCount));
  document
    .querySelectorAll("#wishlist-count")
    .forEach((element) => (element.textContent = wishlist.length));
}
