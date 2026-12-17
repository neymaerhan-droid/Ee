# CRYPTIQ

Android uyumlu, ücretsiz kripto piyasası takip uygulaması.

## Özellikler
- Piyasa fiyatları ve 24 saatlik değişimler
- Coin arama ve favorilere ekleme
- Kazananlar ve kaybedenler filtreleri
- Mobil ekrana eklenebilir PWA yapısı

## Güvenlik
Bu uygulama alım-satım yapmaz, cüzdan bağlamaz ve özel anahtar ya da kurtarma kelimesi istemez. Piyasa verileri herkese açık kaynaklardan alınır.

## Kurulum
GitHub deposunda Settings → Pages → Deploy from a branch → `main` → `/ (root)` seçerek GitHub Pages'i etkinleştirin. Ardından yayınlanan adresi Android Chrome'da açıp menüden Ana ekrana ekle seçeneğini kullanın.

> Not: İlk sürümdeki piyasa özeti kural tabanlıdır; gerçek bir yapay zekâ modeliyle bağlantı içermez.


## Gerçek AI analizi (Gemini + Cloudflare Worker)

GitHub Pages API anahtarlarını gizleyemediği için Gemini anahtarı tarayıcı koduna konulmaz. Güvenli bağlantı için `worker.js` dosyasını Cloudflare Workers'a ayrı bir Worker olarak dağıt:

1. Cloudflare hesabında **Workers & Pages → Create → Worker** bölümünden Worker oluştur.
2. `worker.js` içeriğini Worker editörüne yapıştır ve Deploy et.
3. Worker → **Settings → Variables and Secrets → Add → Secret** yoluyla `GEMINI_API_KEY` adında gizli değişken ekle. Değer olarak Google AI Studio'dan oluşturduğun Gemini API anahtarını gir.
4. Worker URL'sini `app.js` içindeki `AI_ENDPOINT` satırına yaz. Örnek: `https://cryptiq-ai.kullanici.workers.dev/analyze`
5. `app.js` değişikliğini GitHub'a gönder. Pages yeniden yayınlandığında AI analizi kullanılabilir.

Gemini API ücretsiz erişimi her hesap/proje için garanti değildir; AI Studio'da erişim ve kota durumunu kontrol et. Cloudflare anahtarın gizli kalmasını sağlar. API kullanımı sağlayıcının kota ve fiyat koşullarına tabidir.
