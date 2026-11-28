// Supabase bağlantısı. Bu anahtar "publishable" (herkese açık) anahtardır;
// veriler satır düzeyi güvenlik (RLS) kurallarıyla korunur.
window.IKILEM_CFG = {
  demo: false,
  url: 'https://pudvhutasugdkwsklnlc.supabase.co',
  key: 'sb_publishable_GFP_fz5EM1spzcPwJuTBHg_oaUTP0S4',
  // Bot koruması: Cloudflare Turnstile site key (README'de nasıl alınacağı yazıyor)
  turnstile: '0x4AAAAAAGXA0Sj7wv1pKhmC',
  // Bildirimler: VAPID açık anahtarı (gizli olanı sunucuda)
  vapid: 'BKJ7kYPWXwoEQWC4mRZP0wznS6oXxOeIOnPzIMoiWc8pAhfFyyuFatxzUOcsN8OAMz5cvL2d-7BUemmNv0aAyZ8',
  // Gizlilik sayfasındaki iletişim adresi; aynı adresle üye olan hesap önizlemede yönetici sayılır
  contact: 'tursucuerolcan@gmail.com'
};
