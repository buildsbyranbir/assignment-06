
const categoryList = document.getElementById("categoryList");
const productGrid = document.getElementById("productGrid");
const cartList = document.getElementById("cartList");
const totalPriceEl = document.getElementById("totalPrice");
const modalOverlay = document.getElementById("modalOverlay");
const modalContent = document.getElementById("modalContent");
const modalCloseBtn = document.getElementById("modalCloseBtn");

let cart = {};

const BASE_URL = "https://openapi.programming-hero.com/api";
const API_ALL_CATEGORIES = `${BASE_URL}/categories`;
const API_ALL_PLANTS = `${BASE_URL}/plants`;
const API_CATEGORY = id => `${BASE_URL}/category/${id}`;

// Spinner functions
function showSpinner(container) {
  container.innerHTML = `<div class="col-span-3 flex justify-center items-center py-6">
    <div class="loader border-4 border-dashed rounded-full w-10 h-10 animate-spin"></div>
  </div>`;
}
const style = document.createElement('style');
style.innerHTML = `.loader { border-top-color: rgba(0,0,0,0.1); border-right-color: rgba(0,0,0,0.1); border-bottom-color: rgba(0,0,0,0.1); border-left-color: rgba(0,0,0,0.6); }`;
document.head.appendChild(style);

// Display categories
async function displayCategories() {
  categoryList.innerHTML = '';
  try {
    showSpinner(categoryList);
    const res = await fetch(API_ALL_CATEGORIES);
    const data = await res.json();
    const apiCats = data.data || data.categories || [];
    const categories = [{ id: "all", name: "All Trees" }, ...apiCats.map(c => ({
      id: String(c.category_id || c.id || c._id || c.category_id),
      name: c.category_name || c.category || c.name || "Unnamed"
    }))];

    categoryList.innerHTML = '';
    categories.forEach((cat, idx) => {
      const li = document.createElement("li");
      li.textContent = cat.name;
      li.dataset.catId = cat.id;
      li.className = "category px-3 py-2 rounded cursor-pointer hover:bg-green-100";
      li.addEventListener("click", () => {
        document.querySelectorAll('.category').forEach(c => c.classList.remove('bg-green-600','text-white'));
        li.classList.add('bg-green-600','text-white');
        if (cat.id === "all") loadAllTrees();
        else loadTreesByCategory(cat.id);
      });
      categoryList.appendChild(li);
    });

    // Click first category by default
    categoryList.querySelector("li")?.click();
  } catch (err) {
    console.error("Categories load error:", err);
    categoryList.innerHTML = `<li class="text-red-500">Failed to load categories.</li>`;
  }
}

// Load all trees
async function loadAllTrees() {
  showSpinner(productGrid);
  try {
    const res = await fetch(API_ALL_PLANTS);
    const data = await res.json();
    const plants = data.data || data.plants || [];
    displayProducts(plants);
  } catch (err) {
    console.error(err);
    productGrid.innerHTML = `<p class="col-span-3 text-red-500">Failed to load plants.</p>`;
  }
}

// Load trees by category
async function loadTreesByCategory(catId) {
  showSpinner(productGrid);
  try {
    const res = await fetch(API_CATEGORY(catId));
    const data = await res.json();

    // API থেকে array বানানো
    let plants = data.data || data.plants || data.trees || [];
    if (!Array.isArray(plants)) plants = plants.plants || plants.trees || [];

    if (!plants.length) {
      productGrid.innerHTML = `<p class="col-span-3 text-center text-gray-600">No plants available.</p>`;
      return;
    }

    // ৩টা card per category
    displayProducts(plants.slice(0, 3));
  } catch (err) {
    console.error("Category load error:", err);
    productGrid.innerHTML = `<p class="col-span-3 text-red-500">Failed to load plants.</p>`;
  }
}

// Display product cards
function displayProducts(plants) {
  productGrid.innerHTML = '';
  if (!plants.length) {
    productGrid.innerHTML = `<p class="text-center text-gray-600 col-span-3">No plants available.</p>`;
    return;
  }
  plants.forEach(p => {
    const id = String(p.id || p._id || p.plant_id || Math.random().toString(36).slice(2,9));
    const name = p.name || p.plant_name || "Unnamed Plant";
    const price = Number(p.price || p.price_in_usd || p.cost || 0);
    const categoryName = p.category || p.category_name || (p.categories && p.categories[0]) || 'General';
    const desc = (p.description || p.details || '').slice(0, 120);

    const card = document.createElement("div");
    card.className = "bg-white shadow rounded-lg p-4";
    card.innerHTML = `
      <div class="h-32 bg-gray-200 rounded mb-3 flex items-center justify-center overflow-hidden">
        ${p.image ? `<img src="${p.image}" alt="${name}" class="h-full object-cover"/>` : `<span class="text-gray-500">No Image</span>`}
      </div>
      <h3 class="font-bold text-green-700 cursor-pointer hover:underline">${name}</h3>
      <p class="text-xs text-gray-500 mb-2">${categoryName}</p>
      <p class="text-sm text-gray-600">${desc}...</p>
      <div class="mt-2 flex justify-between items-center">
        <span>৳${price}</span>
        <button data-id="${id}" class="add-btn bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700">Add</button>
      </div>`;

    // Modal open on name click
    card.querySelector('h3').addEventListener('click', () => showModal({ ...p, id, name, price, description: p.description || p.details }));

    productGrid.appendChild(card);

    // Add to cart listener
    card.querySelector('.add-btn').addEventListener('click', () => addToCart(id, name, price));
  });
}

// Cart functions
function addToCart(id, name, price) {
  id = String(id);
  if (!cart[id]) cart[id] = { name, price: Number(price || 0), qty: 0 };
  cart[id].qty++;
  updateCart();
}

function removeFromCart(id) {
  id = String(id);
  if (cart[id]) {
    cart[id].qty--;
    if (cart[id].qty <= 0) delete cart[id];
    updateCart();
  }
}

function updateCart() {
  cartList.innerHTML = '';
  let total = 0;
  Object.entries(cart).forEach(([id, item]) => {
    total += item.price * item.qty;
    const li = document.createElement("li");
    li.className = "flex justify-between items-center bg-green-50 p-2 rounded";
    li.innerHTML = `<span>${item.name} × ${item.qty}</span>
      <div class="flex items-center gap-3">
        <span>৳${item.price * item.qty}</span>
        <button data-id="${id}" class="remove-btn text-red-500 hover:text-red-700 font-bold text-lg ml-3">&times;</button>
      </div>`;
    cartList.appendChild(li);
    li.querySelector('.remove-btn').addEventListener('click', () => removeFromCart(id));
  });
  totalPriceEl.textContent = `৳${Number.isInteger(total) ? total : total.toFixed(2)}`;
}

// Modal functions
function showModal(product) {
  modalContent.innerHTML = `
    <h2 class="text-xl font-bold mb-4">${product.name}</h2>
    <div class="mb-4">
      ${product.image ? `<img src="${product.image}" alt="${product.name}" class="w-full h-64 object-cover rounded" />` : `<p class="text-gray-500">No image available</p>`}
    </div>
    <p class="text-gray-700">${product.description || product.details || 'No description available.'}</p>
    <p class="mt-4 font-bold text-green-700">Price: ৳${product.price || product.cost || 0}</p>
  `;
  modalOverlay.classList.remove('hidden');
}
modalCloseBtn.addEventListener('click', () => modalOverlay.classList.add('hidden'));
modalOverlay.addEventListener('click', (e) => { if(e.target === modalOverlay) modalOverlay.classList.add('hidden'); });

// Initialize
displayCategories();