const demoProducts = [
 {id:'demo-1',name:'Wireless Headphones',name_am:'ዋየርለስ ሄድፎን',category:'Electronics',price:1850,emoji:'🎧',description:'Clear sound for everyday listening.',description_am:'ለዕለት ተዕለት ጥራት ያለው ድምፅ።'},
 {id:'demo-2',name:'Classic T-Shirt',name_am:'ክላሲክ ቲሸርት',category:'Clothing',price:950,emoji:'👕',description:'Comfortable everyday cotton wear.',description_am:'ምቹ የጥጥ ልብስ።'},
 {id:'demo-3',name:'Desk Lamp',name_am:'የጠረጴዛ መብራት',category:'Home',price:1250,emoji:'💡',description:'A simple light for your workspace.',description_am:'ለስራ ቦታዎ ቀላል መብራት።'},
 {id:'demo-4',name:'Daily Care Set',name_am:'የዕለት እንክብካቤ ስብስብ',category:'Beauty',price:1450,emoji:'🧴',description:'A practical personal care set.',description_am:'ተግባራዊ የግል እንክብካቤ ስብስብ።'},
 {id:'demo-5',name:'Travel Backpack',name_am:'የጉዞ ቦርሳ',category:'Other',price:2200,emoji:'🎒',description:'Useful storage for daily trips.',description_am:'ለዕለት ተዕለት ጉዞ ጠቃሚ ቦርሳ።'},
 {id:'demo-6',name:'Bluetooth Speaker',name_am:'ብሉቱዝ ስፒከር',category:'Electronics',price:1750,emoji:'🔊',description:'Compact speaker for music and audio.',description_am:'ለሙዚቃና ድምፅ ትንሽ ስፒከር።'},
 {id:'demo-7',name:'Home Cushion',name_am:'የቤት ትራስ',category:'Home',price:780,emoji:'🛋️',description:'A soft accent for your home.',description_am:'ለቤትዎ ምቹ የጌጥ ትራስ።'},
 {id:'demo-8',name:'Fashion Cap',name_am:'ፋሽን ካፕ',category:'Clothing',price:650,emoji:'🧢',description:'A simple everyday accessory.',description_am:'ለዕለት ተዕለት ቀላል አክሰሰሪ።'}
];
let products = [...demoProducts];
let supabase = null;
let usingLiveProducts = false;
let lang='am', activeCategory='', cart=JSON.parse(localStorage.getItem('arhibu_cart')||'[]');
const $=id=>document.getElementById(id);
const money=n=>Number(n).toLocaleString('en-US')+' ብር';
function escapeHTML(v=''){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function renderProducts(){
 const q=$('searchInput').value.trim().toLowerCase(),sort=$('sortSelect').value;
 let list=products.filter(p=>(!activeCategory||p.category===activeCategory)&&(!q||[p.name,p.name_am,p.category].join(' ').toLowerCase().includes(q)));
 if(sort==='low')list.sort((a,b)=>a.price-b.price);if(sort==='high')list.sort((a,b)=>b.price-a.price);
 $('productGrid').innerHTML=list.length?list.map(p=>`<article class="product-card"><div class="product-image">${p.image_url?`<img src="${escapeHTML(p.image_url)}" alt="${escapeHTML(p.name)}" loading="lazy">`:p.emoji||'🛍️'}</div><div class="product-info"><div class="product-category">${escapeHTML(p.category)}</div><h3>${escapeHTML(lang==='am'?(p.name_am||p.name):p.name)}</h3><div class="product-desc">${escapeHTML(lang==='am'?(p.description_am||p.description||''):(p.description||''))}</div><div class="product-bottom"><span class="price">${money(p.price)}</span><button class="add-btn" onclick="addToCart('${String(p.id).replace(/'/g,'')}')">${lang==='am'?'+ ጨምር':'+ Add'}</button></div></div></article>`).join(''):`<div class="empty-state">${lang==='am'?'ምርት አልተገኘም።':'No products found.'}</div>`;
}
function findProduct(id){return products.find(p=>String(p.id)===String(id));}
function saveCart(){localStorage.setItem('arhibu_cart',JSON.stringify(cart));renderCart();}
function addToCart(id){if(!findProduct(id))return;let item=cart.find(x=>String(x.id)===String(id));item?item.qty++:cart.push({id,qty:1});saveCart();}
function changeQty(id,delta){let item=cart.find(x=>String(x.id)===String(id));if(!item)return;item.qty+=delta;if(item.qty<=0)cart=cart.filter(x=>String(x.id)!==String(id));saveCart();}
function renderCart(){let valid=cart.map(x=>({...x,product:findProduct(x.id)})).filter(x=>x.product);cart=valid.map(({id,qty})=>({id,qty}));let count=cart.reduce((n,x)=>n+x.qty,0),total=valid.reduce((n,x)=>n+Number(x.product.price)*x.qty,0);$('cartCount').textContent=count;$('cartTotal').textContent=money(total);$('cartItems').innerHTML=valid.length?valid.map(x=>`<div class="cart-row"><div><strong>${escapeHTML(lang==='am'?(x.product.name_am||x.product.name):x.product.name)}</strong><small>${money(x.product.price)} × ${x.qty}</small><div class="qty-controls"><button onclick="changeQty('${x.id}',-1)">−</button><span>${x.qty}</span><button onclick="changeQty('${x.id}',1)">+</button></div></div><b>${money(x.product.price*x.qty)}</b></div>`).join(''):`<div class="empty-state">${lang==='am'?'ቅርጫትዎ ባዶ ነው።':'Your cart is empty.'}</div>`;$('checkoutBtn').disabled=!valid.length;$('checkoutBtn').style.opacity=valid.length?1:.5;}
function openCart(){$('cartDrawer').classList.add('open');$('drawerBackdrop').classList.add('show');}
function closeCart(){$('cartDrawer').classList.remove('open');$('drawerBackdrop').classList.remove('show');}
function setLanguage(next){lang=next;document.documentElement.lang=lang;document.querySelectorAll('[data-am][data-en]').forEach(el=>el.innerHTML=el.dataset[lang]);document.querySelectorAll('[data-placeholder-am]').forEach(el=>el.placeholder=el.dataset['placeholder'+(lang==='am'?'Am':'En')]);$('languageBtn').textContent=lang==='am'?'EN':'አማ';renderProducts();renderCart();}
async function loadLiveProducts(){
 try{
  if(!window.supabase||!window.ARHIBU_SUPABASE_URL||!window.ARHIBU_SUPABASE_PUBLISHABLE_KEY)throw new Error('Supabase browser library or configuration is missing.');
  supabase=window.supabase.createClient(window.ARHIBU_SUPABASE_URL,window.ARHIBU_SUPABASE_PUBLISHABLE_KEY);
  const {data,error}=await supabase.from('products').select('id,name,name_am,category,price,stock,description,description_am,image_url').eq('is_active',true).order('created_at',{ascending:false});
  if(error)throw error;
  if(Array.isArray(data)&&data.length){products=data.map(p=>({...p,price:Number(p.price),emoji:'🛍️'}));usingLiveProducts=true;renderProducts();renderCart();$('storeStatus').textContent=lang==='am'?'ከDatabase ጋር ተገናኝቷል':'Connected to database';}
  else $('storeStatus').textContent=lang==='am'?'Database ተገናኝቷል፤ ገና ምርት የለም':'Database connected; no products yet';
 }catch(err){console.error(err);$('storeStatus').textContent=lang==='am'?'የሙከራ ምርቶች እየታዩ ነው':'Showing demo products';}
}
$('languageBtn').onclick=()=>setLanguage(lang==='am'?'en':'am');$('searchInput').addEventListener('input',renderProducts);$('sortSelect').addEventListener('change',renderProducts);
document.querySelectorAll('.category-card').forEach(btn=>btn.addEventListener('click',()=>{activeCategory=activeCategory===btn.dataset.category?'':btn.dataset.category;document.querySelectorAll('.category-card').forEach(b=>b.classList.toggle('active',b.dataset.category===activeCategory));$('searchInput').value='';renderProducts();$('products').scrollIntoView({behavior:'smooth'});}));
$('cartOpen').onclick=openCart;$('cartClose').onclick=closeCart;$('drawerBackdrop').onclick=closeCart;$('checkoutBtn').onclick=()=>{closeCart();$('checkoutModal').classList.add('show');};$('checkoutClose').onclick=()=>$('checkoutModal').classList.remove('show');$('checkoutModal').addEventListener('click',e=>{if(e.target===$('checkoutModal'))$('checkoutModal').classList.remove('show');});
$('checkoutForm').onsubmit=async e=>{
$('checkoutForm').onsubmit = e => {
  e.preventDefault();

  const form = e.currentTarget;
  const fields = [...form.querySelectorAll('input, textarea, select')]
    .filter(el => el.value.trim())
    .map(el => {
      const label = el.labels?.[0]?.textContent?.trim()
        || el.placeholder
        || el.name
        || el.id
        || 'Details';
      return `${label}: ${el.value.trim()}`;
    });

  const items = products.filter(p => cart[p.id]);

  if (!items.length) {
    alert('Please add products to your cart.');
    return;
  }

  const total = items.reduce(
    (sum, p) => sum + Number(p.price) * cart[p.id], 0
  );

  const orderMessage = [
    '🛍️ ARHIBU ገበያ - NEW ORDER',
    '',
    '👤 CUSTOMER DETAILS',
    ...fields,
    '',
    '📦 ORDER ITEMS',
    ...items.map(p =>
      `${p.name_am || p.name} × ${cart[p.id]} = ${Number(p.price) * cart[p.id]} ETB`
    ),
    '',
    `💰 TOTAL: ${total} ETB`,
    '',
    'Thank you for shopping with ARHIBU!'
  ].join('\n');

  const whatsappURL =
    'https://wa.me/251983474897?text=' +
    encodeURIComponent(orderMessage);

  window.open(whatsappURL, '_blank');
};
}
 // Do not enable real customer orders until server-side price/stock validation and abuse protection are deployed.
 alert(lang==='am'?'የምርት ማሳያ ተገናኝቷል። የትዕዛዝ መቀበያ ግን እስካሁን በደህንነት አልተጠናቀቀም።':'Product display is connected. Secure order processing is not ready yet.');
};
renderProducts();renderCart();loadLiveProducts();
