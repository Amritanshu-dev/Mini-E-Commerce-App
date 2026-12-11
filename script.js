// Product Catalog Data (JavaScript Objects)
const products = [
  {
    id: 'p1',
    name: 'Keychron K2 Mechanical Keyboard',
    category: 'hardware',
    price: 89.00,
    icon: '⌨️',
    description: '75% compact wireless mechanical keyboard with tactile brown switches.'
  },
  {
    id: 'p2',
    name: 'Logitech MX Master 3S',
    category: 'hardware',
    price: 99.00,
    icon: '🖱️',
    description: 'Ergonomic precision mouse with MagSpeed electromagnetic scrolling.'
  },
  {
    id: 'p3',
    name: 'Sony WH-1000XM5 Headphones',
    category: 'audio',
    price: 348.00,
    icon: '🎧',
    description: 'Industry-leading active noise cancellation for uninterrupted coding.'
  },
  {
    id: 'p4',
    name: 'BenQ ScreenBar Halo Light',
    category: 'desk',
    price: 179.00,
    icon: '💡',
    description: 'Asymmetric monitor light bar with wireless controller and zero screen glare.'
  },
  {
    id: 'p5',
    name: '4K USB-C Thunderbolt Dock',
    category: 'hardware',
    price: 149.00,
    icon: '🔌',
    description: 'Single-cable 100W PD charging, dual 4K display output, and NVMe slot.'
  },
  {
    id: 'p6',
    name: 'Wool Felt Desk Mat',
    category: 'desk',
    price: 39.00,
    icon: '📐',
    description: 'Full-width anti-slip merino wool mat for clean workspace organization.'
  },
  {
    id: 'p7',
    name: 'USB Studio Condenser Mic',
    category: 'audio',
    price: 119.00,
    icon: '🎙️',
    description: 'Cardioid podcast & meeting microphone with built-in pop filter.'
  },
  {
    id: 'p8',
    name: 'Aluminum Laptop Riser',
    category: 'desk',
    price: 45.00,
    icon: '💻',
    description: 'Anodized CNC aluminum stand engineered for optimal eye-level posture.'
  }
];

// Application State
let cart = JSON.parse(localStorage.getItem('devgear_cart')) || [];
let activeCategory = 'all';

// DOM Elements
const productGrid = document.getElementById('product-grid');
const categoryFilters = document.getElementById('category-filters');
const cartBadge = document.getElementById('cart-badge');
const openCartBtn = document.getElementById('open-cart-btn');
const closeModalBtn = document.getElementById('close-modal-btn');
const checkoutModal = document.getElementById('checkout-modal');
const cartItemsContainer = document.getElementById('cart-items-container');
const checkoutFooter = document.getElementById('checkout-footer');
const subtotalEl = document.getElementById('subtotal-amount');
const taxEl = document.getElementById('tax-amount');
const totalEl = document.getElementById('total-amount');
const placeOrderBtn = document.getElementById('place-order-btn');
const orderSuccessEl = document.getElementById('order-success');
const orderReceiptText = document.getElementById('order-receipt-text');
const continueShoppingBtn = document.getElementById('continue-shopping-btn');

// Save cart to LocalStorage
function saveCart() {
  localStorage.setItem('devgear_cart', JSON.stringify(cart));
}

// Render Product Cards dynamically from JS objects
function renderProducts() {
  productGrid.innerHTML = '';

  const filtered = activeCategory === 'all'
    ? products
    : products.filter(p => p.category === activeCategory);

  filtered.forEach(product => {
    const card = document.createElement('article');
    card.className = 'product-card';

    card.innerHTML = `
      <div>
        <div class="product-visual">
          <span class="category-tag">${product.category}</span>
          <span>${product.icon}</span>
        </div>
        <h3 class="product-title">${product.name}</h3>
        <p class="product-desc">${product.description}</p>
      </div>
      <div class="product-footer">
        <span class="product-price">$${product.price.toFixed(2)}</span>
        <button class="add-cart-btn" data-id="${product.id}">+ Add to Cart</button>
      </div>
    `;

    productGrid.appendChild(card);
  });
}

// Update Navbar Cart Item Count Badge
function updateCartBadge() {
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  cartBadge.textContent = totalCount;
}

// Add Product to Cart
function addToCart(productId, btnElement) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const existingItem = cart.find(item => item.id === productId);
  if (existingItem) {
    existingItem.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart();
  updateCartBadge();

  // Visual confirmation feedback on button
  if (btnElement) {
    btnElement.textContent = 'Added ✓';
    btnElement.classList.add('added');
    setTimeout(() => {
      btnElement.textContent = '+ Add to Cart';
      btnElement.classList.remove('added');
    }, 800);
  }
}

// Update Quantity or Remove Item inside Cart Modal
function updateItemQty(productId, delta) {
  cart = cart
    .map(item => (item.id === productId ? { ...item, qty: item.qty + delta } : item))
    .filter(item => item.qty > 0);

  saveCart();
  updateCartBadge();
  renderCartModal();
}

// Render Cart Items & Calculate Totals inside Modal
function renderCartModal() {
  orderSuccessEl.classList.add('hidden');
  cartItemsContainer.innerHTML = '';

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `<p class="empty-cart">Your cart is empty. Add some gear to preview checkout.</p>`;
    checkoutFooter.classList.add('hidden');
    return;
  }

  checkoutFooter.classList.remove('hidden');

  let subtotal = 0;

  cart.forEach(item => {
    subtotal += item.price * item.qty;

    const row = document.createElement('div');
    row.className = 'cart-row';
    row.innerHTML = `
      <div class="cart-item-info">
        <span class="cart-item-icon">${item.icon}</span>
        <div>
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-unit">$${item.price.toFixed(2)} each</div>
        </div>
      </div>

      <div class="qty-controls">
        <button class="qty-btn" data-action="dec" data-id="${item.id}">-</button>
        <span class="qty-val">${item.qty}</span>
        <button class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
        <button class="remove-item-btn" data-action="rem" data-id="${item.id}" title="Remove">✕</button>
      </div>
    `;
    cartItemsContainer.appendChild(row);
  });

  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  taxEl.textContent = `$${tax.toFixed(2)}`;
  totalEl.textContent = `$${total.toFixed(2)}`;
}

// Event Listeners
categoryFilters.addEventListener('click', (e) => {
  if (!e.target.classList.contains('pill')) return;

  document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
  e.target.classList.add('active');
  activeCategory = e.target.dataset.category;
  renderProducts();
});

productGrid.addEventListener('click', (e) => {
  if (e.target.classList.contains('add-cart-btn')) {
    addToCart(e.target.dataset.id, e.target);
  }
});

cartItemsContainer.addEventListener('click', (e) => {
  const { action, id } = e.target.dataset;
  if (!action || !id) return;

  if (action === 'inc') updateItemQty(id, 1);
  if (action === 'dec') updateItemQty(id, -1);
  if (action === 'rem') updateItemQty(id, -999);
});

openCartBtn.addEventListener('click', () => {
  renderCartModal();
  checkoutModal.classList.remove('hidden');
});

closeModalBtn.addEventListener('click', () => {
  checkoutModal.classList.add('hidden');
});

checkoutModal.addEventListener('click', (e) => {
  if (e.target === checkoutModal) {
    checkoutModal.classList.add('hidden');
  }
});

placeOrderBtn.addEventListener('click', () => {
  const itemCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const finalTotal = totalEl.textContent;

  orderReceiptText.textContent = `Simulated checkout complete for ${itemCount} ${itemCount === 1 ? 'item' : 'items'} totaling ${finalTotal}.`;

  cart = [];
  saveCart();
  updateCartBadge();

  cartItemsContainer.innerHTML = '';
  checkoutFooter.classList.add('hidden');
  orderSuccessEl.classList.remove('hidden');
});

continueShoppingBtn.addEventListener('click', () => {
  checkoutModal.classList.add('hidden');
});

// Initialize App
renderProducts();
updateCartBadge();