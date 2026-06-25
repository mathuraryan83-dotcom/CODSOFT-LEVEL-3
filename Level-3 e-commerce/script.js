let cart = JSON.parse(localStorage.getItem("nandinisCart")) || [];
let wishlist = JSON.parse(localStorage.getItem("nandinisWishlist")) || [];
let visibleProducts = 8;

const productGrid = document.getElementById("product-grid");
const cartCount = document.getElementById("cart-count");
const wishlistCount = document.getElementById("wishlist-count");
const cartTitleCount = document.getElementById("cart-title-count");
const wishlistTitleCount = document.getElementById("wishlist-title-count");
const cartItems = document.getElementById("cart-items");
const wishlistItems = document.getElementById("wishlist-items");
const cartTotal = document.getElementById("cart-total");
const cartEmpty = document.getElementById("cart-empty");
const wishlistEmpty = document.getElementById("wishlist-empty");
const cartFooter = document.getElementById("cart-footer");
const overlay = document.getElementById("overlay");
const cartPanel = document.getElementById("cart-panel");
const wishlistPanel = document.getElementById("wishlist-panel");
const toast = document.getElementById("toast");
const loadMoreButton = document.getElementById("load-more");

function money(value) {
  return `₹${value.toLocaleString("en-IN")}`;
}

function getFilteredProducts() {
  const search = document.getElementById("product-search").value.toLowerCase().trim();
  const category = document.getElementById("category-filter").value;

  return products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search) ||
      product.category.toLowerCase().includes(search);

    const matchesCategory = category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });
}

function renderProducts() {
  const filteredProducts = getFilteredProducts();
  const list = filteredProducts.slice(0, visibleProducts);

  productGrid.innerHTML = list
    .map(
      (product, index) => `
      <article class="product-card" style="animation-delay:${index * 0.06}s">
        <div class="product-image color-${product.color}">
          <span class="badge">${product.badge}</span>

          <button class="wish-btn ${wishlist.includes(product.id) ? "active" : ""}" onclick="toggleWishlist(${product.id})">
            ${wishlist.includes(product.id) ? "♥" : "♡"}
          </button>

          <span>${product.emoji}</span>
        </div>

        <div class="product-info">
          <p class="product-category">${product.category}</p>
          <h3>${product.name}</h3>

          <div class="product-bottom">
            <p class="price">
              ${money(product.price)}
              <span class="old-price">${money(product.oldPrice)}</span>
            </p>

            <p class="rating">★ ${product.rating}</p>
          </div>

          <button class="add-btn" onclick="addToCart(${product.id})">
            Add to Bag
          </button>
        </div>
      </article>
    `
    )
    .join("");

  if (filteredProducts.length === 0) {
    productGrid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:50px;color:#7c6c68">
        No styles found. Try another search.
      </div>
    `;
  }

  loadMoreButton.style.display =
    filteredProducts.length > visibleProducts ? "block" : "none";
}

function addToCart(productId) {
  const existing = cart.find((item) => item.id === productId);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id: productId, quantity: 1 });
  }

  saveCart();
  showToast("Added to your bag ✦");
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveCart();
}

function changeQuantity(productId, amount) {
  const item = cart.find((cartItem) => cartItem.id === productId);

  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    removeFromCart(productId);
  } else {
    saveCart();
  }
}

function saveCart() {
  localStorage.setItem("nandinisCart", JSON.stringify(cart));
  updateCartUI();
}

function updateCartUI() {
  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);

  const totalPrice = cart.reduce((total, item) => {
    const product = products.find((productItem) => productItem.id === item.id);
    return total + product.price * item.quantity;
  }, 0);

  cartCount.textContent = totalItems;
  cartTitleCount.textContent = `(${totalItems})`;
  cartTotal.textContent = money(totalPrice);

  cartEmpty.classList.toggle("show", cart.length === 0);
  cartFooter.style.display = cart.length === 0 ? "none" : "block";

  cartItems.innerHTML = cart
    .map((item) => {
      const product = products.find((productItem) => productItem.id === item.id);

      return `
        <div class="cart-item">
          <div class="cart-item-image color-${product.color}">
            ${product.emoji}
          </div>

          <div>
            <h4>${product.name}</h4>
            <p>${product.category}</p>
            <strong>${money(product.price)}</strong>

            <div class="qty-control">
              <button onclick="changeQuantity(${product.id}, -1)">−</button>
              <span>${item.quantity}</span>
              <button onclick="changeQuantity(${product.id}, 1)">+</button>
            </div>
          </div>

          <button class="remove-item" onclick="removeFromCart(${product.id})">
            Remove
          </button>
        </div>
      `;
    })
    .join("");
}

function toggleWishlist(productId) {
  if (wishlist.includes(productId)) {
    wishlist = wishlist.filter((id) => id !== productId);
    showToast("Removed from wishlist");
  } else {
    wishlist.push(productId);
    showToast("Saved to your wishlist ♡");
  }

  localStorage.setItem("nandinisWishlist", JSON.stringify(wishlist));
  updateWishlistUI();
  renderProducts();
}

function updateWishlistUI() {
  wishlistCount.textContent = wishlist.length;
  wishlistTitleCount.textContent = `(${wishlist.length})`;

  wishlistEmpty.classList.toggle("show", wishlist.length === 0);

  wishlistItems.innerHTML = wishlist
    .map((id) => {
      const product = products.find((item) => item.id === id);

      return `
        <div class="wishlist-item">
          <div class="cart-item-image color-${product.color}">
            ${product.emoji}
          </div>

          <div>
            <h4>${product.name}</h4>
            <p>${money(product.price)} · ${product.category}</p>
            <button class="add-btn" onclick="addToCart(${product.id})">
              Add to Bag
            </button>
          </div>

          <button class="remove-item" onclick="toggleWishlist(${product.id})">
            Remove
          </button>
        </div>
      `;
    })
    .join("");
}

function openPanel(panel) {
  closeAllPanels();
  overlay.classList.add("show");
  panel.classList.add("show");
  document.body.classList.add("no-scroll");
}

function closeAllPanels() {
  overlay.classList.remove("show");
  cartPanel.classList.remove("show");
  wishlistPanel.classList.remove("show");
  document.body.classList.remove("no-scroll");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2400);
}

/* Cart and Wishlist */
document.querySelector(".cart-open").addEventListener("click", () => {
  openPanel(cartPanel);
});

document.querySelector(".wishlist-open").addEventListener("click", () => {
  openPanel(wishlistPanel);
});

document.querySelectorAll(".close-panel").forEach((button) => {
  button.addEventListener("click", closeAllPanels);
});

overlay.addEventListener("click", closeAllPanels);

/* Proper Login Button */
document.querySelector(".login-open").addEventListener("click", () => {
  document.getElementById("auth-modal").classList.add("show");
  document.body.classList.add("no-scroll");
});

/* Search and Category Filter */
document.getElementById("product-search").addEventListener("input", () => {
  visibleProducts = 8;
  renderProducts();
});

document.getElementById("category-filter").addEventListener("change", () => {
  visibleProducts = 8;
  renderProducts();

  document.getElementById("products").scrollIntoView({
    behavior: "smooth",
  });
});

document.querySelectorAll(".filter-category").forEach((button) => {
  button.addEventListener("click", () => {
    document.getElementById("category-filter").value = button.dataset.category;

    visibleProducts = 8;
    renderProducts();

    document.getElementById("products").scrollIntoView({
      behavior: "smooth",
    });
  });
});

loadMoreButton.addEventListener("click", () => {
  visibleProducts += 4;
  renderProducts();
});

/* Mobile Menu */
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("show");
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("show");
  });
});

/* Search Icon */
document.querySelector(".search-open").addEventListener("click", () => {
  document.getElementById("products").scrollIntoView({
    behavior: "smooth",
  });

  setTimeout(() => {
    document.getElementById("product-search").focus();
  }, 700);
});

/* Checkout */
document.querySelectorAll(".checkout-open").forEach((button) => {
  button.addEventListener("click", () => {
    if (cart.length === 0) {
      showToast("Your bag is empty.");
      return;
    }

    closeAllPanels();
    renderCheckout();

    document.getElementById("checkout-modal").classList.add("show");
    document.body.classList.add("no-scroll");
  });
});

function renderCheckout() {
  const checkoutItems = document.getElementById("checkout-items");
  const checkoutTotal = document.getElementById("checkout-total");

  const total = cart.reduce((sum, item) => {
    const product = products.find((productItem) => productItem.id === item.id);
    return sum + product.price * item.quantity;
  }, 0);

  checkoutItems.innerHTML = cart
    .map((item) => {
      const product = products.find((productItem) => productItem.id === item.id);

      return `
        <div class="checkout-mini-item">
          <span>${product.name} × ${item.quantity}</span>
          <b>${money(product.price * item.quantity)}</b>
        </div>
      `;
    })
    .join("");

  checkoutTotal.textContent = money(total);
}

/* Close Modals */
function closeModals() {
  document.querySelectorAll(".modal").forEach((modal) => {
    modal.classList.remove("show");
  });

  document.body.classList.remove("no-scroll");
}

document.querySelectorAll(".modal-close").forEach((button) => {
  button.addEventListener("click", closeModals);
});

document.querySelectorAll(".modal").forEach((modal) => {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModals();
    }
  });
});

/* Login / Register Tabs */
document.querySelectorAll(".auth-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".auth-tab").forEach((item) => {
      item.classList.remove("active");
    });

    tab.classList.add("active");

    document
      .getElementById("login-form")
      .classList.toggle("hidden", tab.dataset.tab !== "login");

    document
      .getElementById("register-form")
      .classList.toggle("hidden", tab.dataset.tab !== "register");
  });
});

document.getElementById("login-form").addEventListener("submit", (event) => {
  event.preventDefault();
  closeModals();
  showToast("Welcome back to Nandini's ✦");
});

document.getElementById("register-form").addEventListener("submit", (event) => {
  event.preventDefault();
  closeModals();
  showToast("Your account has been created ♡");
});

/* Place Order */
document.getElementById("checkout-form").addEventListener("submit", (event) => {
  event.preventDefault();

  cart = [];
  saveCart();
  closeModals();

  document.getElementById("success-modal").classList.add("show");
  document.body.classList.add("no-scroll");
});

document.querySelector(".success-close").addEventListener("click", closeModals);

/* Newsletter */
document.getElementById("newsletter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  event.target.reset();
  showToast("You're on the list. Welcome ♡");
});

/* Cursor Glow */
const cursorGlow = document.querySelector(".cursor-glow");

document.addEventListener("mousemove", (event) => {
  cursorGlow.style.left = `${event.clientX}px`;
  cursorGlow.style.top = `${event.clientY}px`;
});

/* Scroll Animation */
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((element) => {
  observer.observe(element);
});

/* Start Website */
renderProducts();
updateCartUI();
updateWishlistUI();