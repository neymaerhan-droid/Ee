const API="https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=30&page=1&sparkline=false&price_change_percentage=24h";
// Set this to the URL of your deployed Cloudflare Worker. Never put the Gemini key here.
const AI_ENDPOINT="https://YOUR-WORKER-NAME.YOUR-SUBDOMAIN.workers.dev/analyze";
const $=s=>document.querySelector(s);
let coins=[],filter="all",query="",favorites=JSON.parse(localStorage.getItem("cryptiq-favs")||"[]");
const money=n=>{if(n==null)return "—";return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:n<1?6:2}).format(n)};
const pct=n=>Number(n||0).toFixed(2)+"%";
function render(){
 $("#ai-analyze").disabled=coins.length===0;
 $("#ai-analyze").textContent="Piyasayı yapay zekâya analiz ettir";
 const list=coins.filter(c=>(filter==="all"||(filter==="gainers"&&c.price_change_percentage_24h>=0)||(filter==="losers"&&c.price_change_percentage_24h<0)||(filter==="favorites"&&favorites.includes(c.id)))&&(c.name.toLowerCase().includes(query)||c.symbol.toLowerCase().includes(query)));
 $("#coin-list").innerHTML=list.length?list.map(c=>{const up=(c.price_change_percentage_24h||0)>=0;return `<article class="coin-row"><div class="coin-info"><img src="${c.image}" alt="" loading="lazy"><div><div class="coin-name">${c.name}</div><div class="coin-symbol">${c.symbol.toUpperCase()} · #${c.market_cap_rank||"—"}</div></div></div><div class="price-wrap"><div><div class="coin-price">${money(c.current_price)}</div><div class="coin-change ${up?"positive":"negative"}">${up?"▲":"▼"} ${pct(c.price_change_percentage_24h)}</div></div><button class="fav ${favorites.includes(c.id)?"on":""}" data-fav="${c.id}" aria-label="Favori">${favorites.includes(c.id)?"★":"☆"}</button></div></article>`}).join(""):'<div class="empty">Bu filtrede varlık bulunamadı.</div>';
 $("#asset-count").textContent=coins.length;$("#up-count").textContent=coins.filter(c=>(c.price_change_percentage_24h||0)>=0).length;$("#down-count").textContent=coins.filter(c=>(c.price_change_percentage_24h||0)<0).length;
 const ups=coins.filter(c=>(c.price_change_percentage_24h||0)>0).length,downs=coins.length-ups;
 $("#insight").textContent=coins.length?ups>downs?"İzlenen varlıkların çoğu son 24 saatte pozitif bölgede. Yükselişin geniş tabana yayılıp yayılmadığını ve hacmi ayrıca kontrol et.":downs>ups?"İzlenen varlıkların çoğu son 24 saatte negatif bölgede. Ani karar vermeden volatiliteyi ve genel piyasa yönünü değerlendir.":"Piyasada yükselen ve düşen varlık sayısı birbirine yakın. Net bir yön oluşmuş görünmüyor.":"Veri bekleniyor.";
}
async function load(){
 $("#refresh").textContent="…";$("#updated").textContent="Güncelleniyor";
 try{const r=await fetch(API,{headers:{accept:"application/json"}});if(!r.ok)throw Error(r.status===429?"API istek sınırı doldu. Biraz sonra tekrar dene.":"Piyasa verisi alınamadı ("+r.status+").");coins=await r.json();render();$("#updated").textContent="Son güncelleme "+new Date().toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"});}
 catch(e){$("#updated").textContent="Bağlantı sorunu";$("#coin-list").innerHTML='<div class="loading error">'+e.message+'<br><br>Yenile düğmesini kullanabilirsin.</div>';$("#insight").textContent="Piyasa verisi şu anda alınamıyor.";}
 finally{$("#refresh").textContent="↻";}
}
$("#search").addEventListener("input",e=>{query=e.target.value.trim().toLowerCase();render()});
document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render()}));
$("#coin-list").addEventListener("click",e=>{const b=e.target.closest("[data-fav]");if(!b)return;const id=b.dataset.fav;favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];localStorage.setItem("cryptiq-favs",JSON.stringify(favorites));render()});
$("#refresh").addEventListener("click",load);
$("#ai-analyze").addEventListener("click",analyzeMarket);
async function analyzeMarket(){
 const button=$("#ai-analyze"),out=$("#ai-result");
 if(!coins.length)return;
 button.disabled=true;button.textContent="Analiz hazırlanıyor…";out.textContent="Piyasa verileri Gemini modeline gönderiliyor.";
 try{
  const snapshot=coins.slice(0,20).map(c=>({name:c.name,symbol:c.symbol.toUpperCase(),price_usd:c.current_price,change_24h_pct:c.price_change_percentage_24h,market_cap_usd:c.market_cap,volume_24h_usd:c.total_volume,rank:c.market_cap_rank}));
  const response=await fetch(AI_ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({coins:snapshot})});
  const data=await response.json();if(!response.ok)throw Error(data.error||"AI servisine ulaşılamadı ("+response.status+").");
  out.textContent=data.analysis||"Model yanıtı boş döndü.";
 }catch(error){out.textContent=error.message.includes("Failed to fetch")?"AI bağlantısı kurulamadı. Worker henüz kurulmamış veya AI_ENDPOINT ayarlanmamış olabilir.":error.message;}
 finally{button.disabled=false;button.textContent="Yeniden analiz et";}
}
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
load();