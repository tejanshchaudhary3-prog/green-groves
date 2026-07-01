// app.js - GreenGroves Grocery Store Frontend Logic

// Default Product Dataset
const defaultProducts = [
  {
    id: 1,
    name: "Fresh Red Apples",
    category: "fruits",
    price: 2.99,
    rating: 4.8,
    reviews: 124,
    image: "assets/apple.png",
    description: "Sweet, crispy, and hand-picked organic red apples. Rich in antioxidants and perfect for a healthy daily snack, baking, or fresh morning juices.",
    tags: ["Organic", "Fresh"],
    nutrition: { calories: "95 kcal", carbs: "25g", fiber: "4.4g", protein: "0.5g" },
    inStock: true
  },
  {
    id: 2,
    name: "Organic Broccoli",
    category: "vegetables",
    price: 1.99,
    rating: 4.6,
    reviews: 86,
    image: "assets/broccoli.png",
    description: "Fresh, vibrant, and nutrient-dense organic broccoli head. Hand-harvested and packed with essential vitamins C and K, folate, and potassium.",
    tags: ["Organic", "Farm Fresh"],
    nutrition: { calories: "31 kcal", carbs: "6g", fiber: "2.4g", protein: "2.5g" },
    inStock: true
  },
  {
    id: 3,
    name: "Glass Bottle Milk (Whole)",
    category: "dairy",
    price: 3.49,
    rating: 4.9,
    reviews: 215,
    image: "assets/milk.png",
    description: "Creamy, cold whole milk from local pasture-raised cows. Standard glass-bottled processing to preserve its rich flavor, calcium, and vitamin D content.",
    tags: ["Local", "Eco-friendly"],
    nutrition: { calories: "150 kcal", protein: "8g", fat: "8g", calcium: "30%" },
    inStock: true
  },
  {
    id: 4,
    name: "Artisanal Sourdough Bread",
    category: "bakery",
    price: 4.99,
    rating: 4.7,
    reviews: 98,
    image: "assets/bread.png",
    description: "Golden-brown crusty sourdough loaf made with organic stoneground flour, pure spring water, and natural wild yeast starter. Slow fermented for 24 hours.",
    tags: ["Freshly Baked", "Artisanal"],
    nutrition: { calories: "185 kcal", carbs: "36g", fiber: "2.1g", protein: "6g" },
    inStock: true
  },
  {
    id: 5,
    name: "Organic Avocado Pack",
    category: "fruits",
    price: 5.49,
    rating: 4.8,
    reviews: 142,
    image: "assets/avocado.png",
    description: "Creamy and delicious organic avocados. Perfect for breakfast toast, protein-packed salads, or making your own fresh homemade guacamole.",
    tags: ["Superfood", "Organic"],
    nutrition: { calories: "160 kcal", carbs: "8.5g", fat: "15g", fiber: "6.7g" },
    inStock: true
  },
  {
    id: 6,
    name: "Sweet Organic Strawberries",
    category: "fruits",
    price: 3.99,
    rating: 4.9,
    reviews: 189,
    image: "assets/strawberries.png",
    description: "Plump, juicy, and extremely sweet organic strawberries. Locally grown and picked at peak ripeness to ensure the ultimate berry flavor experience.",
    tags: ["Organic", "Sweet"],
    nutrition: { calories: "49 kcal", carbs: "11.7g", fiber: "3g", vitaminC: "149%" },
    inStock: true
  }
];

// Initialize products in local storage if not already present
let products = JSON.parse(localStorage.getItem("products"));
if (!products || products.length === 0) {
  products = defaultProducts;
  localStorage.setItem("products", JSON.stringify(products));
}

// App State
let cart = [];
let selectedCategory = "all";
let searchQuery = "";
let currentTheme = localStorage.getItem("theme") || "light";

// Document Initializer
document.addEventListener("DOMContentLoaded", () => {
  // Theme Early Binding
  document.documentElement.setAttribute("data-theme", currentTheme);
  updateThemeIcon();

  // Load cart from local storage
  loadCart();

  // Load query parameter categories and search search filters
  const urlParams = new URLSearchParams(window.location.search);
  const catParam = urlParams.get("category");
  if (catParam) {
    selectedCategory = catParam;
    
    // Set active class on corresponding tab
    const tabs = document.querySelectorAll(".category-tab");
    tabs.forEach(tab => {
      if (tab.dataset.category === catParam) {
        tab.classList.add("active");
      } else {
        tab.classList.remove("active");
      }
    });
  }

  const searchParam = urlParams.get("search");
  if (searchParam) {
    searchQuery = searchParam.toLowerCase().trim();
    const searchInput = document.getElementById("search-input");
    if (searchInput) {
      searchInput.value = searchParam;
    }
  }

  // Initialize UI
  renderProducts();
  renderFeaturedProducts();
  updateCartUI();

  // Bind Event Listeners
  setupEventListeners();
});

// Event Listeners Setup
function setupEventListeners() {
  // Sticky Header Effect
  window.addEventListener("scroll", () => {
    const header = document.querySelector("header");
    if (header) {
      if (window.scrollY > 20) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    }
  });

  // Theme Toggle
  const themeToggleBtn = document.getElementById("theme-toggle");
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", toggleTheme);
  }

  // Cart Drawer Controls
  const cartBtn = document.getElementById("cart-btn");
  const closeCartBtn = document.getElementById("close-cart");
  const cartBackdrop = document.getElementById("cart-drawer-backdrop");

  if (cartBtn) cartBtn.addEventListener("click", openCartDrawer);
  if (closeCartBtn) closeCartBtn.addEventListener("click", closeCartDrawer);
  
  // Close drawer if clicking outside the side panel
  if (cartBackdrop) {
    cartBackdrop.addEventListener("click", (e) => {
      if (e.target === cartBackdrop) {
        closeCartDrawer();
      }
    });
  }

  // Modal Backdrop Dismiss
  const modals = document.querySelectorAll(".modal-backdrop");
  modals.forEach(modal => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        closeModal(modal.id);
      }
    });
  });

  // Modal Close Buttons
  const modalCloses = document.querySelectorAll(".modal-close button");
  modalCloses.forEach(btn => {
    btn.addEventListener("click", (e) => {
      const modal = e.target.closest(".modal-backdrop");
      if (modal) closeModal(modal.id);
    });
  });

  // Category Filtering
  const categoryTabs = document.querySelectorAll(".category-tab");
  categoryTabs.forEach(tab => {
    tab.addEventListener("click", (e) => {
      // Remove active class from all
      categoryTabs.forEach(t => t.classList.remove("active"));
      
      // Add to clicked
      const activeTab = e.currentTarget;
      activeTab.classList.add("active");
      
      // Update State and Render
      selectedCategory = activeTab.dataset.category;
      renderProducts();
    });
  });

  // Search Input
  const searchInput = document.getElementById("search-input");
  if (searchInput) {
    // Live searching if on shop.html
    searchInput.addEventListener("input", (e) => {
      if (window.location.pathname.endsWith("shop.html")) {
        searchQuery = e.target.value.toLowerCase().trim();
        renderProducts();
      }
    });

    // Press enter key to search and redirect if on other pages
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const val = e.target.value.toLowerCase().trim();
        if (window.location.pathname.endsWith("shop.html")) {
          searchQuery = val;
          renderProducts();
        } else {
          window.location.href = `shop.html?search=${encodeURIComponent(val)}`;
        }
      }
    });
  }

  // Newsletter Submit
  const newsletterForm = document.querySelector(".newsletter-form");
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector("input");
      if (input.value) {
        showToast("Successfully subscribed to our newsletter!", "success");
        input.value = "";
      }
    });
  }

  // Checkout Button in Drawer
  const checkoutBtn = document.getElementById("checkout-btn");
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", openCheckoutModal);
  }

  // Checkout Form Submission
  const checkoutForm = document.getElementById("checkout-form");
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", handleCheckoutSubmit);
  }

  // Mobile Navigation Hamburger Toggle
  const menuToggle = document.getElementById("mobile-menu-toggle");
  const mainNav = document.getElementById("main-navigation");
  
  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      mainNav.classList.toggle("open");
      
      const icon = menuToggle.querySelector("svg");
      if (mainNav.classList.contains("open")) {
        // "X" Icon
        icon.innerHTML = `<path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>`;
      } else {
        // Hamburger Menu Icon
        icon.innerHTML = `<path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>`;
      }
    });

    // Close menu when clicking outside of the header
    document.addEventListener("click", (e) => {
      if (!menuToggle.contains(e.target) && !mainNav.contains(e.target)) {
        mainNav.classList.remove("open");
        const icon = menuToggle.querySelector("svg");
        if (icon) {
          icon.innerHTML = `<path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>`;
        }
      }
    });
  }
}

// Theme Controls
function toggleTheme() {
  currentTheme = currentTheme === "light" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", currentTheme);
  localStorage.setItem("theme", currentTheme);
  updateThemeIcon();
}

function updateThemeIcon() {
  const icon = document.getElementById("theme-icon");
  if (!icon) return;
  if (currentTheme === "dark") {
    // Sun Icon
    icon.innerHTML = `<path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58c-.39-.39-1.03-.39-1.41 0s-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37c-.39-.39-1.03-.39-1.41 0s-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41l-1.06-1.06zm1.06-12.37c-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06c.39-.38.39-1.03 0-1.41zm-12.37 12.37c-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06c.38-.38.38-1.03 0-1.41z"/>`;
  } else {
    // Moon Icon
    icon.innerHTML = `<path d="M12.3 22h-.1c-5.4 0-10-4.6-10-10 0-4.3 2.9-8.1 7.1-9.3.5-.1 1 .2 1.1.7.1.5-.2 1-.7 1.1-3.2.9-5.5 3.8-5.5 7.1 0 4.1 3.4 7.5 7.5 7.5 3.3 0 6.2-2.2 7.1-5.3.1-.5.7-.8 1.2-.6.5.1.8.7.6 1.2-.9 4-4.5 6.6-8.3 6.6zm2.5-12.3c.1-.1.2-.1.3-.2.8-.7 1.6-1.4 2.2-2.2.3-.4.7-.7 1.1-.9.6-.3 1.3-.3 1.9.1.5.3.8.9.8 1.5 0 .5-.2 1-.5 1.4-.6.8-1.4 1.5-2.2 2.2-.1.1-.2.2-.3.3-.4.3-.7.7-.9 1.1-.3.6-.3 1.3.1 1.9.3.5.9.8 1.5.8.5 0 1-.2 1.4-.5.8-.6 1.5-1.4 2.2-2.2.1-.1.1-.2.2-.3.2-.2.5-.3.8-.3 1 0 1.8.8 1.8 1.8 0 .5-.2 1-.5 1.4-.7.8-1.4 1.6-2.2 2.2-.1.1-.2.2-.3.3-.4.3-.7.7-.9 1.1-.3.6-.3 1.3.1 1.9.3.5.9.8 1.5.8.5 0 1-.2 1.4-.5.8-.6 1.5-1.4 2.2-2.2h.1c.4-.3.8-.4 1.3-.4s1 .2 1.4.5c.8.6 1.5 1.4 2.2 2.2v.1c.3.4.4.8.4 1.3s-.2 1-.5 1.4c-.6.8-1.4 1.5-2.2 2.2v.1c-.2.2-.3.5-.3.8 0 1 .8 1.8 1.8 1.8.5 0 1-.2 1.4-.5.8-.7 1.6-1.4 2.2-2.2.1-.1.2-.2.3-.3.3-.4.7-.7 1.1-.9.6-.3 1.3-.3 1.9.1.5.3.8.9.8 1.5 0 .5-.2 1-.5 1.4-.6.8-1.4 1.5-2.2 2.2-.1.1-.2.2-.3.3-.4.3-.7.7-.9 1.1-.3.6-.3 1.3.1 1.9.3.5.9.8 1.5.8z"/>`;
  }
}

// Render Product Grid
function renderProducts() {
  const grid = document.getElementById("products-grid");
  if (!grid) return;

  grid.innerHTML = "";

  // Filter Items
  const filtered = products.filter(product => {
    const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery) ||
                          product.category.toLowerCase().includes(searchQuery) ||
                          product.description.toLowerCase().includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; color: var(--text-secondary);">
        <svg style="width: 64px; height: 64px; fill: var(--border-color); margin-bottom: 16px;" viewBox="0 0 24 24">
          <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
        </svg>
        <h3>No products found</h3>
        <p>Try clearing your search query or choosing another category.</p>
      </div>
    `;
    return;
  }

  filtered.forEach(product => {
    const card = document.createElement("div");
    card.className = "product-card";
    
    // Check if item has a tag
    const firstTag = product.tags && product.tags[0] ? `<span class="product-tag">${product.tags[0]}</span>` : "";

    // Determine stock status and disable button if out of stock
    const isInStock = product.inStock !== false && product.inStock !== "false";
    const stockTag = !isInStock 
      ? `<span class="product-tag" style="background-color: #d90429;">Out of Stock</span>` 
      : firstTag;

    const cartButton = isInStock
      ? `<button class="add-to-cart-btn" onclick="addToCart(${product.id})" aria-label="Add to cart">
          <svg viewBox="0 0 24 24">
            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
          </svg>
         </button>`
      : `<button class="add-to-cart-btn" disabled aria-label="Out of stock" style="background-color: #5c6760; opacity: 0.6; cursor: not-allowed; box-shadow: none;">
          <svg viewBox="0 0 24 24">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
         </button>`;

    card.innerHTML = `
      <div class="product-image-container">
        ${stockTag}
        <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy" style="${!isInStock ? 'filter: grayscale(0.6); opacity: 0.7;' : ''}">
        <div class="quick-view-overlay">
          <button class="quick-view-btn" onclick="openQuickView(${product.id})">Quick View</button>
        </div>
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3 class="product-name" style="${!isInStock ? 'text-decoration: line-through; opacity: 0.7;' : ''}">${product.name}</h3>
        <div class="product-rating">
          ${renderStars(product.rating)}
          <span>(${product.reviews})</span>
        </div>
        <div class="product-footer">
          <span class="product-price">$${product.price.toFixed(2)}</span>
          ${cartButton}
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

function renderStars(rating) {
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 >= 0.5 ? 1 : 0;
  const emptyStars = 5 - fullStars - halfStar;
  
  let starsHtml = "";
  for (let i = 0; i < fullStars; i++) {
    starsHtml += `<svg style="width: 14px; height: 14px; fill: currentColor;" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>`;
  }
  if (halfStar) {
    starsHtml += `<svg style="width: 14px; height: 14px; fill: currentColor;" viewBox="0 0 24 24"><path d="M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4V6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z"/></svg>`;
  }
  for (let i = 0; i < emptyStars; i++) {
    starsHtml += `<svg style="width: 14px; height: 14px; fill: #d3d3d3;" viewBox="0 0 24 24"><path d="M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z"/></svg>`;
  }
  return starsHtml;
}

// Cart Management Actions
function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(item => item.product.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ product, quantity: 1 });
  }

  saveCart();
  updateCartUI();
  animateCartIcon();
  showToast(`Added ${product.name} to cart!`, "success");
}

function updateQuantity(productId, delta) {
  const itemIndex = cart.findIndex(item => item.product.id === productId);
  if (itemIndex === -1) return;

  cart[itemIndex].quantity += delta;
  
  if (cart[itemIndex].quantity <= 0) {
    cart.splice(itemIndex, 1);
  }

  saveCart();
  updateCartUI();
}

function removeFromCart(productId) {
  const itemIndex = cart.findIndex(item => item.product.id === productId);
  if (itemIndex === -1) return;

  const itemName = cart[itemIndex].product.name;
  cart.splice(itemIndex, 1);
  
  saveCart();
  updateCartUI();
  showToast(`Removed ${itemName} from cart`, "success");
}

function updateCartUI() {
  // Header Cart Count updates (always update if the header badge exists)
  const countBadge = document.getElementById("cart-badge");
  if (countBadge) {
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    countBadge.textContent = totalCount;
    countBadge.style.display = totalCount > 0 ? "flex" : "none";
  }

  const cartContainer = document.getElementById("cart-items");
  if (!cartContainer) return;

  // Clear container
  cartContainer.innerHTML = "";

  if (cart.length === 0) {
    cartContainer.innerHTML = `
      <div class="empty-cart-message">
        <svg viewBox="0 0 24 24">
          <path d="M17.21 9l-4.38-6.56c-.19-.28-.51-.42-.83-.42-.32 0-.64.14-.83.43L6.79 9H2c-.55 0-1 .45-1 1v1c0 .55.45 1 1 1h.82l1.82 8.28c.11.48.53.82 1.02.82h12.68c.49 0 .91-.34 1.02-.82L21.18 12H22c.55 0 1-.45 1-1v-1c0-.55-.45-1-1-1h-4.79zM9 9l3-4.5L15 9H9zm7.5 10h-9l-1.32-6h11.64L16.5 19zM12 17c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2z"/>
        </svg>
        <p>Your cart is empty.</p>
        <button class="btn btn-primary" onclick="closeCartDrawer()" style="padding: 8px 20px; font-size: 0.85rem;">Shop Now</button>
      </div>
    `;

    document.getElementById("cart-subtotal").textContent = "$0.00";
    document.getElementById("cart-tax").textContent = "$0.00";
    document.getElementById("cart-total").textContent = "$0.00";
    document.getElementById("checkout-btn").disabled = true;
    return;
  }

  // Populate drawer
  cart.forEach(item => {
    const itemEl = document.createElement("div");
    itemEl.className = "cart-item";
    itemEl.innerHTML = `
      <img src="${item.product.image}" alt="${item.product.name}" class="cart-item-img">
      <div class="cart-item-details">
        <h4 class="cart-item-name">${item.product.name}</h4>
        <span class="cart-item-price">$${item.product.price.toFixed(2)}</span>
        <div class="cart-item-controls">
          <div class="quantity-selector">
            <button class="qty-btn" onclick="updateQuantity(${item.product.id}, -1)">-</button>
            <span class="qty-val">${item.quantity}</span>
            <button class="qty-btn" onclick="updateQuantity(${item.product.id}, 1)">+</button>
          </div>
          <button class="remove-item-btn" onclick="removeFromCart(${item.product.id})" aria-label="Remove item">
            <svg viewBox="0 0 24 24">
              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
            </svg>
          </button>
        </div>
      </div>
    `;
    cartContainer.appendChild(itemEl);
  });

  // Calculate pricing
  const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const tax = subtotal * 0.05; // 5% mock tax
  const total = subtotal + tax;

  document.getElementById("cart-subtotal").textContent = `$${subtotal.toFixed(2)}`;
  document.getElementById("cart-tax").textContent = `$${tax.toFixed(2)}`;
  document.getElementById("cart-total").textContent = `$${total.toFixed(2)}`;
  document.getElementById("checkout-btn").disabled = false;
}

// LocalStorage Helper
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function loadCart() {
  const saved = localStorage.getItem("cart");
  if (saved) {
    try {
      cart = JSON.parse(saved);
    } catch (e) {
      cart = [];
    }
  }
}

// Animations Helpers
function animateCartIcon() {
  const cartIcon = document.getElementById("cart-btn");
  if (!cartIcon) return;
  cartIcon.style.animation = "none";
  // Force a reflow/repaint to reset animation
  void cartIcon.offsetWidth;
  cartIcon.style.animation = "bounce 0.4s ease";
}

// Toast Notifications System
function showToast(message, type = "success") {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  
  // Icon depending on type
  const checkIcon = `<svg style="fill: var(--success);" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>`;
  
  toast.innerHTML = `
    ${checkIcon}
    <span>${message}</span>
  `;

  container.appendChild(toast);

  // Trigger animations
  setTimeout(() => {
    toast.style.transform = "translateX(0)";
    toast.style.opacity = "1";
  }, 10);

  // Remove toast
  setTimeout(() => {
    toast.style.transform = "translateX(-120%)";
    toast.style.opacity = "0";
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3000);
}

// Drawer Visibility Helpers
function openCartDrawer() {
  const backdrop = document.getElementById("cart-drawer-backdrop");
  if (backdrop) backdrop.classList.add("open");
  document.body.style.overflow = "hidden"; // Lock page scroll
}

function closeCartDrawer() {
  const backdrop = document.getElementById("cart-drawer-backdrop");
  if (backdrop) backdrop.classList.remove("open");
  document.body.style.overflow = ""; // Enable page scroll
}

// Modal Visibility Helpers
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove("open");
  document.body.style.overflow = "";
}

// Quick View Modal
function openQuickView(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const modalBody = document.getElementById("quickview-body");
  if (!modalBody) return;

  modalBody.innerHTML = `
    <div class="quick-view-layout">
      <div class="qv-image-pane">
        <img src="${product.image}" alt="${product.name}">
      </div>
      <div class="qv-details-pane">
        <span class="qv-category">${product.category}</span>
        <h2 class="qv-name">${product.name}</h2>
        <div class="qv-meta">
          <span class="qv-price">$${product.price.toFixed(2)}</span>
          <div class="product-rating" style="margin-bottom:0">
            ${renderStars(product.rating)}
            <span>(${product.reviews} reviews)</span>
          </div>
        </div>
        <p class="qv-description">${product.description}</p>
        
        <div style="margin-bottom: 24px;">
          <h4 style="font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-secondary); margin-bottom: 8px;">Nutrition (Per serving)</h4>
          <div style="display: flex; gap: 12px; flex-wrap: wrap;">
            ${Object.entries(product.nutrition).map(([key, val]) => `
              <span style="background-color: var(--bg-primary); padding: 4px 10px; border-radius: 8px; font-size: 0.8rem; font-weight: 500;">
                <strong style="text-transform: capitalize; color: var(--primary); font-weight:600;">${key}:</strong> ${val}
              </span>
            `).join("")}
          </div>
        </div>

        <div class="qv-actions">
          <button class="qv-add-btn" onclick="addToCart(${product.id}); closeModal('quickview-modal');">
            <svg viewBox="0 0 24 24">
              <path d="M11 9h2V6h3V4h-3V1h-2v3H8v2h3v3zm-4 9c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zm10 0c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2zm-8.9-5h7.45c.75 0 1.41-.41 1.75-1.03l3.86-7.01L19.42 4l-3.87 7H8.53L4.27 2H1v2h2l3.6 7.59-1.35 2.44C4.52 15.37 5.48 17 7 17h12v-2H7l1.1-2z"/>
            </svg>
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  `;

  openModal("quickview-modal");
}

// Checkout Modal Actions
function openCheckoutModal() {
  if (cart.length === 0) return;
  closeCartDrawer();

  const orderSummaryContainer = document.getElementById("order-summary-items");
  if (!orderSummaryContainer) return;

  // Restore form to initial state
  const modalContent = document.querySelector("#checkout-modal .modal-content");
  modalContent.innerHTML = `
    <div class="modal-close">
      <button aria-label="Close modal">&times;</button>
    </div>
    <div class="checkout-layout">
      <h2>
        <svg style="width: 28px; height: 28px; fill: var(--primary);" viewBox="0 0 24 24">
          <path d="M18 17H6v-2h12v2zm0-4H6v-2h12v2zm0-4H6V7h12v2zm2-4H4C2.9 5 2 5.9 2 7v10c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2z"/>
        </svg>
        Secure Checkout
      </h2>
      
      <div class="checkout-grid">
        <form id="checkout-form">
          <div class="form-row">
            <div class="form-group">
              <label for="c-first-name">First Name *</label>
              <input type="text" id="c-first-name" class="form-input" required placeholder="John">
            </div>
            <div class="form-group">
              <label for="c-last-name">Last Name *</label>
              <input type="text" id="c-last-name" class="form-input" required placeholder="Doe">
            </div>
          </div>
          
          <div class="form-group">
            <label for="c-email">Email Address *</label>
            <input type="email" id="c-email" class="form-input" required placeholder="john.doe@example.com">
          </div>

          <div class="form-group">
            <label for="c-address">Shipping Address *</label>
            <input type="text" id="c-address" class="form-input" required placeholder="123 Main St, Apt 4B">
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="c-city">City *</label>
              <input type="text" id="c-city" class="form-input" required placeholder="Seattle">
            </div>
            <div class="form-group">
              <label for="c-zip">Zip Code *</label>
              <input type="text" id="c-zip" class="form-input" required placeholder="98101" pattern="[0-9]{5}">
            </div>
          </div>

          <div class="form-group" style="margin-top: 10px;">
            <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 12px;">Payment Details</h3>
          </div>

          <div class="form-group">
            <label for="c-card">Card Number *</label>
            <input type="text" id="c-card" class="form-input" required placeholder="4111 2222 3333 4444" pattern="[0-9 ]{12,19}">
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="c-exp">Expiration Date *</label>
              <input type="text" id="c-exp" class="form-input" required placeholder="MM/YY" pattern="[0-9]{2}/[0-9]{2}">
            </div>
            <div class="form-group">
              <label for="c-cvv">CVV *</label>
              <input type="text" id="c-cvv" class="form-input" required placeholder="123" pattern="[0-9]{3,4}">
            </div>
          </div>

          <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 10px; padding: 14px;">
            Place Order ($<span id="form-pay-total">0.00</span>)
          </button>
        </form>

        <div class="checkout-summary">
          <h3>Order Summary</h3>
          <div class="order-items-summary" id="order-summary-items">
            <!-- Dynamically populated -->
          </div>
          <div class="cart-summary-row">
            <span>Subtotal</span>
            <span id="checkout-subtotal">$0.00</span>
          </div>
          <div class="cart-summary-row">
            <span>Shipping</span>
            <span>FREE</span>
          </div>
          <div class="cart-summary-row">
            <span>Estimated Tax</span>
            <span id="checkout-tax">$0.00</span>
          </div>
          <div class="cart-summary-row total">
            <span>Total</span>
            <span id="checkout-total">$0.00</span>
          </div>
        </div>
      </div>
    </div>
  `;

  // Re-bind close actions
  const closeBtn = modalContent.querySelector(".modal-close button");
  closeBtn.addEventListener("click", () => closeModal("checkout-modal"));

  const checkoutForm = document.getElementById("checkout-form");
  checkoutForm.addEventListener("submit", handleCheckoutSubmit);

  const orderItemsSummary = document.getElementById("order-summary-items");
  orderItemsSummary.innerHTML = "";

  cart.forEach(item => {
    const summaryItem = document.createElement("div");
    summaryItem.className = "summary-item";
    summaryItem.innerHTML = `
      <span style="color: var(--text-secondary);">${item.product.name} x${item.quantity}</span>
      <span style="font-weight:600;">$${(item.product.price * item.quantity).toFixed(2)}</span>
    `;
    orderItemsSummary.appendChild(summaryItem);
  });

  const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const tax = subtotal * 0.05;
  const total = subtotal + tax;

  document.getElementById("checkout-subtotal").textContent = `$${subtotal.toFixed(2)}`;
  document.getElementById("checkout-tax").textContent = `$${tax.toFixed(2)}`;
  document.getElementById("checkout-total").textContent = `$${total.toFixed(2)}`;
  document.getElementById("form-pay-total").textContent = total.toFixed(2);

  openModal("checkout-modal");
}

function handleCheckoutSubmit(e) {
  e.preventDefault();

  const form = e.target;
  const btn = form.querySelector("button[type='submit']");
  const originalText = btn.innerHTML;
  
  // Disable button and show spinner
  btn.disabled = true;
  btn.innerHTML = `<svg style="width: 20px; height: 20px; animation: spin 1s linear infinite; fill: currentColor;" viewBox="0 0 24 24"><path d="M12 4V2C6.48 2 2 6.48 2 12h2c0-4.41 3.59-8 8-8zm0 16c4.41 0 8-3.59 8-8h2c0 5.52-4.48 10-10 10v-2z"/></svg> Processing...`;
  
  // Style spinner keyframe dynamically
  if (!document.getElementById("spin-keyframes")) {
    const style = document.createElement("style");
    style.id = "spin-keyframes";
    style.innerHTML = `@keyframes spin { to { transform: rotate(360deg); } }`;
    document.head.appendChild(style);
  }

  // Simulate banking system API delay
  setTimeout(() => {
    const firstName = document.getElementById("c-first-name").value;
    const lastName = document.getElementById("c-last-name").value;
    const customerName = `${firstName} ${lastName}`;
    const email = document.getElementById("c-email").value;
    const address = document.getElementById("c-address").value;
    const city = document.getElementById("c-city").value;
    const zip = document.getElementById("c-zip").value;
    const orderNo = "GG-" + Math.floor(100000 + Math.random() * 900000);
    
    // Save order data before clearing cart
    const orderItems = cart.map(item => ({
      id: item.product.id,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity
    }));
    
    const subtotal = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.05;
    const total = subtotal + tax;

    const order = {
      orderNo: orderNo,
      customerName: customerName,
      email: email,
      address: `${address}, ${city}, ${zip}`,
      items: orderItems,
      subtotal: subtotal,
      tax: tax,
      total: total,
      date: new Date().toISOString(),
      status: "Processing"
    };

    const savedOrders = JSON.parse(localStorage.getItem("orders")) || [];
    savedOrders.unshift(order);
    localStorage.setItem("orders", JSON.stringify(savedOrders));

    // Clear shopping cart
    cart = [];
    saveCart();
    updateCartUI();

    // Show success pane
    const modalContent = document.querySelector("#checkout-modal .modal-content");
    modalContent.innerHTML = `
      <div class="checkout-success-view">
        <div class="success-icon-container">
          <svg viewBox="0 0 24 24">
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
          </svg>
        </div>
        <h2>Thank you, ${customerName}!</h2>
        <p>Your order has been placed successfully. An email confirmation has been sent to you.</p>
        <div style="background-color: var(--bg-primary); border-radius: 12px; padding: 16px; margin-bottom: 30px; border: 1px solid var(--border-color); display: inline-block;">
          <span style="font-size: 0.85rem; color: var(--text-secondary); text-transform: uppercase;">Order Number</span>
          <h4 style="font-size: 1.5rem; font-weight:700; color: var(--primary); margin: 4px 0 0;">${orderNo}</h4>
        </div>
        <div>
          <button class="btn btn-primary" onclick="closeModal('checkout-modal')">Continue Shopping</button>
        </div>
      </div>
    `;

    showToast("Order placed successfully!", "success");
  }, 2000);
}

function renderFeaturedProducts() {
  const grid = document.getElementById("featured-grid");
  if (!grid) return;

  grid.innerHTML = "";
  
  // Show first 3 products as featured
  const featured = products.slice(0, 3);
  
  featured.forEach(product => {
    const card = document.createElement("div");
    card.className = "product-card";
    
    const firstTag = product.tags && product.tags[0] ? `<span class="product-tag">${product.tags[0]}</span>` : "";
    const isInStock = product.inStock !== false && product.inStock !== "false";
    const stockTag = !isInStock 
      ? `<span class="product-tag" style="background-color: #d90429;">Out of Stock</span>` 
      : firstTag;

    const cartButton = isInStock
      ? `<button class="add-to-cart-btn" onclick="addToCart(${product.id})" aria-label="Add to cart">
          <svg viewBox="0 0 24 24">
            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
          </svg>
         </button>`
      : `<button class="add-to-cart-btn" disabled aria-label="Out of stock" style="background-color: #5c6760; opacity: 0.6; cursor: not-allowed; box-shadow: none;">
          <svg viewBox="0 0 24 24">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
         </button>`;

    card.innerHTML = `
      <div class="product-image-container">
        ${stockTag}
        <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy" style="${!isInStock ? 'filter: grayscale(0.6); opacity: 0.7;' : ''}">
        <div class="quick-view-overlay">
          <button class="quick-view-btn" onclick="openQuickView(${product.id})">Quick View</button>
        </div>
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3 class="product-name" style="${!isInStock ? 'text-decoration: line-through; opacity: 0.7;' : ''}">${product.name}</h3>
        <div class="product-rating">
          ${renderStars(product.rating)}
          <span>(${product.reviews})</span>
        </div>
        <div class="product-footer">
          <span class="product-price">$${product.price.toFixed(2)}</span>
          ${cartButton}
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}
