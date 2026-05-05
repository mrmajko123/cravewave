// ============================================================
// CraveWave — Main Script
// ============================================================

// ── Restaurant Data ──────────────────────────────────────────
const RESTAURANTS = [
  {
    id: 1, name: "Neon Burgers", tags: ["burgers", "chicken"], category: "burgers",
    rating: 4.8, delivery: "Free", time: "20-30 min", price: "$$",
    img: "file:///C:/Users/Smorn/.gemini/antigravity/brain/b5d46553-be9d-4b43-b968-11be9fbb0031/restaurant_burger_1778007636454.png",
    description: "American • Burgers • Fast Food",
    tagline: "Glow-up your taste buds",
    logo: { emoji: "🍔", bg: "#FF4757", text: "NB" },
    lat: 51.510, lng: -0.118
  },
  {
    id: 2, name: "Vesuvio Pizzeria", tags: ["pizza"], category: "pizza",
    rating: 4.9, delivery: "$2.99", time: "30-40 min", price: "$$$",
    img: "file:///C:/Users/Smorn/.gemini/antigravity/brain/b5d46553-be9d-4b43-b968-11be9fbb0031/restaurant_pizza_1778007650001.png",
    description: "Italian • Pizza • Wood-fired",
    tagline: "Authentic Neapolitan, straight from the oven",
    logo: { emoji: "🍕", bg: "#FF8C00", text: "VP" },
    lat: 51.514, lng: -0.125
  },
  {
    id: 3, name: "Sakura Premium", tags: ["asian", "seafood"], category: "asian",
    rating: 4.7, delivery: "$4.99", time: "40-50 min", price: "$$$$",
    img: "file:///C:/Users/Smorn/.gemini/antigravity/brain/b5d46553-be9d-4b43-b968-11be9fbb0031/restaurant_sushi_1778007934910.png",
    description: "Japanese • Sushi • Premium",
    tagline: "Where every bite is an art form",
    logo: { emoji: "🌸", bg: "#FF69B4", text: "SK" },
    lat: 51.506, lng: -0.110
  },
  {
    id: 4, name: "Green Bowl", tags: ["vegan", "asian"], category: "vegan",
    rating: 4.6, delivery: "$1.99", time: "15-25 min", price: "$$",
    img: "file:///C:/Users/Smorn/.gemini/antigravity/brain/b5d46553-be9d-4b43-b968-11be9fbb0031/restaurant_vegan_1778008179207.png",
    description: "Healthy • Poke • Vegan",
    tagline: "Feel good food, delivered fast",
    logo: { emoji: "🥗", bg: "#2ed573", text: "GB" },
    lat: 51.512, lng: -0.130
  },
  {
    id: 5, name: "The Dessert Lab", tags: ["desserts", "coffee"], category: "desserts",
    rating: 4.9, delivery: "$1.49", time: "20-35 min", price: "$$",
    img: "",
    description: "Desserts • Ice Cream • Pastries",
    tagline: "Science never tasted this sweet",
    logo: { emoji: "🧁", bg: "#ff6b81", text: "DL" },
    lat: 51.508, lng: -0.122
  },
  {
    id: 6, name: "Brew & Beans", tags: ["coffee", "desserts"], category: "coffee",
    rating: 4.5, delivery: "Free", time: "10-20 min", price: "$",
    img: "",
    description: "Coffee • Café • Breakfast",
    tagline: "Your morning, perfectly crafted",
    logo: { emoji: "☕", bg: "#c0911f", text: "BB" },
    lat: 51.516, lng: -0.112
  },
  {
    id: 7, name: "Cluck & Fire", tags: ["chicken", "burgers"], category: "chicken",
    rating: 4.7, delivery: "$1.99", time: "25-35 min", price: "$$",
    img: "",
    description: "Fried Chicken • Wings • Burgers",
    tagline: "Crispy outside, juicy inside — always",
    logo: { emoji: "🍗", bg: "#ffa502", text: "CF" },
    lat: 51.504, lng: -0.128
  },
  {
    id: 8, name: "Neptune Seafood", tags: ["seafood"], category: "seafood",
    rating: 4.6, delivery: "$3.99", time: "35-45 min", price: "$$$",
    img: "",
    description: "Seafood • Lobster • Fish & Chips",
    tagline: "Fresh from the ocean, to your door",
    logo: { emoji: "🦞", bg: "#1e90ff", text: "NP" },
    lat: 51.518, lng: -0.120
  },
];

// ── Category icon map for fallback cards ──────────────────────
const CAT_ICONS = {
  burgers: { icon: "fa-burger", color: "#FF4757" },
  pizza:   { icon: "fa-pizza-slice", color: "#FF8C00" },
  asian:   { icon: "fa-bowl-rice", color: "#00D2D3" },
  vegan:   { icon: "fa-leaf", color: "#2ed573" },
  desserts:{ icon: "fa-ice-cream", color: "#ff6b81" },
  coffee:  { icon: "fa-mug-hot", color: "#c0911f" },
  chicken: { icon: "fa-drumstick-bite", color: "#ffa502" },
  seafood: { icon: "fa-fish", color: "#1e90ff" },
};

// ── State ─────────────────────────────────────────────────────
let cartItems = [];
let savedAddresses = JSON.parse(localStorage.getItem("cw_addresses") || "[]");
let currentCategory = "all";
let mapInstance = null;
let mapMarkers = [];

// ── Utility ───────────────────────────────────────────────────
function saveAddresses() {
  localStorage.setItem("cw_addresses", JSON.stringify(savedAddresses));
}

function setCurrentAddress(address) {
  localStorage.setItem("cw_current_address", address);
  const el = document.getElementById("currentAddress");
  if (el) el.textContent = address;
  
  // Fake geocoding: simulate map moving to the new address
  if (typeof mapInstance !== 'undefined' && mapInstance && address) {
    let hash = 0;
    for (let i = 0; i < address.length; i++) hash = address.charCodeAt(i) + ((hash << 5) - hash);
    const latOffset = ((hash % 100) / 10000) - 0.005;
    const lngOffset = (((hash >> 2) % 100) / 10000) - 0.005;
    mapInstance.flyTo([51.510 + latOffset, -0.120 + lngOffset], 14, { duration: 1.5 });
  }
}

function getCurrentAddress() {
  return localStorage.getItem("cw_current_address") || null;
}

// ── Render Saved Addresses in nav dropdown ────────────────────
function renderSavedAddresses() {
  const list = document.getElementById("savedAddressList");
  if (!list) return;
  list.innerHTML = "";
  if (savedAddresses.length === 0) {
    list.innerHTML = '<p style="padding:0.8rem 1.5rem; color:var(--text-secondary); font-size:0.9rem;">No saved addresses yet.</p>';
    return;
  }
  const current = getCurrentAddress();
  savedAddresses.forEach((addr, i) => {
    const div = document.createElement("div");
    div.className = "dropdown-item" + (addr === current ? " active" : "");
    div.innerHTML = `
      <i class="fa-solid fa-location-dot"></i>
      <div class="item-text"><strong>${addr}</strong></div>
      <button class="remove-addr-btn" data-index="${i}" title="Remove"><i class="fa-solid fa-xmark"></i></button>`;
    div.querySelector(".item-text").addEventListener("click", () => {
      setCurrentAddress(addr);
      renderSavedAddresses();
      document.getElementById("locationDropdown").classList.remove("show");
    });
    div.querySelector(".remove-addr-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      savedAddresses.splice(i, 1);
      saveAddresses();
      renderSavedAddresses();
    });
    list.appendChild(div);
  });
}

// ── Add address (hero or dropdown) ───────────────────────────
function addAddress(address) {
  if (!address.trim()) return;
  if (!savedAddresses.includes(address)) {
    savedAddresses.unshift(address);
    if (savedAddresses.length > 8) savedAddresses.pop();
    saveAddresses();
  }
  setCurrentAddress(address);
  renderSavedAddresses();
  renderHeroAddressDropdown();
}

// ── Hero address dropdown ─────────────────────────────────────
function renderHeroAddressDropdown() {
  const dd = document.getElementById("heroAddressDropdown");
  if (!dd) return;
  dd.innerHTML = "";
  if (savedAddresses.length === 0) { dd.style.display = "none"; return; }
  savedAddresses.forEach(addr => {
    const div = document.createElement("div");
    div.className = "hero-addr-item";
    div.innerHTML = `<i class="fa-solid fa-clock-rotate-left"></i><span>${addr}</span>`;
    div.addEventListener("click", () => {
      document.getElementById("heroAddressInput").value = addr;
      setCurrentAddress(addr);
      dd.style.display = "none";
    });
    dd.appendChild(div);
  });
  dd.style.display = savedAddresses.length > 0 ? "block" : "none";
}

// ── Render restaurant cards ───────────────────────────────────
function buildLogoHTML(r) {
  return `<div class="rest-logo-badge" style="background:${r.logo.bg}22;border:2px solid ${r.logo.bg}44;">
    <span style="font-size:1.4rem;line-height:1;">${r.logo.emoji}</span>
  </div>`;
}

function buildCardFallbackImg(r) {
  const cat = CAT_ICONS[r.category] || { icon: "fa-utensils", color: "#FF4757" };
  const logo = r.logo || { emoji: "🍽️", bg: cat.color };
  return `<div class="card-img-fallback" style="background:${logo.bg}18;">
    <span style="font-size:4rem;">${logo.emoji}</span>
    <span style="font-size:0.9rem;font-weight:700;color:${logo.bg};letter-spacing:1px;margin-top:0.3rem;">${r.name}</span>
  </div>`;
}

function buildCardHTML(r) {
  const imgHTML = r.img
    ? `<img src="${r.img}" alt="${r.name}" loading="lazy" onerror="this.parentNode.innerHTML='${buildCardFallbackImg(r).replace(/"/g,"'")}';">`
    : buildCardFallbackImg(r);
  return `
    <a href="restaurant.html" class="restaurant-card fade-in-element" data-id="${r.id}">
      <div class="card-image">
        ${imgHTML}
        <div class="delivery-time">${r.time}</div>
        <button class="favorite-btn" data-id="${r.id}"><i class="fa-regular fa-heart"></i></button>
        ${buildLogoHTML(r)}
      </div>
      <div class="card-content">
        <div class="card-header">
          <h3 class="rest-name">${r.name}</h3>
          <div class="rest-rating"><i class="fa-solid fa-star"></i> ${r.rating}</div>
        </div>
        <p class="rest-tagline">${r.tagline}</p>
        <p class="rest-tags">${r.description}</p>
        <div class="card-footer">
          <div class="delivery-fee"><i class="fa-solid fa-moped"></i> ${r.delivery}</div>
          <div class="price-tier">${r.price}</div>
        </div>
      </div>
    </a>`;
}

function renderRestaurants(category = "all", search = "") {
  const grid = document.getElementById("restaurantsGrid");
  const noResults = document.getElementById("noResults");
  const title = document.getElementById("restaurantSectionTitle");
  if (!grid) return;

  let filtered = RESTAURANTS;
  if (category !== "all") filtered = filtered.filter(r => r.tags.includes(category));
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(r => r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q));
  }

  if (title) title.textContent = category === "all" ? "Popular Near You" : `${category.charAt(0).toUpperCase() + category.slice(1)} Restaurants`;

  if (filtered.length === 0) {
    grid.innerHTML = "";
    noResults.style.display = "flex";
  } else {
    noResults.style.display = "none";
    grid.innerHTML = filtered.map(buildCardHTML).join("");
    // Trigger fade-in observer on new elements
    grid.querySelectorAll(".fade-in-element").forEach(el => fadeObserver.observe(el));
    // Re-attach favorite buttons
    grid.querySelectorAll(".favorite-btn").forEach(attachFavBtn);
  }

  // Sync map markers
  if (mapInstance) filterMapMarkers(category);
}

// ── Favorites ─────────────────────────────────────────────────
function attachFavBtn(btn) {
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const icon = btn.querySelector("i");
    const isFav = icon.classList.contains("fa-solid");
    icon.classList.toggle("fa-regular", isFav);
    icon.classList.toggle("fa-solid", !isFav);
    icon.style.color = isFav ? "" : "var(--accent-primary)";
    btn.style.transform = "scale(1.3)";
    setTimeout(() => { btn.style.transform = ""; }, 200);
  });
}

// ── Intersection Observer for fade-in ─────────────────────────
const fadeObserver = new IntersectionObserver((entries, obs) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add("visible"); obs.unobserve(entry.target); }
  });
}, { threshold: 0.1 });

// ── Leaflet Map ───────────────────────────────────────────────
function initMap() {
  const mapEl = document.getElementById("heroMap");
  if (!mapEl || mapInstance) return;

  let startLat = 51.510, startLng = -0.120;
  const currentAddr = getCurrentAddress();
  if (currentAddr) {
    let hash = 0;
    for (let i = 0; i < currentAddr.length; i++) hash = currentAddr.charCodeAt(i) + ((hash << 5) - hash);
    startLat += ((hash % 100) / 10000) - 0.005;
    startLng += (((hash >> 2) % 100) / 10000) - 0.005;
  }

  mapInstance = L.map("heroMap", { zoomControl: false, scrollWheelZoom: true })
    .setView([startLat, startLng], currentAddr ? 14 : 13);

  L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
    attribution: '&copy; <a href="https://carto.com/">CARTO</a>',
    maxZoom: 18,
  }).addTo(mapInstance);

  L.control.zoom({ position: "topright" }).addTo(mapInstance);

  // Custom marker icon
  function makeIcon(color) {
    return L.divIcon({
      className: "",
      html: `<div class="map-pin" style="background:${color};">
               <i class="fa-solid fa-utensils"></i>
             </div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 36],
      popupAnchor: [0, -38],
    });
  }

  RESTAURANTS.forEach(r => {
    const cat = CAT_ICONS[r.category] || { color: "#FF4757" };
    const marker = L.marker([r.lat, r.lng], { icon: makeIcon(cat.color) })
      .addTo(mapInstance)
      .bindPopup(`
        <div class="map-popup">
          <strong>${r.name}</strong>
          <span>⭐ ${r.rating} &nbsp;•&nbsp; ${r.time}</span>
          <a href="restaurant.html">Order Now →</a>
        </div>`, { className: "cw-popup" });
    marker._cwCategory = r.tags;
    mapMarkers.push(marker);
  });
}

function filterMapMarkers(category) {
  mapMarkers.forEach(m => {
    if (category === "all" || m._cwCategory.includes(category)) {
      if (!mapInstance.hasLayer(m)) m.addTo(mapInstance);
    } else {
      mapInstance.removeLayer(m);
    }
  });
}

// ── Cart ──────────────────────────────────────────────────────
function openCart() {
  document.getElementById("cartSidebar").classList.add("open");
  document.getElementById("cartOverlay").classList.add("show");
  document.body.style.overflow = "hidden";
}
function closeCart() {
  document.getElementById("cartSidebar").classList.remove("open");
  document.getElementById("cartOverlay").classList.remove("show");
  document.body.style.overflow = "";
}
function updateCartBadge() {
  const badge = document.getElementById("cartBadge");
  if (badge) badge.textContent = cartItems.reduce((s, i) => s + i.qty, 0);
}

// ── Navbar scroll ─────────────────────────────────────────────
function initNavbar() {
  const navbar = document.getElementById("navbar");
  if (!navbar) return;
  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 50);
  });
}

// ── Location Dropdown ─────────────────────────────────────────
function initLocationDropdown() {
  const btn = document.getElementById("locationDropdownBtn");
  const dd = document.getElementById("locationDropdown");
  const input = document.getElementById("dropdownAddressInput");
  const submit = document.getElementById("dropdownAddressSubmit");
  if (!btn || !dd) return;

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    dd.classList.toggle("show");
    if (dd.classList.contains("show")) renderSavedAddresses();
  });
  document.addEventListener("click", (e) => {
    if (!btn.contains(e.target) && !dd.contains(e.target)) dd.classList.remove("show");
  });

  function submitAddr() {
    const val = input.value.trim();
    if (!val) return;
    addAddress(val);
    input.value = "";
    dd.classList.remove("show");
  }
  if (submit) submit.addEventListener("click", submitAddr);
  if (input) input.addEventListener("keydown", e => { if (e.key === "Enter") submitAddr(); });
}

// ── Hero address input ────────────────────────────────────────
function initHeroAddress() {
  const input = document.getElementById("heroAddressInput");
  const btn = document.getElementById("heroFindFoodBtn");
  const dd = document.getElementById("heroAddressDropdown");
  if (!input) return;

  // Restore saved address
  const saved = getCurrentAddress();
  if (saved) {
    input.value = saved;
    const el = document.getElementById("currentAddress");
    if (el) el.textContent = saved;
  }

  input.addEventListener("focus", () => { renderHeroAddressDropdown(); });
  input.addEventListener("input", () => { renderHeroAddressDropdown(); });
  document.addEventListener("click", (e) => {
    if (!input.contains(e.target) && !dd.contains(e.target)) dd.style.display = "none";
  });

  // Shared submit function
  function submitHeroAddress() {
    const val = input.value.trim();
    if (!val) {
      input.focus();
      input.classList.add("shake");
      setTimeout(() => input.classList.remove("shake"), 600);
      return;
    }
    addAddress(val);
    dd.style.display = "none";
    document.querySelector(".restaurants-section")?.scrollIntoView({ behavior: "smooth" });
  }

  // Click button or press Enter
  if (btn) btn.addEventListener("click", submitHeroAddress);
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") submitHeroAddress(); });
}

// ── Category filtering ────────────────────────────────────────
function initCategories() {
  const slider = document.getElementById("categoriesSlider");
  const cards = document.querySelectorAll(".category-card");
  const leftBtn = document.getElementById("catScrollLeft");
  const rightBtn = document.getElementById("catScrollRight");

  cards.forEach(card => {
    card.addEventListener("click", () => {
      cards.forEach(c => c.classList.remove("active"));
      card.classList.add("active");
      currentCategory = card.dataset.category;
      renderRestaurants(currentCategory, document.getElementById("navSearchInput")?.value || "");
    });
  });

  if (leftBtn && slider) leftBtn.addEventListener("click", () => slider.scrollBy({ left: -200, behavior: "smooth" }));
  if (rightBtn && slider) rightBtn.addEventListener("click", () => slider.scrollBy({ left: 200, behavior: "smooth" }));
}

// ── Nav search ────────────────────────────────────────────────
function initSearch() {
  const input = document.getElementById("navSearchInput");
  if (!input) return;
  let debounce;
  input.addEventListener("input", () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      renderRestaurants(currentCategory, input.value);
    }, 250);
  });
}

// ── View All ──────────────────────────────────────────────────
function initViewAll() {
  const btn = document.getElementById("viewAllBtn");
  if (!btn) return;
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    // Reset to all category and clear search
    currentCategory = "all";
    document.querySelectorAll(".category-card").forEach(c => c.classList.toggle("active", c.dataset.category === "all"));
    const searchInput = document.getElementById("navSearchInput");
    if (searchInput) searchInput.value = "";
    renderRestaurants("all", "");
  });
}

// ── Cart sidebar ──────────────────────────────────────────────
function initCart() {
  document.getElementById("openCartBtn")?.addEventListener("click", openCart);
  document.getElementById("closeCart")?.addEventListener("click", closeCart);
  document.getElementById("cartOverlay")?.addEventListener("click", closeCart);
  updateCartBadge();
}

// ── Hero parallax ─────────────────────────────────────────────
function initParallax() {
  const hero = document.querySelector(".hero");
  if (!hero) return;
}

// ── INIT ──────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initLocationDropdown();
  initHeroAddress();
  initCategories();
  initSearch();
  initViewAll();
  initCart();
  renderSavedAddresses();
  renderRestaurants("all");
  initMap();
});
