/**
 * SwiftCart - Main Script
 */

// State Management
let products = [];
let categories = [];
let cart = JSON.parse(localStorage.getItem('swiftcart_cart')) || [];
let currentCategory = 'all';

// Elements
const productGrid = document.getElementById('product-grid');
const trendingGrid = document.getElementById('trending-products');
const categoryBtnsContainer = document.getElementById('category-btns');
const cartCount = document.getElementById('cart-count');
const cartTotal = document.getElementById('cart-total');
const cartItemsContainer = document.getElementById('cart-items');
const cartSidebar = document.getElementById('cart-sidebar');
const productModal = document.getElementById('product-modal');
const modalContent = document.getElementById('modal-content');

// Initial Load
document.addEventListener('DOMContentLoaded', () => {
    // Robust detection: Check for specific elements instead of pathname
    const isProductsPage = !!document.getElementById('product-grid');
    const isHomePage = !!document.getElementById('hero');
    
    fetchData(isProductsPage, isHomePage);
    updateCartUI();
    setupEventListeners();
});

// --- Data Fetching ---

async function fetchData(isProductsPage, isHomePage) {
    try {
        // Fetch Categories if on products page
        if (isProductsPage && categoryBtnsContainer) {
            const catRes = await fetch('https://fakestoreapi.com/products/categories');
            categories = await catRes.json();
            renderCategories();
        }

        // Fetch Products
        const prodRes = await fetch('https://fakestoreapi.com/products');
        products = await prodRes.json();
        
        if (isProductsPage && productGrid) {
            renderProducts(products);
        }
        
        if (isHomePage && trendingGrid) {
            renderTrending(products.slice(0, 3));
        }
    } catch (error) {
        console.error('Error fetching data:', error);
        if (productGrid) {
            productGrid.innerHTML = `
                <div class="col-span-full py-20 text-center">
                    <i class="fa-solid fa-circle-exclamation text-4xl text-red-500 mb-4"></i>
                    <p class="text-gray-600">Failed to load products. Please try again later.</p>
                </div>
            `;
        }
    }
}

// --- Rendering Functions ---

function renderCategories() {
    const buttons = categories.map(cat => `
        <button class="category-btn px-6 py-2 rounded-full border border-gray-200 bg-white hover:border-primary hover:text-primary transition whitespace-nowrap capitalize" 
                data-category="${cat}">
            ${cat}
        </button>
    `).join('');
    
    categoryBtnsContainer.innerHTML += buttons;
    
    // Add event listeners to new buttons
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            currentCategory = e.target.getAttribute('data-category');
            
            // UI Toggle
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Filter Data
            if (currentCategory === 'all') {
                renderProducts(products);
            } else {
                const filtered = products.filter(p => p.category === currentCategory);
                renderProducts(filtered);
            }
        });
    });
}

function renderProducts(data) {
    productGrid.innerHTML = '';
    
    if (data.length === 0) {
        productGrid.innerHTML = '<div class="col-span-full text-center py-20 text-gray-500">No products found in this category.</div>';
        return;
    }

    data.forEach(product => {
        const card = createProductCard(product);
        productGrid.appendChild(card);
    });
}

function renderTrending(data) {
    trendingGrid.innerHTML = '';
    data.forEach(product => {
        const card = createProductCard(product, true); // true for horizontal/trending style if desired
        trendingGrid.appendChild(card);
    });
}

function createProductCard(product, isTrending = false) {
    const div = document.createElement('div');
    div.className = `group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-2xl hover:-translate-y-1 transition transform duration-300`;
    
    // Truncate title
    const truncatedTitle = product.title.length > 30 ? product.title.substring(0, 30) + '...' : product.title;
    
    // Rating stars
    const fullStars = Math.round(product.rating.rate);
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        stars += `<i class="fa-solid fa-star ${i <= fullStars ? 'text-amber-400' : 'text-gray-200'} text-xs"></i>`;
    }

    div.innerHTML = `
        <div class="relative aspect-square overflow-hidden bg-white p-6">
            <img src="${product.image}" alt="${product.title}" class="w-full h-full object-contain group-hover:scale-110 transition duration-500">
            <div class="absolute top-4 left-4">
                <span class="bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded">
                    ${product.category}
                </span>
            </div>
        </div>
        <div class="p-6">
            <div class="flex items-center gap-1 mb-2">
                ${stars}
                <span class="text-[11px] text-gray-400 ml-1">(${product.rating.count})</span>
            </div>
            <h3 class="font-bold text-gray-800 mb-2 h-12 overflow-hidden" title="${product.title}">${truncatedTitle}</h3>
            <div class="flex items-center justify-between mt-4">
                <span class="text-2xl font-bold text-dark">$${product.price.toFixed(2)}</span>
                <div class="flex gap-2">
                    <button class="details-btn p-2 bg-gray-100 hover:bg-dark hover:text-white rounded-lg transition" data-id="${product.id}">
                        <i class="fa-solid fa-eye"></i>
                    </button>
                    <button class="add-cart-btn p-2 bg-primary hover:bg-indigo-700 text-white rounded-lg transition" data-id="${product.id}">
                        <i class="fa-solid fa-cart-plus"></i>
                    </button>
                </div>
            </div>
        </div>
    `;

    // Event Listeners
    div.querySelector('.details-btn').addEventListener('click', () => openModal(product.id));
    div.querySelector('.add-cart-btn').addEventListener('click', () => addToCart(product.id));

    return div;
}

// --- Cart Functionalities ---

function addToCart(id) {
    const product = products.find(p => p.id === id);
    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    updateCartUI();
    
    // Simple feedback (Optional: toast notification)
    console.log(`Added ${product.title} to cart`);
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartUI();
}

function updateQuantity(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
        removeFromCart(id);
    } else {
        saveCart();
        updateCartUI();
    }
}

function saveCart() {
    localStorage.setItem('swiftcart_cart', JSON.stringify(cart));
}

function updateCartUI() {
    // Update Count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.innerText = totalItems;

    // Render Sidebar Items
    cartItemsContainer.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="flex flex-col items-center justify-center py-20 text-gray-400">
                <i class="fa-solid fa-cart-shopping text-4xl mb-4"></i>
                <p>Your cart is empty</p>
            </div>
        `;
    } else {
        cart.forEach(item => {
            total += item.price * item.quantity;
            const itemEl = document.createElement('div');
            itemEl.className = 'flex items-center gap-4 py-4 border-b border-gray-50';
            itemEl.innerHTML = `
                <img src="${item.image}" alt="${item.title}" class="w-16 h-16 object-contain">
                <div class="flex-1">
                    <h4 class="text-sm font-semibold text-dark truncate w-40">${item.title}</h4>
                    <p class="text-xs text-gray-500 mb-2 bg-gray-100 inline-block px-1 rounded">$${item.price.toFixed(2)}</p>
                    <div class="flex items-center gap-2">
                        <button onclick="updateQuantity(${item.id}, -1)" class="w-6 h-6 flex items-center justify-center rounded border border-gray-200 hover:bg-gray-100">-</button>
                        <span class="text-sm font-medium">${item.quantity}</span>
                        <button onclick="updateQuantity(${item.id}, 1)" class="w-6 h-6 flex items-center justify-center rounded border border-gray-200 hover:bg-gray-100">+</button>
                    </div>
                </div>
                <button onclick="removeFromCart(${item.id})" class="text-gray-300 hover:text-red-500 transition">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            `;
            cartItemsContainer.appendChild(itemEl);
        });
    }

    cartTotal.innerText = `$${total.toFixed(2)}`;
}

// --- Modal Functionality ---

async function openModal(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    modalContent.innerHTML = `
        <div class="bg-white p-6 rounded-xl border border-gray-50 flex items-center justify-center">
            <img src="${product.image}" alt="${product.title}" class="max-h-[300px] object-contain">
        </div>
        <div class="flex flex-col">
            <span class="text-xs font-bold text-primary uppercase mb-2 tracking-widest">${product.category}</span>
            <h2 class="text-2xl font-bold text-dark mb-4">${product.title}</h2>
            
            <div class="flex items-center gap-2 mb-6">
                <div class="flex text-amber-400">
                    <i class="fa-solid fa-star"></i>
                    <i class="fa-solid fa-star"></i>
                    <i class="fa-solid fa-star"></i>
                    <i class="fa-solid fa-star"></i>
                    <i class="fa-solid fa-half-stroke"></i>
                </div>
                <span class="text-sm text-gray-500 font-medium">${product.rating.rate} (${product.rating.count} reviews)</span>
            </div>

            <p class="text-gray-600 text-sm leading-relaxed mb-8 flex-1">
                ${product.description}
            </p>

            <div class="flex items-center justify-between py-6 border-t border-gray-100">
                <span class="text-3xl font-bold text-dark">$${product.price.toFixed(2)}</span>
                <button onclick="addToCart(${product.id})" class="bg-primary hover:bg-indigo-700 text-white font-semibold px-8 py-3 rounded-xl transition">
                    Add To Cart
                </button>
            </div>
        </div>
    `;

    productModal.classList.add('show');
    document.body.style.overflow = 'hidden'; // Prevent scroll
}

function closeModal() {
    productModal.classList.remove('show');
    document.body.style.overflow = 'auto';
}

// --- Event Listeners ---

function setupEventListeners() {
    // Sidebar Cart
    document.getElementById('cart-btn').addEventListener('click', () => {
        cartSidebar.classList.remove('translate-x-full');
    });

    document.getElementById('close-cart').addEventListener('click', () => {
        cartSidebar.classList.add('translate-x-full');
    });

    // Close Modal
    document.getElementById('close-modal').addEventListener('click', closeModal);
    productModal.querySelector('.modal-close').addEventListener('click', closeModal);

    // Newsletter
    document.getElementById('newsletter-form').addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Thank you for subscribing! Check your email for a special discount.');
        e.target.reset();
    });
}
