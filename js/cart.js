/* Demo cart and wishlist. Data is stored only in this browser using localStorage. */
document.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add], [data-detail-add]");
  const wishlistButton = event.target.closest("[data-wishlist]");
  const removeButton = event.target.closest("[data-remove]");
  const quantityButton = event.target.closest("[data-quantity]");

  if (addButton) {
    const productId = addButton.dataset.add || addButton.dataset.detailAdd;
    const selectedSize =
      document.querySelector(".size-option.selected")?.dataset.size || "M";
    addToCart(productId, selectedSize);
  }

  if (wishlistButton) toggleWishlist(wishlistButton.dataset.wishlist);
  if (removeButton) removeFromCart(removeButton.dataset.remove);
  if (quantityButton)
    changeQuantity(
      quantityButton.dataset.id,
      Number(quantityButton.dataset.quantity),
    );
});

document.addEventListener("DOMContentLoaded", () => {
  renderCartPage();
  renderCheckoutSummary();
  setupDemoCheckout();
  updateHeaderCounts();
});

function readCart() {
  try {
    return JSON.parse(localStorage.getItem("sweaty-cart")) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem("sweaty-cart", JSON.stringify(cart));
  updateHeaderCounts();
  renderCartPage();
  renderCheckoutSummary();
}

function addToCart(productId, size) {
  const product = window.SWEATY_PRODUCTS?.find((item) => item.id === productId);
  if (!product) return;

  const cart = readCart();
  const existingItem = cart.find(
    (item) => item.id === productId && item.size === size,
  );

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ id: productId, size, quantity: 1 });
  }

  saveCart(cart);
  if (typeof window.showToast === "function") {
    window.showToast(`${product.name} added to your bag`, "VIEW BAG", "cart.html");
  }
}

function toggleWishlist(productId) {
  let wishlist = [];

  try {
    wishlist = JSON.parse(localStorage.getItem("sweaty-wishlist")) || [];
  } catch {
    wishlist = [];
  }

  wishlist = wishlist.includes(productId)
    ? wishlist.filter((id) => id !== productId)
    : [...wishlist, productId];

  localStorage.setItem("sweaty-wishlist", JSON.stringify(wishlist));
  updateHeaderCounts();

  if (typeof renderHomeProducts === "function") renderHomeProducts();
  if (typeof setupStorePage === "function") setupStorePage();
  if (typeof renderWishlist === "function") renderWishlist();

  const product = window.SWEATY_PRODUCTS?.find((item) => item.id === productId);
  if (product && typeof window.showToast === "function") {
    const isSaved = wishlist.includes(productId);
    window.showToast(
      isSaved ? `${product.name} saved to your wishlist` : `${product.name} removed from your wishlist`,
      "VIEW WISHLIST",
      "wishlist.html",
    );
  }
}

function removeFromCart(productId) {
  const clickedButton = document.querySelector(`[data-remove="${productId}"]`);
  const selectedSize = clickedButton?.dataset.size;
  const cart = readCart().filter(
    (item) => !(item.id === productId && item.size === selectedSize),
  );
  saveCart(cart);
}

function changeQuantity(productId, change) {
  const cart = readCart();
  const item = cart.find((entry) => entry.id === productId);
  if (!item) return;

  item.quantity += change;
  saveCart(cart.filter((entry) => entry.quantity > 0));
}

function getCartProducts() {
  return readCart()
    .map((cartItem) => {
      const product = window.SWEATY_PRODUCTS?.find(
        (item) => item.id === cartItem.id,
      );
      return product
        ? { ...product, size: cartItem.size, quantity: cartItem.quantity }
        : null;
    })
    .filter(Boolean);
}

function getCartTotal(items) {
  return items.reduce((total, item) => total + item.price * item.quantity, 0);
}

function renderCartPage() {
  const container = document.getElementById("cart-content");
  if (!container || !window.SWEATY_PRODUCTS) return;

  const items = getCartProducts();
  if (!items.length) {
    container.innerHTML =
      '<div class="empty-state">Your bag is empty. <a class="text-link" href="store.html">START SHOPPING ↗</a></div>';
    return;
  }

  const itemMarkup = items
    .map(
      (item) => `
    <article class="cart-item">
      <img src="${item.image}" alt="${item.name}">
      <div>
        <h3>${item.name}</h3>
        <p>Size: ${item.size} / ${item.color}</p>
        <div class="quantity-control">
          <button data-quantity="-1" data-id="${item.id}" aria-label="Decrease quantity">−</button>
          <span>${item.quantity}</span>
          <button data-quantity="1" data-id="${item.id}" aria-label="Increase quantity">+</button>
        </div>
        <button data-remove="${item.id}" data-size="${item.size}">REMOVE</button>
      </div>
      <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
    </article>
  `,
    )
    .join("");

  container.innerHTML = `
    <div>${itemMarkup}</div>
    <aside class="cart-summary">
      <h2>ORDER SUMMARY</h2>
      <div class="summary-line"><span>Subtotal</span><strong>$${getCartTotal(items).toFixed(2)}</strong></div>
      <div class="summary-line"><span>Shipping</span><span>Calculated later</span></div>
      <div class="summary-line summary-total"><span>Total</span><strong>$${getCartTotal(items).toFixed(2)} USD</strong></div>
      <a class="button button-dark" href="checkout.html">CONTINUE TO CHECKOUT ↗</a>
      <p class="muted small">Demo cart only. No real order or payment is created.</p>
    </aside>
  `;
}

function renderCheckoutSummary() {
  const container = document.getElementById("checkout-summary");
  if (!container || !window.SWEATY_PRODUCTS) return;

  const items = getCartProducts();
  const lines = items
    .map(
      (item) =>
        `<div class="summary-line"><span>${item.name} × ${item.quantity}</span><strong>$${(item.price * item.quantity).toFixed(2)}</strong></div>`,
    )
    .join("");
  container.innerHTML = `${lines || '<p class="muted">Your bag is currently empty.</p>'}<div class="summary-line summary-total"><span>Subtotal</span><strong>$${getCartTotal(items).toFixed(2)} USD</strong></div>`;
}

function setupDemoCheckout() {
  const form = document.getElementById("checkout-form");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!readCart().length) {
      if (typeof window.showPopup === "function") {
        window.showPopup("Your bag is empty", "Add a product before starting checkout.");
      }
      return;
    }

    if (typeof window.showPopup === "function") {
      window.showPopup(
        "Demo order complete",
        "No real order was placed and no payment was taken.",
      );
    }
  });
}
