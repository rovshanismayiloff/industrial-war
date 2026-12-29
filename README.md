# Industrial War Online v0.3 — Open World Multiplayer

## Daxildir
- 8 oyunçuya qədər otaq sistemi və otaq kodu
- PC və telefon brauzer idarəetməsi
- Böyük sənaye şəhəri: anbarlar, konteynerlər, tanklar, yollar və nəqliyyat
- Sadə AI patrul botları
- Enerji nüvəsi toplama missiyası və xal
- Avtomobilə minmə/düşmə prototipi
- Oyunçular arasında qeyri-letal, fantastik enerji-tag xalı
- Socket.IO real vaxt mövqe sinxronizasiyası

## Lokal başlatmaq
Node.js 18+ quraşdırın, qovluqda:
1. `npm install`
2. `npm start`
3. `http://localhost:3000` açın.

## Pulsuz onlayn yerləşdirmə
Layihəni GitHub-a push edin. Render-də New > Web Service seçin, repository-ni qoşun:
- Build command: `npm install`
- Start command: `npm start`
- Free instance seçin.
Deploy bitdikdən sonra HTTPS linkini hər iki oyunçu açır. Birinci otaq yaradır, kodu ikinci oyunçuya verir.

## Məhdudiyyətlər
Bu, erkən prototipdir, tam hazır oyun deyil. Pulsuz hostinqdə yuxu/oyanma gecikməsi və resurs limitləri ola bilər. AI patrullar ilkin sadə hərəkət alqoritmidir; tam strategiya, toqquşma fizikası, balans, anti-cheat, davamlı yaddaş və performans optimizasiyası sonrakı mərhələlərdə əlavə olunmalıdır. Atəş effekti real silah simulyasiyası deyil, fantastik enerji-tag mexanikasıdır.
