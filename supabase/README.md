
## Yeni özellikler (features.sql)
- **Kupalar:** Admin panelindeki "Yeni kupa" formuyla 4/8/16 eserlik eleme turnuvası açılır. Her tur bittiğinde `ikilem-advance-tournaments` (dakikada bir) kazananları bir sonraki tura taşır.
- **Paylaşım kartı:** Oy verdikten sonra 1080×1920 hikâye görseli üretilir (tarayıcıda, sunucusuz).
- **Neden seçtiler?:** Oy veren kullanıcı 140 karakterlik not bırakabilir; 3 bildirimle not otomatik gizlenir, admin de gizleyebilir.
- **Uyum oranı, seri, rozetler:** Profil sayfasında hesaplanır (15 rozet; "Öncü" için `my_member_no`).
- **Senin için:** En çok oy verilen kategorilerden henüz oylanmamış düellolar önerilir.

## Yönetim paneli (gizli bağlantı)
- Panel menüde görünmez; adresi `https://<site>/#yonetim`. Yalnızca admin hesabı (tursucuerolcan@gmail.com) açabilir, başkası giriş ekranı görür.
- "Güncel durum": bugünkü/7 günlük/30 günlük tekil ziyaretçi, üyeler, düello ve Türkiye oyları, açık düellolar, kupalar, bekleyen öneriler, incelemedeki oylar, son 14 günün grafiği, en çok oy alan düellolar ve konu liderleri.
- Ziyaretçi sayımı `stats.sql` içindeki `site_visits` tablosu ve `track_visit` fonksiyonuyla yapılır. Her tarayıcıya rastgele bir kimlik verilir, kişisel veri tutulmaz, aynı tarayıcı günde bir kez sayılır.
