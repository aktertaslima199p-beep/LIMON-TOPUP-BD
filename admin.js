const $=id=>document.getElementById(id);
const ready=window.LIMON_SUPABASE_URL?.startsWith("https://")&&window.LIMON_SUPABASE_ANON_KEY&&!window.LIMON_SUPABASE_ANON_KEY.startsWith("YOUR_");
const db=ready?window.supabase.createClient(window.LIMON_SUPABASE_URL,window.LIMON_SUPABASE_ANON_KEY):null;
let currentUser=null;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=n=>"৳"+Number(n).toLocaleString("en-US");
$("admin-status").textContent=ready?"Supabase configured":"Setup required";
if(!db){$("login-error").textContent="প্রথমে config.js ফাইলে Supabase Project URL ও Publishable/anon key বসান।";$("login-form").querySelector("button").disabled=true;}
$("login-form").addEventListener("submit",async e=>{
 e.preventDefault();if(!db)return;
 $("login-error").textContent="লগইন হচ্ছে…";
 const {data,error}=await db.auth.signInWithPassword({email:$("admin-email").value,password:$("admin-password").value});
 if(error){$("login-error").textContent=error.message;return;}
 currentUser=data.user;await showDashboard();
});
async function showDashboard(){
 const {data:admin,error}=await db.from("admin_users").select("user_id").eq("user_id",currentUser.id).maybeSingle();
 if(error||!admin){await db.auth.signOut();$("login-error").textContent="এই অ্যাকাউন্ট admin হিসেবে অনুমোদিত নয়।";return;}
 $("login-panel").hidden=true;$("dashboard").hidden=false;$("admin-status").textContent="Logged in";
 await Promise.all([loadOrders(),loadAdminProducts()]);
}
async function loadOrders(){
 const host=$("orders");const {data,error}=await db.from("orders").select("*").order("created_at",{ascending:false}).limit(100);
 if(error){host.textContent="অর্ডার লোড হয়নি: "+error.message;return;}
 if(!data.length){host.textContent="এখনো কোনো অর্ডার নেই।";return;}
 host.innerHTML=data.map(o=>`<article class="order-item"><div><b>${esc(o.product_name)}</b><p>${esc(o.customer_name)} • ${esc(o.customer_phone)}</p><p>Player ID: ${esc(o.player_id)} | ${esc(o.payment_method)} | TrxID: ${esc(o.transaction_id)}</p><strong>${money(o.price)}</strong><small>Order: ${esc(o.id)}</small></div><div class="order-actions"><select data-status="${esc(o.id)}"><option ${o.status==="pending"?"selected":""}>pending</option><option ${o.status==="processing"?"selected":""}>processing</option><option ${o.status==="completed"?"selected":""}>completed</option><option ${o.status==="cancelled"?"selected":""}>cancelled</option></select><button class="small-btn update-order" data-id="${esc(o.id)}">আপডেট</button></div></article>`).join("");
 host.querySelectorAll(".update-order").forEach(b=>b.addEventListener("click",async()=>{const status=host.querySelector(`[data-status="${CSS.escape(b.dataset.id)}"]`).value;const {error}=await db.from("orders").update({status}).eq("id",b.dataset.id);if(error)alert(error.message);else loadOrders();}));
}
async function loadAdminProducts(){
 const host=$("products-admin");const {data,error}=await db.from("products").select("*").order("created_at",{ascending:false});
 if(error){host.textContent=error.message;return;}
 host.innerHTML=(data||[]).map(p=>`<article class="order-item"><div><b>${esc(p.game)} — ${esc(p.name)}</b><p>${money(p.price)} • Stock: ${p.stock} • ${p.active?"Active":"Inactive"}</p></div><div class="order-actions"><button class="small-btn edit-product" data-id="${p.id}">Edit</button><button class="secondary-btn delete-product" data-id="${p.id}">Delete</button></div></article>`).join("");
 host.querySelectorAll(".edit-product").forEach(b=>b.onclick=()=>{const p=data.find(x=>String(x.id)===b.dataset.id);$("product-id").value=p.id;$("p-game").value=p.game;$("p-name").value=p.name;$("p-price").value=p.price;$("p-image").value=p.image_url||"";$("p-stock").value=p.stock;$("p-active").value=String(p.active);$("product-form").scrollIntoView({behavior:"smooth"});});
 host.querySelectorAll(".delete-product").forEach(b=>b.onclick=async()=>{if(!confirm("পণ্যটি মুছবেন?"))return;const {error}=await db.from("products").delete().eq("id",b.dataset.id);if(error)alert(error.message);else loadAdminProducts();});
}
$("product-form").addEventListener("submit",async e=>{
 e.preventDefault();const id=$("product-id").value;const item={game:$("p-game").value.trim(),name:$("p-name").value.trim(),price:Number($("p-price").value),image_url:$("p-image").value.trim()||null,stock:Number($("p-stock").value),active:$("p-active").value==="true"};
 const result=id?await db.from("products").update(item).eq("id",id):await db.from("products").insert(item);
 $("product-message").textContent=result.error?result.error.message:"পণ্য সংরক্ষণ হয়েছে।";if(!result.error){$("product-form").reset();$("product-id").value="";loadAdminProducts();}
});
$("clear-product").onclick=()=>{$("product-form").reset();$("product-id").value="";};
$("logout").onclick=async()=>{await db.auth.signOut();location.reload();};
db?.auth.getSession().then(({data})=>{if(data.session){currentUser=data.session.user;showDashboard();}});