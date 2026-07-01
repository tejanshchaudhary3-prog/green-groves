// admin.js - GreenGroves Dashboard Control Logic

// Default fallback product catalogue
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

// Admin State
let products = [];
let orders = [];
let currentTheme = localStorage.getItem("theme") || "light";

// Document Initializer
document.addEventListener("DOMContentLoaded", () => {
  // Theme Early Binding
  document.documentElement.setAttribute("data-theme", currentTheme);
  updateThemeIcon();

  // Check login authentication
  checkAuthentication();

  // Load Data
  loadDatabase();

  // Draw UI Pages
  refreshAllViews();

  // Setup Interaction Listeners
  setupAdminListeners();
});

// Check authentication status
function checkAuthentication() {
  const overlay = document.getElementById("admin-login-overlay");
  if (!overlay) return;

  const isAuth = sessionStorage.getItem("admin_authenticated") === "true";
  if (isAuth) {
    overlay.style.display = "none";
  } else {
    overlay.style.display = "flex";
  }
}

// Load Database states from localStorage
function loadDatabase() {
  // Load products
  const savedProducts = localStorage.getItem("products");
  if (savedProducts) {
    try {
      products = JSON.parse(savedProducts);
    } catch (e) {
      products = [...defaultProducts];
    }
  } else {
    products = [...defaultProducts];
    localStorage.setItem("products", JSON.stringify(products));
  }

  // Load orders
  const savedOrders = localStorage.getItem("orders");
  if (savedOrders) {
    try {
      orders = JSON.parse(savedOrders);
    } catch (e) {
      orders = [];
    }
  } else {
    orders = [];
  }
}

// Save products to database
function saveProducts() {
  localStorage.setItem("products", JSON.stringify(products));
}

// Save orders to database
function saveOrders() {
  localStorage.setItem("orders", JSON.stringify(orders));
}

// Refresh all sections dynamically
function refreshAllViews() {
  updateDashboardStats();
  renderDashboardCharts();
  renderRecentOrders();
  renderInventoryList();
  renderFullOrdersList();
}

// Setup Event Listeners
function setupAdminListeners() {
  // Admin Login Submission
  const loginForm = document.getElementById("admin-login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const user = document.getElementById("l-username").value.trim();
      const pass = document.getElementById("l-password").value;
      const errorMsg = document.getElementById("login-error-msg");

      if (user === "admin" && pass === "greengroves2026") {
        sessionStorage.setItem("admin_authenticated", "true");
        const overlay = document.getElementById("admin-login-overlay");
        overlay.style.opacity = "0";
        setTimeout(() => {
          overlay.style.display = "none";
        }, 300);
        showToast("Welcome back, Administrator!", "success");
      } else {
        errorMsg.style.display = "block";
        document.getElementById("l-password").value = "";
      }
    });
  }

  // Theme Toggle click
  const themeToggle = document.getElementById("theme-toggle");
  themeToggle.addEventListener("click", () => {
    currentTheme = currentTheme === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", currentTheme);
    localStorage.setItem("theme", currentTheme);
    updateThemeIcon();
  });

  // Tab switching sidebar logic
  const tabItems = document.querySelectorAll(".admin-nav-item");
  const sections = document.querySelectorAll(".admin-section");
  const titleText = document.getElementById("admin-title-text");

  tabItems.forEach(tab => {
    tab.addEventListener("click", () => {
      // Set active tab class
      tabItems.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");

      // Hide all panels, show target
      const targetTab = tab.dataset.tab;
      sections.forEach(sec => {
        sec.style.display = sec.id === `tab-${targetTab}` ? "block" : "none";
      });

      // Change Header Titles depending on panel
      if (targetTab === "dashboard") {
        titleText.innerHTML = `Store Overview <span>Monitor sales, inventory and store logistics</span>`;
      } else if (targetTab === "products") {
        titleText.innerHTML = `Product Inventory Manager <span>Add, edit or update products visible to storefront</span>`;
      } else if (targetTab === "orders") {
        titleText.innerHTML = `Customer Orders Logistics <span>Process pending order transactions and shipping</span>`;
      }
    });
  });

  // Clear Orders button logic
  const clearOrdersBtn = document.getElementById("clear-orders-btn");
  clearOrdersBtn.addEventListener("click", () => {
    if (confirm("Are you sure you want to delete all customer order history logs? This action is irreversible.")) {
      orders = [];
      saveOrders();
      refreshAllViews();
      showToast("Order logs successfully deleted", "success");
    }
  });

  // Modal open forms
  const addProdBtn = document.getElementById("add-product-btn");
  addProdBtn.addEventListener("click", () => openModal("add-product-modal"));

  // Forms submissions
  document.getElementById("add-product-form").addEventListener("submit", handleAddProductSubmit);
  document.getElementById("edit-product-form").addEventListener("submit", handleEditProductSubmit);

  // Bind close buttons for modals
  const modals = document.querySelectorAll(".modal-backdrop");
  modals.forEach(modal => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        closeModal(modal.id);
      }
    });
  });

  const modalCloses = document.querySelectorAll(".modal-close button");
  modalCloses.forEach(btn => {
    btn.addEventListener("click", (e) => {
      const modal = e.target.closest(".modal-backdrop");
      if (modal) closeModal(modal.id);
    });
  });
}

// Theme Icon updating
function updateThemeIcon() {
  const icon = document.getElementById("theme-icon");
  if (!icon) return;
  if (currentTheme === "dark") {
    icon.innerHTML = `<path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58c-.39-.39-1.03-.39-1.41 0s-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37c-.39-.39-1.03-.39-1.41 0s-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41l-1.06-1.06zm1.06-12.37c-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06c.39-.38.39-1.03 0-1.41zm-12.37 12.37c-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06c.38-.38.38-1.03 0-1.41z"/>`;
  } else {
    icon.innerHTML = `<path d="M12.3 22h-.1c-5.4 0-10-4.6-10-10 0-4.3 2.9-8.1 7.1-9.3.5-.1 1 .2 1.1.7.1.5-.2 1-.7 1.1-3.2.9-5.5 3.8-5.5 7.1 0 4.1 3.4 7.5 7.5 7.5 3.3 0 6.2-2.2 7.1-5.3.1-.5.7-.8 1.2-.6.5.1.8.7.6 1.2-.9 4-4.5 6.6-8.3 6.6zm2.5-12.3c.1-.1.2-.1.3-.2.8-.7 1.6-1.4 2.2-2.2.3-.4.7-.7 1.1-.9.6-.3 1.3-.3 1.9.1.5.3.8.9.8 1.5 0 .5-.2 1-.5 1.4-.6.8-1.4 1.5-2.2 2.2-.1.1-.2.2-.3.3-.4.3-.7.7-.9 1.1-.3.6-.3 1.3.1 1.9.3.5.9.8 1.5.8.5 0 1-.2 1.4-.5.8-.6 1.5-1.4 2.2-2.2.1-.1.1-.2.2-.3.2-.2.5-.3.8-.3 1 0 1.8.8 1.8 1.8 0 .5-.2 1-.5 1.4-.7.8-1.4 1.6-2.2 2.2-.1.1-.2.2-.3.3-.4.3-.7.7-.9 1.1-.3.6-.3 1.3.1 1.9.3.5.9.8 1.5.8.5 0 1-.2 1.4-.5.8-.6 1.5-1.4 2.2-2.2h.1c.4-.3.8-.4 1.3-.4s1 .2 1.4.5c.8.6 1.5 1.4 2.2 2.2v.1c.3.4.4.8.4 1.3s-.2 1-.5 1.4c-.6.8-1.4 1.5-2.2 2.2v.1c-.2.2-.3.5-.3.8 0 1 .8 1.8 1.8 1.8.5 0 1-.2 1.4-.5.8-.7 1.6-1.4 2.2-2.2.1-.1.2-.2.3-.3.3-.4.7-.7 1.1-.9.6-.3 1.3-.3 1.9.1.5.3.8.9.8 1.5 0 .5-.2 1-.5 1.4-.6.8-1.4 1.5-2.2 2.2-.1.1-.2.2-.3.3-.4.3-.7.7-.9 1.1-.3.6-.3 1.3.1 1.9.3.5.9.8 1.5.8z"/>`;
  }
}

// Compute Statistics Card calculations
function updateDashboardStats() {
  // Sum revenues (ignore cancelled orders)
  const validOrders = orders.filter(o => o.status !== "Cancelled");
  const totalRev = validOrders.reduce((sum, o) => sum + o.total, 0);
  document.getElementById("stat-revenue").textContent = `$${totalRev.toFixed(2)}`;

  // Total orders count
  document.getElementById("stat-orders").textContent = orders.length;

  // Products out of stock count
  const outOfStock = products.filter(p => p.inStock === false || p.inStock === "false");
  document.getElementById("stat-low-stock").textContent = outOfStock.length;

  // Products counts
  document.getElementById("stat-products-count").textContent = products.length;
}

// Render dynamic elements/charts
function renderDashboardCharts() {
  // Category share calculation
  const breakdownContainer = document.getElementById("category-breakdown-list");
  if (!breakdownContainer) return;

  breakdownContainer.innerHTML = "";
  
  const categories = ["fruits", "vegetables", "dairy", "bakery"];
  const totals = {};
  categories.forEach(c => totals[c] = 0);

  products.forEach(p => {
    if (totals[p.category] !== undefined) {
      totals[p.category] += 1;
    }
  });

  const grandTotal = products.length || 1;

  categories.forEach(c => {
    const count = totals[c];
    const percentage = Math.round((count / grandTotal) * 100);
    const useAccent = c === "vegetables" || c === "bakery" ? "accent" : "";

    const itemHtml = `
      <div>
        <div class="progress-item-label">
          <span style="text-transform: capitalize;">${c}</span>
          <span>${count} items (${percentage}%)</span>
        </div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill ${useAccent}" style="width: ${percentage}%;"></div>
        </div>
      </div>
    `;
    breakdownContainer.innerHTML += itemHtml;
  });

  // Render mock sales line charts
  const barsContainer = document.getElementById("chart-bars-container");
  if (!barsContainer) return;

  barsContainer.innerHTML = "";
  // Past 7 days sales counting
  const dailyRev = [0, 0, 0, 0, 0, 0, 0];
  const daysName = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // Map orders to days
  orders.forEach(o => {
    if (o.status !== "Cancelled") {
      const orderDate = new Date(o.date);
      const day = (orderDate.getDay() + 6) % 7; // Mon is 0, Sun is 6
      dailyRev[day] += o.total;
    }
  });

  // Max value calculation for graphing
  const maxVal = Math.max(...dailyRev, 50); // Minimum height scale factor

  dailyRev.forEach((rev, idx) => {
    const heightPercent = Math.min(Math.round((rev / maxVal) * 100), 100);
    // Render bar with percentage height
    const barHtml = `
      <div class="chart-bar" style="height: ${Math.max(heightPercent, 8)}%;" data-value="$${rev.toFixed(0)}"></div>
    `;
    barsContainer.innerHTML += barHtml;
  });
}

// Render Recent 5 Orders list
function renderRecentOrders() {
  const tbody = document.getElementById("recent-orders-table-body");
  if (!tbody) return;

  tbody.innerHTML = "";

  const recent = orders.slice(0, 5);

  if (recent.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; color: var(--text-secondary); padding: 40px 0;">No customer transactions logged yet.</td>
      </tr>
    `;
    return;
  }

  recent.forEach(order => {
    const tr = document.createElement("tr");
    
    // Shorten list of items
    const itemsShort = order.items.map(i => `${i.name} x${i.quantity}`).join(", ");
    const finalItems = itemsShort.length > 35 ? itemsShort.substring(0, 32) + "..." : itemsShort;

    tr.innerHTML = `
      <td style="font-weight: 700; color: var(--primary);">${order.orderNo}</td>
      <td>${order.customerName}</td>
      <td title="${itemsShort}">${finalItems}</td>
      <td style="font-weight: 700;">$${order.total.toFixed(2)}</td>
      <td><span class="status-badge ${order.status.toLowerCase()}">${order.status}</span></td>
      <td>
        <button class="btn btn-secondary" onclick="openOrderTab('${order.orderNo}')" style="padding: 4px 10px; font-size: 0.75rem;">Manage</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// Render inventory items manager
function renderInventoryList() {
  const tbody = document.getElementById("inventory-table-body");
  if (!tbody) return;

  tbody.innerHTML = "";

  products.forEach(product => {
    const tr = document.createElement("tr");
    const isChecked = product.inStock !== false && product.inStock !== "false" ? "checked" : "";

    tr.innerHTML = `
      <td><img src="${product.image}" alt="${product.name}" style="width: 40px; height:40px; border-radius:8px; object-fit:cover; padding:2px; background-color:var(--bg-primary);"></td>
      <td style="font-weight: 700; color: var(--text-primary);">${product.name}</td>
      <td style="text-transform: capitalize;">${product.category}</td>
      <td style="font-weight: 700;">$${product.price.toFixed(2)}</td>
      <td>
        <span style="color:#ffb703; display:inline-flex; align-items:center; gap:2px; font-size:0.85rem; font-weight:600;">
          <svg style="width:12px; height:12px; fill:currentColor;" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
          ${product.rating.toFixed(1)}
        </span>
      </td>
      <td>
        <label class="switch">
          <input type="checkbox" ${isChecked} onchange="toggleProductStock(${product.id}, this.checked)">
          <span class="slider"></span>
        </label>
      </td>
      <td>
        <div class="admin-btn-group">
          <button class="admin-action-btn edit" onclick="openEditModal(${product.id})">
            <svg style="width:12px; height:12px; fill:currentColor;" viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
            Edit
          </button>
          <button class="admin-action-btn delete" onclick="deleteProduct(${product.id})">
            <svg style="width:12px; height:12px; fill:currentColor;" viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
            Delete
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// Render Order Listing Records
function renderFullOrdersList() {
  const tbody = document.getElementById("full-orders-table-body");
  if (!tbody) return;

  tbody.innerHTML = "";

  if (orders.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; color: var(--text-secondary); padding: 40px 0;">No customer transactions logged yet.</td>
      </tr>
    `;
    return;
  }

  orders.forEach(order => {
    const tr = document.createElement("tr");
    tr.id = `order-row-${order.orderNo}`;
    const dateStr = new Date(order.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });

    const itemsSummary = order.items.map(i => `${i.name} (${i.quantity})`).join(", ");

    tr.innerHTML = `
      <td>${dateStr}</td>
      <td style="font-weight: 700; color: var(--primary);">${order.orderNo}</td>
      <td style="font-weight: 600;">${order.customerName}</td>
      <td style="font-size:0.8rem; max-width:180px; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;" title="${order.address}">${order.address}</td>
      <td style="font-weight: 700;">$${order.total.toFixed(2)}</td>
      <td>
        <span class="status-badge ${order.status.toLowerCase()}">${order.status}</span>
      </td>
      <td>
        <div style="display:flex; gap:6px;">
          <button class="btn btn-primary" onclick="updateOrderStatus('${order.orderNo}', 'Completed')" style="padding: 4px 8px; font-size: 0.75rem; background-color: var(--success);" ${order.status === "Completed" ? "disabled style='opacity:0.5;'" : ""}>
            Complete
          </button>
          <button class="btn btn-secondary" onclick="updateOrderStatus('${order.orderNo}', 'Cancelled')" style="padding: 4px 8px; font-size: 0.75rem; border-color: #d90429; color: #d90429;" ${order.status === "Cancelled" ? "disabled style='opacity:0.5;'" : ""}>
            Cancel
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// Redirect quick navigation action from Dashboard
function openOrderTab(orderNo) {
  // Click order tab
  document.querySelector("[data-tab=orders]").click();
  
  // Highlight targeted order
  const el = document.getElementById(`order-row-${orderNo}`);
  if (el) {
    el.style.backgroundColor = "rgba(82, 183, 136, 0.15)";
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => {
      el.style.backgroundColor = "";
    }, 2000);
  }
}

// Toggle Stock availability states
function toggleProductStock(productId, isChecked) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  product.inStock = isChecked;
  saveProducts();
  updateDashboardStats();
  renderDashboardCharts();
  showToast(`Updated stock status for ${product.name}`, "success");
}

// Delete inventory product
function deleteProduct(productId) {
  const index = products.findIndex(p => p.id === productId);
  if (index === -1) return;

  const name = products[index].name;
  if (confirm(`Are you sure you want to delete ${name} from your store catalogue?`)) {
    products.splice(index, 1);
    saveProducts();
    refreshAllViews();
    showToast(`Deleted ${name} from store catalogue`, "success");
  }
}

// Modal management utilities
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add("open");
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove("open");
}

// Create new product form handler
function handleAddProductSubmit(e) {
  e.preventDefault();

  const name = document.getElementById("p-name").value;
  const category = document.getElementById("p-category").value;
  const price = parseFloat(document.getElementById("p-price").value);
  const tagStr = document.getElementById("p-tag").value;
  const image = document.getElementById("p-image").value;
  const description = document.getElementById("p-description").value;

  const cal = document.getElementById("p-calories").value || "N/A";
  const carb = document.getElementById("p-carbs").value || "N/A";
  const fib = document.getElementById("p-fiber").value || "N/A";
  const prot = document.getElementById("p-protein").value || "N/A";

  const nextId = products.reduce((max, p) => p.id > max ? p.id : max, 0) + 1;

  const newProduct = {
    id: nextId,
    name: name,
    category: category,
    price: price,
    rating: 5.0, // New products start with a clean 5-star rating
    reviews: 0,
    image: image,
    description: description,
    tags: tagStr ? tagStr.split(",").map(t => t.trim()) : ["Fresh"],
    nutrition: { calories: cal, carbs: carb, fiber: fib, protein: prot },
    inStock: true
  };

  products.push(newProduct);
  saveProducts();
  refreshAllViews();
  closeModal("add-product-modal");
  e.target.reset();
  showToast(`Added ${name} to store!`, "success");
}

// Edit product open modal
function openEditModal(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  document.getElementById("edit-p-id").value = product.id;
  document.getElementById("edit-p-name").value = product.name;
  document.getElementById("edit-p-category").value = product.category;
  document.getElementById("edit-p-price").value = product.price;
  document.getElementById("edit-p-tag").value = product.tags ? product.tags.join(", ") : "";
  document.getElementById("edit-p-image").value = product.image;
  document.getElementById("edit-p-description").value = product.description;

  document.getElementById("edit-p-calories").value = product.nutrition.calories || "";
  document.getElementById("edit-p-carbs").value = product.nutrition.carbs || "";
  document.getElementById("edit-p-fiber").value = product.nutrition.fiber || "";
  document.getElementById("edit-p-protein").value = product.nutrition.protein || "";

  openModal("edit-product-modal");
}

// Edit product form save handler
function handleEditProductSubmit(e) {
  e.preventDefault();

  const id = parseInt(document.getElementById("edit-p-id").value);
  const product = products.find(p => p.id === id);
  if (!product) return;

  product.name = document.getElementById("edit-p-name").value;
  product.category = document.getElementById("edit-p-category").value;
  product.price = parseFloat(document.getElementById("edit-p-price").value);
  
  const tagStr = document.getElementById("edit-p-tag").value;
  product.tags = tagStr ? tagStr.split(",").map(t => t.trim()) : ["Fresh"];
  
  product.image = document.getElementById("edit-p-image").value;
  product.description = document.getElementById("edit-p-description").value;

  product.nutrition = {
    calories: document.getElementById("edit-p-calories").value || "N/A",
    carbs: document.getElementById("edit-p-carbs").value || "N/A",
    fiber: document.getElementById("edit-p-fiber").value || "N/A",
    protein: document.getElementById("edit-p-protein").value || "N/A"
  };

  saveProducts();
  refreshAllViews();
  closeModal("edit-product-modal");
  showToast(`Updated product details for ${product.name}`, "success");
}

// Update order logs status
function updateOrderStatus(orderNo, newStatus) {
  const order = orders.find(o => o.orderNo === orderNo);
  if (!order) return;

  order.status = newStatus;
  saveOrders();
  refreshAllViews();
  showToast(`Order ${orderNo} status changed to ${newStatus}`, "success");
}

// Floating notification helper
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
  
  const checkIcon = `<svg style="fill: var(--success); width: 20px; height: 20px;" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>`;
  
  toast.innerHTML = `
    ${checkIcon}
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.transform = "translateX(0)";
    toast.style.opacity = "1";
  }, 10);

  setTimeout(() => {
    toast.style.transform = "translateX(-120%)";
    toast.style.opacity = "0";
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3000);
}
