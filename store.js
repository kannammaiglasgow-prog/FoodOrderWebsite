const STORE_PRODUCTS_KEY = 'tg_products_v1';
const STORE_ORDERS_KEY = 'tg_orders_v1';

const DEPARTMENTS = ['Ready Food', 'Groceries', 'Fresh Fruit & Veg', 'Meat, Fish & Frozen'];

const DEFAULT_PRODUCTS = [
  {id:1,department:'Ready Food',name:'Chicken Biryani Meal',category:'Hot Food',price:7.99,cost:4.50,stock:20,status:'in_stock',featured:true,brand:'Kitchen',description:'Fresh cooked biryani, ready to eat and delivered hot.',image:'https://images.unsplash.com/photo-1563379091339-03246963d51a?auto=format&fit=crop&w=700&q=80'},
  {id:2,department:'Ready Food',name:'Veg Fried Rice',category:'Hot Food',price:5.99,cost:3.10,stock:18,status:'in_stock',featured:true,brand:'Kitchen',description:'Fresh vegetarian fried rice prepared after order.',image:'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=700&q=80'},
  {id:3,department:'Groceries',name:'MAE PLOY SWEET CHILLI SAUCE 920G',category:'Sauce',price:3.99,cost:2.50,stock:12,status:'in_stock',featured:true,brand:'Mae Ploy',description:'Sweet chilli sauce for Asian cooking and dipping.',image:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ63q2qToqbYH4E_DfhOQtWXXXy-ppwKjxBJQ&s'},
  {id:4,department:'Groceries',name:'BASMATI RICE 5KG',category:'Rice',price:8.99,cost:6.25,stock:15,status:'in_stock',featured:true,brand:'Premium',description:'Long grain basmati rice for daily cooking.',image:'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=700&q=80'},
  {id:5,department:'Groceries',name:'SUNFLOWER OIL 5L',category:'Oil',price:7.49,cost:5.10,stock:9,status:'in_stock',featured:true,brand:'KTC',description:'Cooking oil for home and restaurant use.',image:'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=700&q=80'},
  {id:6,department:'Fresh Fruit & Veg',name:'Fresh Banana 1kg',category:'Fruits',price:1.49,cost:0.85,stock:25,status:'in_stock',featured:true,brand:'Fresh Market',description:'Fresh bananas sold by weight.',image:'https://images.unsplash.com/photo-1603833665858-e61d17a86224?auto=format&fit=crop&w=700&q=80'},
  {id:7,department:'Fresh Fruit & Veg',name:'Tomatoes 1kg',category:'Vegetables',price:2.49,cost:1.30,stock:20,status:'in_stock',featured:false,brand:'Fresh Market',description:'Fresh tomatoes for cooking and salad.',image:'https://images.unsplash.com/photo-1546470427-e26264be0b0d?auto=format&fit=crop&w=700&q=80'},
  {id:8,department:'Fresh Fruit & Veg',name:'Fresh Coriander Bunch',category:'Herbs',price:0.99,cost:0.45,stock:30,status:'in_stock',featured:false,brand:'Fresh Market',description:'Fresh coriander bunch.',image:'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=700&q=80'},
  {id:9,department:'Meat, Fish & Frozen',name:'Frozen King Prawns 1kg',category:'Frozen Fish',price:9.99,cost:7.20,stock:10,status:'in_stock',featured:true,brand:'Frozen',description:'Frozen prawns, keep frozen until use.',image:'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=700&q=80'},
  {id:10,department:'Meat, Fish & Frozen',name:'Chicken Breast 1kg',category:'Fresh Meat',price:6.99,cost:4.80,stock:14,status:'in_stock',featured:true,brand:'Butcher',description:'Fresh chicken breast, subject to availability.',image:'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=700&q=80'},
  {id:11,department:'Meat, Fish & Frozen',name:'Frozen Paratha Pack',category:'Frozen Food',price:2.99,cost:1.80,stock:16,status:'in_stock',featured:false,brand:'Frozen',description:'Frozen paratha pack, ready to heat.',image:'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=700&q=80'}
];

const Store = {
  init() {
    if (!localStorage.getItem(STORE_PRODUCTS_KEY)) this.saveProducts(DEFAULT_PRODUCTS);
    if (!localStorage.getItem(STORE_ORDERS_KEY)) this.seedOrders();
    this.migrateProducts();
  },
  migrateProducts() {
    const raw = localStorage.getItem(STORE_PRODUCTS_KEY);
    if (!raw) return;
    const products = JSON.parse(raw);
    let changed = false;
    products.forEach(p => {
      if (!p.department) { p.department = 'Groceries'; changed = true; }
      if (!p.description) { p.description = `${p.name} from ${p.department}.`; changed = true; }
    });
    DEPARTMENTS.forEach(dep => {
      if (!products.some(p => p.department === dep)) {
        const sample = DEFAULT_PRODUCTS.find(p => p.department === dep);
        if (sample) { products.push({...sample, id: Math.max(0, ...products.map(p => Number(p.id))) + 1}); changed = true; }
      }
    });
    if (changed) this.saveProducts(products);
  },
  products() { return JSON.parse(localStorage.getItem(STORE_PRODUCTS_KEY) || '[]'); },
  saveProducts(products) { localStorage.setItem(STORE_PRODUCTS_KEY, JSON.stringify(products)); },
  orders() { return JSON.parse(localStorage.getItem(STORE_ORDERS_KEY) || '[]'); },
  saveOrders(orders) { localStorage.setItem(STORE_ORDERS_KEY, JSON.stringify(orders)); },
  nextProductId() { return Math.max(0, ...this.products().map(p => Number(p.id))) + 1; },
  addOrder(order) { const orders = this.orders(); const fullOrder = { id: Date.now(), orderNo: `#${1000 + orders.length + 1}`, date: new Date().toISOString(), status: 'Pending', ...order }; orders.unshift(fullOrder); this.saveOrders(orders); this.reduceStock(order.items || []); return fullOrder; },
  reduceStock(items) { const products = this.products(); items.forEach(item => { const p = products.find(x => x.id === item.id); if (p && item.price > 0) { p.stock = Math.max(0, Number(p.stock || 0) - Number(item.qty || 0)); p.status = p.stock <= 0 ? 'out_of_stock' : 'in_stock'; } }); this.saveProducts(products); },
  seedOrders() { const now = new Date(); const sample = [0,1,2,4,6,8].map((days, i) => { const date = new Date(now); date.setDate(now.getDate() - days); const total = [32.45,18.20,44.10,27.90,56.70,14.35][i]; return { id: 9000+i, orderNo: `#100${i+1}`, date: date.toISOString(), customer: ['Kumar','Priya','Ravi','Siva','Anu','Raj'][i], phone: `07700900${100+i}`, type: i%2?'Collection':'Delivery', address: 'Sample address', notes: '', payment: 'Pay on delivery/collection', status: i<2?'Pending':i<4?'Ready':'Completed', total, profit: +(total*0.32).toFixed(2), items: [{id:1,name:'Sample items',category:'Sample',qty:2,price:total/2}] }; }); this.saveOrders(sample); },
  reset() { localStorage.removeItem(STORE_PRODUCTS_KEY); localStorage.removeItem(STORE_ORDERS_KEY); this.init(); }
};

Store.init();
