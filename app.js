const $ = (id) => document.getElementById(id);
const configured = window.LIMON_SUPABASE_URL?.startsWith("https://") && window.LIMON_SUPABASE_ANON_KEY && !window.LIMON_SUPABASE_ANON_KEY.startsWith("YOUR_");
const db = configured ? window.supabase.createClient(window.LIMON_SUPABASE_URL, window.LIMON_SUPABASE_ANON_KEY) : null;
let selected = null, products = [];
$("year").textContent = new Date().getFullYear();
function money(n){ return "৳" + Number(n).toLocaleString("en-US"); }
function escapeHtml(s){ return String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function choose(p){ selected=p; $("selected-product").value=`${p.game} — ${p.name} (${money(p.price)})`; $("order").scrollIntoView({behavior:"smooth"}); }
function render(list){
 const host=$("game-list");
 if(!list.length){host.innerHTML='<p class="muted">এখনো কোনো পণ্য যোগ করা হয়নি। অ্যাডমিন প্যানেল থেকে পণ্য যোগ করুন।</p>';return;}
 host.innerHTML=list.map(p=>`<article class="game-card"><div class="game-thumb">${p.image_url?`<img src="${escapeHtml(p.image_url)}" alt="">`:`<span>✦</span>`}</div><div class="game-info"><small>${escapeHtml(p.game)}</small><h3>${escapeHtml(p.name)}</h3><strong>${money(p.price)}</strong><button class="small-btn" data-id="${escapeHtml(p.id)}">এখনই কিনুন</button></div></article>`).join("");
 host.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>choose(products.find(p=>String(p.id)===b.dataset.id))));
}
async function loadProducts(){
 if(!db){ products=[
 {id:"demo1",game:"Free Fire",name:"100 Diamonds",price:85,stock:100,active:true},
 {id:"demo2",game:"Free Fire",name:"310 Diamonds",price:250,stock:100,active:true},
 {id:"demo3",game:"PUBG Mobile",name:"60 UC",price:115,stock:100,active:true},
 {id:"demo4",game:"PUBG Mobile",name:"325 UC",price:570,stock:100,active:true},
 {id:"demo5",game:"Mobile Legends",name:"Weekly Pass",price:160,stock:100,active:true}
 ];render(products);$("payment-instructions").textContent="ডেমো মোড: config.js-এ Supabase সেটআপ না হওয়া পর্যন্ত অর্ডার জমা হবে না।";return;}
 const {data,error}=await db.from("products").select("*").eq("active",true).order("game").order("price");
 if(error){$("game-list").textContent="পণ্য লোড করা যায়নি। Supabase সেটআপ ও RLS policy পরীক্ষা করুন।";return;}
 products=data||[];render(products);
}
$("payment-method").addEventListener("change",e=>{const n=window.LIMON_PAYMENT_NUMBERS?.[e.target.value]||"দোকানের সাথে যোগাযোগ করুন";$("payment-instructions").textContent=`${e.target.value} নম্বরে পেমেন্ট করুন: ${n}। পেমেন্ট করার আগে নম্বর যাচাই করুন।`;});
$("order-form").addEventListener("submit",async e=>{
 e.preventDefault(); const out=$("order-result");
 if(!selected){out.className="error";out.textContent="আগে একটি প্যাকেজ নির্বাচন করুন।";return;}
 if(!db){out.className="error";out.textContent="এখন ডেমো মোড চালু আছে। Supabase সেটআপ সম্পন্ন হলে অর্ডার নেওয়া যাবে।";return;}
 const order={product_id:selected.id,product_name:`${selected.game} - ${selected.name}`,price:selected.price,player_id:$("player-id").value.trim(),customer_name:$("customer-name").value.trim(),customer_phone:$("customer-phone").value.trim(),payment_method:$("payment-method").value,sender_number:$("sender-number").value.trim(),transaction_id:$("transaction-id").value.trim(),status:"pending"};
 const {data,error}=await db.from("orders").insert(order).select("id").single();
 if(error){out.className="error";out.textContent="অর্ডার জমা হয়নি: "+error.message;return;}
 out.className="success";out.textContent=`অর্ডার জমা হয়েছে! আপনার অর্ডার নম্বর: ${data.id}। নম্বরটি সংরক্ষণ করুন।`;
 e.target.reset();selected=null;$("selected-product").value="";
});
loadProducts();