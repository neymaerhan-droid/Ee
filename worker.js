// Redeploy: refresh Worker runtime configuration
const cors = {
  "Access-Control-Allow-Origin": "https://neymaerhan-droid.github.io",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Vary": "Origin"
};
const json = (data, status=200) => new Response(JSON.stringify(data), {
  status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
});
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (origin !== "https://neymaerhan-droid.github.io") return new Response("Forbidden", {status:403});
    if (request.method === "OPTIONS") return new Response(null, {headers:cors});
    if (request.method !== "POST") return json({error:"POST required"},405);
    if (!env.GEMINI_API_KEY) return json({error:"Sunucu AI anahtarı yapılandırılmamış."},503);
    try {
      const body = await request.json();
      if (!Array.isArray(body.coins) || body.coins.length < 1 || body.coins.length > 20) return json({error:"Geçersiz piyasa verisi."},400);
      const clean = body.coins.map(c => ({
        name:String(c.name||"").slice(0,40), symbol:String(c.symbol||"").slice(0,12),
        price_usd:Number(c.price_usd), change_24h_pct:Number(c.change_24h_pct),
        market_cap_usd:Number(c.market_cap_usd), volume_24h_usd:Number(c.volume_24h_usd), rank:Number(c.rank)
      })).filter(c => c.name && Number.isFinite(c.price_usd) && Number.isFinite(c.change_24h_pct));
      if (!clean.length) return json({error:"Analiz edilecek geçerli veri yok."},400);
      const prompt = "Sen temkinli bir kripto piyasa analistisin. Aşağıdaki halka açık piyasa verilerini Türkçe yorumla. Yalnızca veriden çıkarılabilen sonuçları yaz; geleceği kesinmiş gibi anlatma. Şu başlıkları kullan: GENEL TABLO, ÖNE ÇIKANLAR, RİSKLER, TAKİP EDİLECEKLER. Al/sat emri verme, hedef fiyat uydurma, veri olmayan teknik indikatörlerden söz etme. 180 kelimeyi aşma. Veriler USD fiyat, 24 saat değişim, piyasa değeri ve hacim içerir.\n\n"+JSON.stringify(clean);
      const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent", {
        method:"POST",
        headers:{"Content-Type":"application/json","x-goog-api-key":env.GEMINI_API_KEY},
        body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{temperature:0.3,maxOutputTokens:600}})
      });
      const result = await upstream.json();
      if (!upstream.ok) return json({error:result.error?.message || "Gemini API isteği başarısız."},502);
      const analysis = result.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("\n").trim();
      if (!analysis) return json({error:"AI boş yanıt verdi."},502);
      return json({analysis});
    } catch (e) {
      return json({error:"İstek işlenemedi. JSON ve API ayarlarını kontrol et."},400);
    }
  }
};