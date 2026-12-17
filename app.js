const API="https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=30&page=1&sparkline=false&price_change_percentage=24h";
const $=s=>document.querySelector(s);
let coins=[],filter="all",query="",favorites=JSON.parse(localStorage.getItem("cryptiq-favs")||"[]");
const money=n=>{if(n==null)return "—";return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:n<1?6:2}).format(n)};
const pct=n=>Number(n||0).toFixed(2)+"%";
function render(){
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
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
load();