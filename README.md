# İkilem

İki eser, sınırlı süre: film, dizi, kitap, şiir, şair ve şarkı düelloları. Üyeler oy verir ve düello önerir, admin düello açar. Sonuçlar Elo puanıyla lider tablolarına yansır.

## Dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `index.html` | Sayfa iskeleti |
| `style.css` | Tasarım (açık ve koyu tema) |
| `app.js` | Uygulama: üyelik, oylama, liderler, öneri, admin paneli |
| `config.js` | Supabase adresi ve herkese açık anahtar (`demo: true` yaparsan sunucusuz önizleme açılır) |
| `seed-data.js` | Başlangıç eserleri, Türkiye konuları ve önizleme verileri |
| `tr-map.js` | 81 ilin sadeleştirilmiş harita çizimleri (plaka koduna göre) |
| `supabase/schema.sql` | Veritabanı şeması, güvenlik kuralları, Elo fonksiyonları (zaten uygulandı) |
| `supabase/seed.sql` | İlk 33 eser ve 8 düello (zaten yüklendi) |
| `supabase/national.sql` | Türkiye oylaması: konular, adaylar, şehir, koruma katmanları (zaten uygulandı) |
| `supabase/national-seed.sql` | İlk Türkiye konuları (zaten yüklendi) |
| `supabase/seed-2.sql`, `seed-3.sql` | Oyun, yabancı dizi/film, Yazar kategorisi; toplam 160 eser, 66 düello, 10 konuda 187 aday (zaten yüklendi) |
| `supabase/content.py`, `gen.py` | İçeriğin kaynak listesi; yeni eser eklemek için buraya yazıp `python3 gen.py` ile SQL üretilebilir |

Derleme adımı yok. Dosyaları olduğu gibi herhangi bir statik sunucuya koymak yeterli.

## Yayına alma (GitHub Pages)

1. Yeni bir GitHub deposu aç ve bu klasördeki dosyaları yükle.
2. Settings → Pages → Branch: `main` / root → Save.
3. Site adresin `https://KULLANICI.github.io/DEPO/` olur.
4. **Supabase panelinde** Authentication → URL Configuration:
   - **Site URL**: site adresin
   - **Redirect URLs**: aynı adresi ekle

   Bunu yapmazsan doğrulama e-postasındaki bağlantı yanlış adrese gider.

## Üyelik

- Kayıt e-posta ve şifreyle yapılır, kullanıcı adı formdan alınır.
- Supabase varsayılan olarak e-posta doğrulaması ister. Ücretsiz plandaki hazır e-posta servisi saatte birkaç e-postayla sınırlıdır. Gerçek kullanıcılar gelmeden önce Authentication → SMTP Settings'ten kendi e-posta servisini bağla (Resend, Brevo vb.).
- `tursucuerolcan@gmail.com` ile kaydolan hesap otomatik olarak **admin** olur. Başka bir hesabı admin yapmak için SQL Editor'da şunu çalıştır:
  `update profiles set is_admin = true where username = 'kullanici_adi';`

## Nasıl çalışıyor

- **Oy**: Her üye her düelloya bir kez oy verebilir. Bu kural veritabanında da zorunlu tutulur. Kapalı düelloya oy verilemez.
- **Süre**: `pg_cron` her dakika süresi dolan düelloları kapatır, kazananı belirler ve Elo puanlarını günceller (K = 32).
- **Güvenlik**: Bütün tablolarda satır düzeyi güvenlik (RLS) açık. Eser ve düello ekleme yetkisi sadece adminde. Üyeler sadece kendi oylarını ve önerilerini görür.
- **Görseller**: Admin panelinde eser eklerken `https://` ile başlayan bir görsel adresi verilebilir. Görsel yoksa baş harflerden oluşan ince bir renkli şerit gösterilir.

## Türkiye oylaması ve manipülasyon koruması

- **Tek oy, tek değişiklik:** Her üyenin her konuda bir oyu var ve bunu bir kez değiştirebilir. Oylar sadece `cast_vote` fonksiyonu üzerinden yazılabilir; tabloya doğrudan yazma kapalı.
- **Şehir:** Oy vermeden önce seçilir ve yılda bir değiştirilebilir. Oy, verildiği andaki şehre yazılır.
- **Yeni hesap bekletmesi:** Hesap 24 saatten yeniyse oyu kaydedilir ama sonuçlara henüz girmez. Süre `app_settings.min_account_age_hours` alanından değiştirilebilir.
- **Karantina:** Her 5 dakikada bir tarama yapılır. Aynı ağdan (IP'nin ilk blokları, tek yönlü özet; tam IP saklanmaz) aynı konuya bir saatte 10'dan fazla oy gelirse bu oylar karantinaya alınır ve sayılmaz. Admin panelinden "Say" ya da "İptal et" ile karara bağlanır. Eşikler `app_settings` tablosunda. Mobil operatörlerde çok kişi aynı IP'yi paylaşabildiği için trafik büyüyünce eşiği yükseltmek gerekebilir.
- **Bot koruması (Cloudflare Turnstile):** Kod hazır, açmak için:
  1. Cloudflare'de ücretsiz bir Turnstile sitesi oluştur, *site key* ve *secret key* al.
  2. Supabase → Authentication → Attack Protection → Captcha: Turnstile'ı seç ve *secret key*'i gir.
  3. `config.js` içine `turnstile: 'SITE_KEY'` ekle.
- **SMS doğrulaması:** Altyapısı hazır (`profiles.phone_verified`, `app_settings.require_phone`). Bir SMS sağlayıcısı bağlandıktan sonra `require_phone` açılırsa telefonunu doğrulamamış hesaplar oy veremez.
- **KVKK:** Telefon numarası toplanmaya başlarsa aydınlatma metni ve açık rıza metni gerekir.

## Kart düzeni

Her kartta tanıtım yazısı var. Şiir ve şairlerde örnek dize, şarkılarda nakarat, şair, yazar ve müzisyenlerde öne çıkan eserleri de görünür. Admin panelinde yeni eser eklerken bu alanlar da doldurulur.

## Görseller

Admin panelindeki **Görseller** kutusundan otomatik görsel bulunur. **Eksik görselleri bul** butonu görseli olmayan bütün eserleri ve adayları tarar. Yeni eser eklerken **Bul** butonu da var.

| Tür | Kaynak | Anahtar |
|---|---|---|
| Yerli ve yabancı film, dizi | TMDB | Gerekli. themoviedb.org'da ücretsiz hesap → Settings → API → API Key |
| Kitap | Open Library | Gerekmez |
| Oyun | RAWG | Gerekli. rawg.io/apidocs adresinden ücretsiz alınır |
| Şair, müzisyen, yemek, tatlı | Wikimedia Commons: sadece serbest lisanslı (CC, kamu malı) fotoğraflar; fotoğrafçı ve lisans görselin altında yazar | Gerekmez |

Anahtarlar sadece admin tarayıcısında saklanır, sitenin kodunda yer almaz. TMDB ve RAWG ticari olmayan kullanımda ücretsizdir; site para kazanmaya başlarsa lisans koşullarına tekrar bakılmalı. TMDB kaynak belirtilmesini istediği için alt bilgide bu not yer alıyor.

## Sonraki adımlar

- Film, dizi ve kitap için afiş ve kapakları otomatik getirmek: film ve dizide TMDB API (ücretsiz API anahtarı gerekir, kaynak belirtilmeli), kitapta Open Library Covers.
- Telifi süren şiir ve şarkı sözleri için kısa alıntıyla sınırlı kalmak ya da izin almak (şarkı sözlerinde MESAM/MSG ve yayıncı).
- Kullanıcı adı değiştirme ve profil sayfası, düello paylaşım bağlantısı, Google ile giriş.
