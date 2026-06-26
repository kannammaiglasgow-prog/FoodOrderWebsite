let menu = Store.products();
let cart = [];
let activeCategory = 'All';
let activeDepartment = 'All';
let selectedProductId = null;
let selectedModalQty = 1;

const menuGrid = document.getElementById('menuGrid');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const cartCount = document.getElementById('cartCount');
const categoryFilter = document.getElementById('categoryFilter');
const searchInput = document.getElementById('searchInput');
const departmentGrid = document.getElementById('departmentGrid');
const currentDepartmentTitle = document.getElementById('currentDepartmentTitle');

function refreshProducts() { menu = Store.products(); initCategories(); renderMenu(); }
function money(n) { return Number(n || 0).toFixed(2); }

function initCategories() {
  const current = categoryFilter.value || 'All';
  const departmentProducts = activeDepartment === 'All' ? menu : menu.filter(item => (item.department || 'Groceries') === activeDepartment);
  const categories = ['All', ...new Set(departmentProducts.map(item => item.category))];
  categoryFilter.innerHTML = categories.map(cat => `<option value="${cat}" ${cat===current?'selected':''}>${cat}</option>`).join('');
  activeCategory = categories.includes(current) ? current : 'All';
  categoryFilter.value = activeCategory;
}

function renderDepartments() {
  const cards = [
    {name:'All', desc:'Show everything', img:'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80'},
    {name:'Ready Food', desc:'Fresh cooked meals', img:'https://images.unsplash.com/photo-1563379091339-03246963d51a?auto=format&fit=crop&w=900&q=80'},
    {name:'Groceries', desc:'Food, drinks, cleaning', img:'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80'},
    {name:'Fresh Fruit & Veg', desc:'Fresh vegetables and fruits', img:'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=80'},
    {name:'Meat, Fish & Frozen', desc:'Meat, fish and frozen food', img:'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=900&q=80'}
  ];
  departmentGrid.innerHTML = cards.map(card => `<button class="department-card ${activeDepartment===card.name?'active':''}" style="background-image:url('${card.img}')" onclick="selectDepartment('${card.name}')"><h3>${card.name}</h3><p>${card.desc}</p></button>`).join('');
  currentDepartmentTitle.textContent = activeDepartment === 'All' ? 'All Products' : activeDepartment;
}

function selectDepartment(name) {
  activeDepartment = name;
  activeCategory = 'All';
  initCategories();
  renderDepartments();
  renderMenu();
  document.getElementById('menuGrid').scrollIntoView({behavior:'smooth', block:'start'});
}

function filteredProducts() {
  const q = searchInput.value.trim().toLowerCase();
  return menu.filter(item => {
    const itemDepartment = item.department || 'Groceries';
    const matchesDepartment = activeDepartment === 'All' || itemDepartment === activeDepartment;
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
    const matchesSearch = !q || item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q) || itemDepartment.toLowerCase().includes(q);
    return matchesDepartment && matchesCategory && matchesSearch;
  });
}

function productQty(id) {
  return cart.find(item => item.id === id)?.qty || 0;
}

function renderMenu() {
  const products = filteredProducts();
  menuGrid.innerHTML = products.map((item) => {
    const disabled = item.status === 'out_of_stock' || Number(item.stock) <= 0;
    const qty = productQty(item.id);
    const actionHtml = disabled
      ? `<button disabled>Out</button>`
      : qty > 0
        ? `<div class="inline-qty"><button onclick="decreaseQty(${item.id})">−</button><span>${qty}</span><button onclick="increaseQty(${item.id})">+</button></div>`
        : `<button onclick="addToCart(${item.id})">Add</button>`;
    return `
      <div class="product-card ${disabled ? 'disabled' : ''}">
        <img onclick="showProduct(${item.id})" src="${item.image}" alt="${item.name}" onerror="this.src='https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=80'">
        <div class="chip">${item.department || 'Groceries'} • ${item.category}</div>
        <h3 onclick="showProduct(${item.id})">${item.name}</h3>
        <p>${disabled ? 'Out of stock' : `${item.stock} in stock`}</p>
        <div class="price">£${money(item.price)}</div>
        <div class="product-actions-row">
          <button class="details-btn" onclick="showProduct(${item.id})">Details</button>
          ${actionHtml}
        </div>
      </div>`;
  }).join('') || `<p class="empty">No products found.</p>`;
}

function showProduct(id) {
  const item = menu.find(p => p.id === id);
  if (!item) return;
  const disabled = item.status === 'out_of_stock' || Number(item.stock) <= 0;
  modalImage.src = item.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=80';
  modalCategory.textContent = `${item.department || 'Groceries'} • ${item.category || 'Grocery'}`;
  modalName.textContent = item.name;
  modalBrand.textContent = item.brand ? `Brand/Supplier: ${item.brand}` : '';
  modalDescription.textContent = item.description || 'Good quality Tamil and Asian grocery product. Details can be edited from admin area.';
  modalStock.textContent = disabled ? 'Out of stock' : `${item.stock} available in stock`;
  modalPrice.textContent = `£${money(item.price)}`;
  modalAddBtn.disabled = disabled;
  modalAddBtn.textContent = disabled ? 'Out of Stock' : 'Add to Cart';
  selectedProductId = id;
  selectedModalQty = 1;
  modalQty.textContent = selectedModalQty;
  modalAddBtn.onclick = () => addToCart(id, selectedModalQty);
  productModal.classList.add('open');
}

function closeProductModal(event) {
  if (event && event.target !== productModal) return;
  productModal.classList.remove('open');
}

function changeModalQty(change) {
  if (!selectedProductId) return;
  const item = menu.find(p => p.id === selectedProductId);
  const max = Number(item?.stock || 1);
  selectedModalQty = Math.min(max, Math.max(1, selectedModalQty + change));
  modalQty.textContent = selectedModalQty;
}

function addToCart(id, qty = 1) {
  const item = menu.find(p => p.id === id);
  if (!item || item.status === 'out_of_stock' || Number(item.stock) <= 0) return alert('This product is out of stock.');
  const existing = cart.find(cartItem => cartItem.id === id);
  if (existing) {
    if (existing.qty + qty > Number(item.stock)) return alert('No more stock available.');
    existing.qty += qty;
  } else cart.push({ id:item.id, name:item.name, department:item.department || 'Groceries', category:item.category, price:Number(item.price), cost:Number(item.cost||0), image:item.image, qty:qty });
  renderCart(); renderMenu();
}

function removeFromCart(id) { cart = cart.filter(item => item.id !== id); renderCart(); renderMenu(); }
function increaseQty(id) {
  const item = cart.find(i => i.id === id);
  const product = menu.find(p => p.id === id);
  if (!item) return;
  if (product && item.qty >= Number(product.stock)) return alert('No more stock available.');
  item.qty += 1;
  renderCart();
  renderMenu();
}
function decreaseQty(id) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty -= 1;
  if (item.qty <= 0) removeFromCart(id);
  else { renderCart(); renderMenu(); }
}
function updateQty(id, qty) { const item = cart.find(i => i.id === id); if (item) item.qty = Math.max(1, Number(qty)); renderCart(); }

function renderCart() {
  cartCount.textContent = cart.reduce((sum, item) => sum + item.qty, 0);
  if (!cart.length) { cartItems.innerHTML = '<p class="empty">Your cart is empty.</p>'; cartTotal.textContent = '0.00'; renderMenu(); return; }
  cartItems.innerHTML = cart.map(item => `
    <div class="cart-row cart-row-with-image">
      <img class="cart-thumb" src="${item.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=300&q=80'}" alt="${item.name}" onerror="this.src='https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=300&q=80'">
      <div><b>${item.name}</b><small>${item.category}</small><div class="qty-controls"><button onclick="decreaseQty(${item.id})">−</button><span>${item.qty}</span><button onclick="increaseQty(${item.id})">+</button></div></div>
      <div class="cart-actions"><b>£${money(item.qty * item.price)}</b><button onclick="removeFromCart(${item.id})">Remove</button></div>
    </div>`).join('');
  cartTotal.textContent = money(cart.reduce((sum, item) => sum + item.price * item.qty, 0));
}

function openCart(scroll = true) { document.getElementById('cartDrawer').classList.add('open'); if (scroll) document.getElementById('cartDrawer').scrollIntoView({ behavior: 'smooth', block: 'end' }); }
function closeCart() { document.getElementById('cartDrawer').classList.remove('open'); }
function addRequest() {
  const request = document.getElementById('requestName').value.trim();
  if (!request) return alert('Please type the item name.');
  cart.push({ id: Date.now(), name: `Request: ${request}`, category: 'Request item', price: 0, cost: 0, image:'', qty: 1 });
  document.getElementById('requestName').value = ''; renderCart(); openCart();
}

function sendWhatsAppOrder() {
  if (!cart.length) return alert('Please add at least one item.');
  const customer = document.getElementById('customerName').value.trim() || 'Customer';
  const phone = document.getElementById('customerPhone').value.trim();
  const type = document.querySelector('input[name="orderType"]:checked').value;
  const address = document.getElementById('address').value.trim();
  const notes = document.getElementById('notes').value.trim();
  const total = Number(cartTotal.textContent);
  const profit = cart.reduce((sum, item) => sum + ((item.price - (item.cost || 0)) * item.qty), 0);
  const saved = Store.addOrder({ customer, phone, type, address, notes, payment:'Pay on delivery/collection', total, profit:+profit.toFixed(2), items: cart });
  const items = cart.map(item => `${item.qty} x ${item.name} - £${money(item.qty * item.price)}`).join('%0A');
  const message = `New Grocery Order ${saved.orderNo}%0A%0AName: ${encodeURIComponent(customer)}%0APhone: ${encodeURIComponent(phone)}%0AType: ${type}%0AAddress/Collection: ${encodeURIComponent(address)}%0A%0AItems:%0A${items}%0A%0ATotal: £${money(total)}%0APayment: Pay on ${type.toLowerCase()}%0ANotes: ${encodeURIComponent(notes)}`;
  alert(`Order saved in admin area: ${saved.orderNo}`);
  cart = []; renderCart(); refreshProducts(); renderMenu();
  window.open(`https://wa.me/?text=${message}`, '_blank');
}

categoryFilter.addEventListener('change', () => { activeCategory = categoryFilter.value; renderMenu(); });
searchInput.addEventListener('input', renderMenu);
window.addEventListener('storage', refreshProducts);
initCategories(); renderDepartments(); renderMenu(); renderCart();
