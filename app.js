const WHATSAPP_NUMBER = '447453398466'; // Change this to your business WhatsApp number without +

const departments = [
  { name: 'Ready Food', icon: '🍛', text: 'Fresh cooked meals, biryani, curries and short eats' },
  { name: 'Groceries', icon: '🛒', text: 'Rice, flour, oil, spices, lentils, snacks and household items' },
  { name: 'Fresh Fruit & Veg', icon: '🥬', text: 'Fresh vegetables, fruits and herbs' },
  { name: 'Meat, Fish & Frozen', icon: '🐟', text: 'Meat, fish, prawns, frozen paratha and frozen foods' }
];

let products = [
  {
    id: 'p001', department: 'Ready Food', name: 'Chicken Biryani', category: 'Biryani', brand: 'Chennai Express Kitchen',
    description: 'Fresh cooked South Indian style chicken biryani.', price: 8.00, cost: 4.80, stock: 20, status: 'in_stock', featured: true,
    image: 'https://images.unsplash.com/photo-1563379091339-03246963d96c?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'p002', department: 'Ready Food', name: 'Masala Dosa', category: 'Dosa', brand: 'Chennai Express Kitchen',
    description: 'Crispy dosa with potato masala. Served fresh.', price: 7.99, cost: 3.90, stock: 15, status: 'in_stock', featured: true,
    image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'p003', department: 'Groceries', name: 'Shankar Gingelly Oil 750ml', category: 'Oil', brand: 'Shankar',
    description: 'Popular gingelly oil for South Indian cooking.', price: 3.99, cost: 2.95, stock: 60, status: 'in_stock', featured: true,
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'p004', department: 'Groceries', name: 'Matta Rice 10kg', category: 'Rice', brand: 'Supplier Brand',
    description: 'Kerala style matta rice family pack.', price: 13.99, cost: 10.50, stock: 8, status: 'in_stock', featured: false,
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'p005', department: 'Fresh Fruit & Veg', name: 'Fresh Coriander', category: 'Herbs', brand: 'Fresh Market',
    description: 'Fresh coriander bunch.', price: 0.99, cost: 0.55, stock: 25, status: 'in_stock', featured: true,
    image: 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'p006', department: 'Fresh Fruit & Veg', name: 'Purple Brinjal 1kg', category: 'Vegetables', brand: 'Fresh Market',
    description: 'Fresh purple brinjal for curry and fry.', price: 1.99, cost: 0.90, stock: 30, status: 'in_stock', featured: false,
    image: 'https://images.unsplash.com/photo-1605197788044-5ec12f65498b?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'p007', department: 'Meat, Fish & Frozen', name: 'Frozen Paratha Pack', category: 'Frozen Food', brand: 'Frozen Supplier',
    description: 'Frozen layered paratha pack.', price: 2.99, cost: 1.85, stock: 0, status: 'out_of_stock', featured: false,
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'p008', department: 'Meat, Fish & Frozen', name: 'Prawns 1kg', category: 'Seafood', brand: 'Seafood Supplier',
    description: 'Frozen prawns, suitable for curry and fry.', price: 9.99, cost: 6.50, stock: 12, status: 'in_stock', featured: true,
    image: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=600&q=80'
  }
];

let cart = {};
let savedOrders = [];
if (typeof Store !== 'undefined') {
  products = Store.products();
  savedOrders = Store.orders();
}
let requestNote = '';

const $ = (id) => document.getElementById(id);
const money = (n) => `£${Number(n).toFixed(2)}`;

function init() {
  renderDepartments();
  populateFilters();
  renderProducts();
  renderFeatured();
  renderAdminDepartments();
  renderAdmin();
  updateCartUI();
  bindEvents();
}

function bindEvents() {
  $('searchInput').addEventListener('input', renderProducts);
  $('departmentFilter').addEventListener('change', () => { populateCategories(); renderProducts(); });
  $('categoryFilter').addEventListener('change', renderProducts);
  $('resetFiltersBtn').addEventListener('click', resetFilters);
  $('openCartBtn').addEventListener('click', openCart);
  $('bottomCartBtn').addEventListener('click', openCart);
  $('offerCartBtn').addEventListener('click', openCart);
  $('closeCartBtn').addEventListener('click', closeCart);
  $('overlay').addEventListener('click', closeCart);
  $('closeModalBtn').addEventListener('click', closeModal);
  $('sendWhatsappBtn').addEventListener('click', sendWhatsappOrder);
  $('addRequestBtn').addEventListener('click', addRequestNote);
  $('productForm').addEventListener('submit', saveAdminProduct);
  $('exportCsvBtn').addEventListener('click', exportOrdersCSV);
}

function renderDepartments() {
  $('departmentCards').innerHTML = departments.map(d => `
    <button class="department-card" onclick="selectDepartment('${d.name}')">
      <div class="icon">${d.icon}</div>
      <h3>${d.name}</h3>
      <p>${d.text}</p>
    </button>
  `).join('');
}

function populateFilters() {
  $('departmentFilter').innerHTML = '<option value="all">All Departments</option>' + departments.map(d => `<option value="${d.name}">${d.name}</option>`).join('');
  populateCategories();
}

function populateCategories() {
  const dep = $('departmentFilter').value;
  const filtered = dep === 'all' ? products : products.filter(p => p.department === dep);
  const categories = [...new Set(filtered.map(p => p.category))].sort();
  $('categoryFilter').innerHTML = '<option value="all">All Categories</option>' + categories.map(c => `<option value="${c}">${c}</option>`).join('');
}

function renderProducts() {
  const term = $('searchInput').value.toLowerCase().trim();
  const dep = $('departmentFilter').value;
  const cat = $('categoryFilter').value;
  const filtered = products.filter(p => {
    const matchesTerm = [p.name, p.category, p.department, p.brand, p.description].join(' ').toLowerCase().includes(term);
    const matchesDep = dep === 'all' || p.department === dep;
    const matchesCat = cat === 'all' || p.category === cat;
    return matchesTerm && matchesDep && matchesCat;
  });
  $('productGrid').innerHTML = filtered.map(productCard).join('') || '<p>No products found.</p>';
}

function renderFeatured() {
  const featured = products.filter(p => p.featured);
  $('featuredProducts').innerHTML = featured.map(productCard).join('');
}

function productCard(p) {
  const qty = cart[p.id]?.qty || 0;
  return `
    <article class="product-card">
      <img src="${p.image}" alt="${p.name}" onclick="openProductModal('${p.id}')" />
      <div class="product-info">
        <h3 onclick="openProductModal('${p.id}')">${p.name}</h3>
        <div class="meta">${p.department} • ${p.category}</div>
        <div class="price-line">
          <span class="price">${money(p.price)}</span>
          <span class="stock ${p.status === 'out_of_stock' ? 'out' : ''}">${p.status === 'out_of_stock' ? 'Out of stock' : `Stock ${p.stock}`}</span>
        </div>
        ${actionButton(p, qty)}
      </div>
    </article>
  `;
}

function actionButton(p, qty) {
  if (p.status === 'out_of_stock' || p.stock <= 0) return '<button class="add-btn" disabled style="opacity:.5">Out of Stock</button>';
  if (qty <= 0) return `<button class="add-btn" onclick="addToCart('${p.id}')">Add</button>`;
  return `
    <div class="qty-control">
      <button onclick="decreaseQty('${p.id}')">-</button>
      <span>${qty}</span>
      <button onclick="increaseQty('${p.id}')">+</button>
    </div>
  `;
}

function addToCart(id) { cart[id] = { qty: 1 }; refreshAll(); }
function increaseQty(id) {
  const product = products.find(p => String(p.id) === String(id));
  const current = cart[id]?.qty || 0;
  if (current < product.stock) cart[id] = { qty: current + 1 };
  refreshAll();
}
function decreaseQty(id) {
  const current = cart[id]?.qty || 0;
  if (current <= 1) delete cart[id]; else cart[id].qty = current - 1;
  refreshAll();
}
function removeFromCart(id) { delete cart[id]; refreshAll(); }

function refreshAll() {
  renderProducts();
  renderFeatured();
  updateCartUI();
  const modal = $('productModal');
  if (modal.dataset.productId && modal.classList.contains('show')) openProductModal(modal.dataset.productId);
}

function updateCartUI() {
  const items = getCartItems();
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + item.qty * item.product.price, 0);
  $('cartCount').textContent = count;
  $('subtotal').textContent = money(subtotal);

  $('cartItems').innerHTML = items.length ? items.map(({ product, qty }) => `
    <div class="cart-item">
      <img src="${product.image}" alt="${product.name}" />
      <div>
        <h4>${product.name}</h4>
        <small>${product.category}</small>
        <div class="cart-item-bottom">
          <div class="qty-control" style="width:120px">
            <button onclick="decreaseQty('${product.id}')">-</button>
            <span>${qty}</span>
            <button onclick="increaseQty('${product.id}')">+</button>
          </div>
          <strong>${money(product.price * qty)}</strong>
          <button class="remove-btn" onclick="removeFromCart('${product.id}')">Remove</button>
        </div>
      </div>
    </div>
  `).join('') : '<p>Your cart is empty.</p>';
}

function getCartItems() {
  return Object.entries(cart).map(([id, data]) => ({ product: products.find(p => String(p.id) === String(id)), qty: data.qty })).filter(x => x.product);
}

function openCart() { $('cartDrawer').classList.add('open'); $('overlay').classList.add('show'); }
function closeCart() { $('cartDrawer').classList.remove('open'); $('overlay').classList.remove('show'); }
function scrollToProducts() { document.querySelector('#products').scrollIntoView({ behavior: 'smooth' }); }
function selectDepartment(dep) { $('departmentFilter').value = dep; populateCategories(); renderProducts(); scrollToProducts(); }
function resetFilters() { $('searchInput').value = ''; $('departmentFilter').value = 'all'; populateCategories(); renderProducts(); }

function openProductModal(id) {
  const p = products.find(x => String(x.id) === String(id));
  if (!p) return;
  $('productModal').dataset.productId = id;
  $('modalImage').src = p.image;
  $('modalName').textContent = p.name;
  $('modalMeta').textContent = `${p.department} • ${p.category}`;
  $('modalBrand').textContent = `Brand / Supplier: ${p.brand || 'N/A'}`;
  $('modalDescription').textContent = p.description;
  $('modalPrice').textContent = money(p.price);
  $('modalStock').innerHTML = `<span class="stock ${p.status === 'out_of_stock' ? 'out' : ''}">${p.status === 'out_of_stock' ? 'Out of stock' : `Stock ${p.stock}`}</span>`;
  $('modalAction').innerHTML = actionButton(p, cart[p.id]?.qty || 0);
  $('productModal').classList.add('show');
}
function closeModal() { $('productModal').classList.remove('show'); }

function addRequestNote() {
  const text = $('requestItem').value.trim();
  if (!text) return alert('Please type the item you need.');
  requestNote = text;
  $('customerNotes').value = `${$('customerNotes').value ? $('customerNotes').value + '\n' : ''}Can’t find item request: ${text}`;
  $('requestItem').value = '';
  openCart();
}

function sendWhatsappOrder() {
  const items = getCartItems();
  if (!items.length && !requestNote) return alert('Cart is empty.');
  const name = $('customerName').value.trim();
  const phone = $('customerPhone').value.trim();
  const address = $('customerAddress').value.trim();
  const notes = $('customerNotes').value.trim();
  const orderType = document.querySelector('input[name="orderType"]:checked').value;
  const subtotal = items.reduce((sum, item) => sum + item.qty * item.product.price, 0);

  const lines = [
    '*New Chennai Express Order*',
    `Name: ${name || '-'}`,
    `Phone: ${phone || '-'}`,
    `Order Type: ${orderType}`,
    `${orderType === 'Delivery' ? 'Address' : 'Collection Time'}: ${address || '-'}`,
    '',
    '*Items:*',
    ...items.map(({ product, qty }) => `- ${product.name} x ${qty} = ${money(product.price * qty)}`),
    requestNote ? `- Request item: ${requestNote}` : '',
    '',
    `Subtotal: ${money(subtotal)}`,
    'Payment: Pay on delivery / collection',
    notes ? `Notes: ${notes}` : ''
  ].filter(Boolean);

  const orderItems = items.map(({ product, qty }) => ({ id: product.id, name: product.name, category: product.category, department: product.department, price: product.price, cost: product.cost, qty }));
  const newOrder = { customer: name, name, phone, type: orderType, orderType, address, notes, total: subtotal, subtotal, profit: calculateProfit(items), status: 'Pending', items: orderItems };
  if (typeof Store !== 'undefined') {
    Store.addOrder(newOrder);
    products = Store.products();
    savedOrders = Store.orders();
    cart = {};
    updateCartUI();
    refreshAll();
  } else {
    savedOrders.push({ date: new Date().toISOString(), ...newOrder });
  }
  renderAdmin();

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  window.open(url, '_blank');
}

function calculateProfit(items) {
  return items.reduce((sum, item) => sum + (item.product.price - item.product.cost) * item.qty, 0);
}

function renderAdminDepartments() {
  $('adminDepartment').innerHTML = departments.map(d => `<option value="${d.name}">${d.name}</option>`).join('');
}

function saveAdminProduct(e) {
  e.preventDefault();
  const id = $('editProductId').value || `p${Date.now()}`;
  const product = {
    id,
    department: $('adminDepartment').value,
    name: $('adminName').value,
    category: $('adminCategory').value,
    brand: $('adminBrand').value,
    description: $('adminDescription').value,
    price: Number($('adminPrice').value),
    cost: Number($('adminCost').value),
    stock: Number($('adminStock').value),
    status: $('adminStatus').value,
    featured: $('adminFeatured').checked,
    image: $('adminImage').value || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'
  };
  const index = products.findIndex(p => String(p.id) === String(id));
  if (index >= 0) products[index] = product; else products.unshift(product);
  if (typeof Store !== 'undefined') Store.saveProducts(products);
  e.target.reset();
  $('editProductId').value = '';
  populateFilters();
  refreshAll();
  renderAdmin();
}

function editProduct(id) {
  const p = products.find(x => String(x.id) === String(id));
  $('editProductId').value = p.id;
  $('adminName').value = p.name;
  $('adminDepartment').value = p.department;
  $('adminCategory').value = p.category;
  $('adminBrand').value = p.brand;
  $('adminDescription').value = p.description;
  $('adminPrice').value = p.price;
  $('adminCost').value = p.cost;
  $('adminStock').value = p.stock;
  $('adminStatus').value = p.status;
  $('adminImage').value = p.image;
  $('adminFeatured').checked = p.featured;
  document.querySelector('#admin').scrollIntoView({ behavior: 'smooth' });
}

function deleteProduct(id) {
  if (!confirm('Delete this product?')) return;
  products = products.filter(p => String(p.id) !== String(id));
  delete cart[id];
  if (typeof Store !== 'undefined') Store.saveProducts(products);
  populateFilters();
  refreshAll();
  renderAdmin();
}

function renderAdmin() {
  if (typeof Store !== 'undefined') savedOrders = Store.orders();
  const daily = savedOrders.reduce((s, o) => s + Number(o.subtotal ?? o.total ?? 0), 0);
  const profit = savedOrders.reduce((s, o) => s + Number(o.profit ?? 0), 0);
  $('dailySales').textContent = money(daily);
  $('weeklySales').textContent = money(daily);
  $('profitTotal').textContent = money(profit);
  $('lowStockCount').textContent = products.filter(p => p.stock > 0 && p.stock <= 5).length;

  $('adminProductList').innerHTML = '<h3>Products</h3>' + products.map(p => `
    <div class="admin-product">
      <img src="${p.image}" alt="${p.name}" />
      <div><h4>${p.name}</h4><small>${p.department} • ${p.category} • ${money(p.price)} • Stock ${p.stock}</small></div>
      <div class="admin-actions"><button class="edit-btn" onclick="editProduct('${p.id}')">Edit</button><button class="delete-btn" onclick="deleteProduct('${p.id}')">Delete</button></div>
    </div>
  `).join('');

  $('adminOrderList').innerHTML = '<h3>Orders</h3>' + (savedOrders.length ? savedOrders.map((o, i) => `
    <div class="admin-product">
      <div>🧾</div>
      <div><h4>${o.orderNo || `Order ${i + 1}`} - ${o.name || o.customer || 'Customer'}</h4><small>${o.orderType || o.type || '-'} • ${money(o.subtotal ?? o.total ?? 0)} • Profit ${money(o.profit ?? 0)} • ${o.status}</small></div>
      <div class="admin-actions"><button class="edit-btn" onclick="markOrderComplete(${i})">Complete</button></div>
    </div>
  `).join('') : '<p>No orders yet. Demo orders appear after WhatsApp checkout.</p>');
}

function markOrderComplete(index) { savedOrders[index].status = 'Completed'; if (typeof Store !== 'undefined') Store.saveOrders(savedOrders); renderAdmin(); }

function exportOrdersCSV() {
  const rows = [['Date','Customer','Phone','Type','Subtotal','Profit','Status']];
  savedOrders.forEach(o => rows.push([o.date, o.name || o.customer, o.phone, o.orderType || o.type, o.subtotal ?? o.total ?? 0, o.profit ?? 0, o.status]));
  const csv = rows.map(r => r.map(v => `"${String(v).replaceAll('"','""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'orders.csv';
  a.click();
  URL.revokeObjectURL(url);
}

init();
