// İkilem uygulaması. config.js içinde demo:true ise veriler tarayıcıda tutulur (önizleme),
// değilse Supabase'e bağlanır (üyelik, oylar, düellolar, öneriler).
{
const CFG = window.IKILEM_CFG || { demo: true };
const URLH = location.hash + location.search, RECOVERY = /type=recovery/.test(URLH), LINKERR = /error_code=([a-z_]+)/.exec(URLH);
let SEED = window.IKILEM_SEED; // önizleme verisi; yalnızca demo modunda yüklenir
const CATS = { brans: 'Spor dalı', tkulup: 'Yerli kulüp', ykulup: 'Yabancı kulüp', milli: 'Milli takım', lig: 'Futbol ligi', film: 'Yerli film', yfilm: 'Yabancı film', dizi: 'Yerli dizi', ydizi: 'Yabancı dizi', oyun: 'PC/konsol oyunu', moyun: 'Mobil oyun', masa: 'Masa oyunu', kitap: 'Yerli roman', ykitap: 'Yabancı roman', yazar: 'Yazar', siir: 'Şiir', sair: 'Şair', sarki: 'Yerli şarkı', ysarki: 'Yabancı şarkı', sanatci: 'Yerli sanatçı', ysanatci: 'Yabancı sanatçı', yemek: 'Yemek', tatli: 'Tatlı', telefon: 'Telefon', bilgisayar: 'Bilgisayar', televizyon: 'Televizyon', beyazesya: 'Beyaz eşya', otomotiv: 'Otomotiv', atistirmalik: 'Abur cubur', icecek: 'İçecek markası', gida: 'Gıda markası', mesrubat: 'İçecek', fastfood: 'Fast food', kahve: 'Kahve', spor: 'Spor', giyim: 'Giyim' };
const KIND = { brans: 'person', tkulup: 'brand', ykulup: 'brand', milli: 'person', lig: 'brand', film: 'movie', yfilm: 'movie', dizi: 'tv', ydizi: 'tv', kitap: 'book', ykitap: 'book', oyun: 'game', moyun: 'game', masa: 'board', sair: 'person', yazar: 'person', sanatci: 'person', ysanatci: 'person', sarki: 'song', ysarki: 'song', siir: 'by', yemek: 'food', tatli: 'food', mesrubat: 'food', telefon: 'brand', bilgisayar: 'brand', televizyon: 'brand', beyazesya: 'brand', otomotiv: 'brand', atistirmalik: 'brand', icecek: 'brand', gida: 'brand', fastfood: 'brand', kahve: 'brand', spor: 'brand', giyim: 'brand' };
const TALL = { film: 1, yfilm: 1, dizi: 1, ydizi: 1, kitap: 1, ykitap: 1, sair: 1, yazar: 1, sanatci: 1 };
const LEVELS = [['Çaylak', 0], ['Meraklı', 50], ['Takipçi', 200], ['Eleştirmen', 600], ['Usta', 1500], ['Efsane', 4000]];
const PERKS = [[50, 'Düello önerebilirsin'], [600, 'Sıralamada Eleştirmen unvanı'], [1500, 'Türkiye oyunu iki kez değiştirebilirsin'], [4000, 'Efsane unvanı ve liderlikte altın çerçeve']];
const lvl = p => { p = +p || 0; let i = 0; while (i + 1 < LEVELS.length && p >= LEVELS[i + 1][1]) i++; const nx = LEVELS[i + 1]; return { i, name: LEVELS[i][0], min: LEVELS[i][1], next: nx ? nx[1] : null, nextName: nx ? nx[0] : null, pct: nx ? Math.round((p - LEVELS[i][1]) * 100 / (nx[1] - LEVELS[i][1])) : 100 }; };
const chLim = me => (me && (+me.points || 0) >= 1500) ? 2 : 1;
const todayKey = () => { const d = new Date(Date.now() + 3 * HR0); return d.toISOString().slice(0, 10).replace(/-/g, ''); };
const HR0 = 36e5;
const HR = 36e5, VIEWS = ['duello', 'turkiye', 'liderler', 'profil', 'yonetim', 'gizlilik'];
document.addEventListener('DOMContentLoaded', () => { const a = document.getElementById('contactLink'); if (a && CFG.contact) a.href = 'mailto:' + CFG.contact; });
{ const a = document.getElementById('contactLink'); if (a && CFG.contact) a.href = 'mailto:' + CFG.contact; }
const AGE_H = 2;
const countAt = created => { const t = new Date(Date.parse(created) + AGE_H * 36e5), now = new Date(), hm = t.toLocaleTimeString('tr', { hour: '2-digit', minute: '2-digit' }); const same = (a, b) => a.toDateString() === b.toDateString(); const tm = new Date(now.getTime() + 864e5); return same(t, now) ? `bugün ${hm}` : same(t, tm) ? `yarın ${hm}` : `${t.toLocaleDateString('tr', { day: 'numeric', month: 'long' })} ${hm}`; };
const isDemoAdmin = (email, username) => (CFG.contact && lc(email) === lc(CFG.contact)) || lc(username || '') === 'admin';
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lc = s => String(s).toLocaleLowerCase('tr');
const ini = t => String(t).replace(/[^\p{L}\p{N}\s]/gu, '').split(/\s+/).filter(x => x && !['ve', 'ile', 'de', 'da', 'ki'].includes(lc(x))).slice(0, 2).map(x => x[0]).join('').toLocaleUpperCase('tr');
const ERR = [[/Error sending/i, 'E-posta şu an gönderilemedi. Biraz sonra tekrar dene.'], [/Database error saving new user/i, 'Bu kullanıcı adı kabul edilmedi: uygunsuz bir ifade içeriyor olabilir. Başka bir ad dene.'], [/captcha/i, 'Güvenlik doğrulaması başarısız oldu. Kutucuğu yeniden onaylayıp tekrar dene.'], [/rate limit|too many/i, 'Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.'], [/Invalid login/i, 'E-posta ya da şifre hatalı.'], [/already registered|already been registered/i, 'Bu e-posta zaten kayıtlı.'], [/not confirmed/i, 'E-postanı henüz doğrulamadın. Gelen kutuna bak.'], [/votes_pkey|duplicate key value.*votes/i, 'Bu düelloya zaten oy verdin.'], [/oylamaya kapal/i, 'Bu düello oylamaya kapandı.'], [/Password should be|at least [68]/i, 'Şifre en az 8 karakter olmalı.'], [/rate limit|too many/i, 'Çok fazla deneme yapıldı, biraz sonra tekrar dene.'], [/works_cat_title/i, 'Bu kategoride aynı isimde bir eser zaten var.'], [/valid email|invalid format|email address/i, 'Geçerli bir e-posta yaz.'], [/Failed to fetch|NetworkError/i, 'Bağlantı kurulamadı. İnternetini kontrol et.'], [/Yetki yok|row-level security/i, 'Bu işlem için yetkin yok.'], [/captcha/i, 'Bot doğrulamasını tamamla.']];
const tr = m => { for (const [r, t] of ERR) if (r.test(m)) return t; return m || 'Bir şeyler ters gitti.'; };
const fmt = ms => { if (ms <= 0) return 'Sonuçlanıyor…'; const s = Math.floor(ms / 1e3), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return d ? `${d} gün ${h} saat kaldı` : h ? `${h} saat ${m} dk kaldı` : `${m}:${String(x).padStart(2, '0')} kaldı`; };
let capTok = null, capId = null;
const IP = {
  all: '<rect x="2.5" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="9" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="2.5" y="9" width="4.5" height="4.5" rx="1"/><rect x="9" y="9" width="4.5" height="4.5" rx="1"/>',
  movie: '<rect x="2" y="3" width="12" height="10" rx="2"/><path d="M7 6l3 2-3 2z"/>',
  tv: '<rect x="2" y="4.5" width="12" height="8.5" rx="1.5"/><path d="M5.5 1.8L8 4.3l2.5-2.5"/>',
  book: '<path d="M2.5 3.5H6A2 2 0 0 1 8 5.5v8a1.5 1.5 0 0 0-1.5-1.5h-4zM13.5 3.5H10A2 2 0 0 0 8 5.5v8a1.5 1.5 0 0 1 1.5-1.5h4z"/>',
  car: '<path d="M2.5 10.5V8.3l1.4-3.4A1.5 1.5 0 0 1 5.3 4h5.4a1.5 1.5 0 0 1 1.4.9l1.4 3.4v2.2zM2.5 10.5v1.5M13.5 10.5v1.5"/><circle cx="5" cy="10.5" r=".6"/><circle cx="11" cy="10.5" r=".6"/>',
  phone: '<rect x="4.5" y="1.5" width="7" height="13" rx="1.8"/><path d="M7 12.3h2"/>',
  laptop: '<rect x="3" y="3" width="10" height="7" rx="1"/><path d="M1.5 12.5h13"/>',
  washer: '<rect x="2.5" y="1.5" width="11" height="13" rx="1.5"/><circle cx="8" cy="9" r="3"/><path d="M4.5 4h1.5"/>',
  brand: '<path d="M2 8.6V2.5h6.1l6 6-6.1 6.1z"/><circle cx="5.3" cy="5.3" r="1"/>',
  dice: '<rect x="2" y="2" width="12" height="12" rx="3"/><path d="M5.5 5.5h.01M10.5 5.5h.01M8 8h.01M5.5 10.5h.01M10.5 10.5h.01"/>',
  game: '<rect x="1.5" y="5" width="13" height="7" rx="3.5"/><path d="M5 7.3v2.4M3.8 8.5h2.4M10.5 8h.01M12 9.3h.01"/>',
  verse: '<path d="M13.5 2.5c-5 .5-8.5 4-9.5 9.5M4 12l-1.5 1.5M5.5 9.5c2.5 0 5-1 6.5-3.5"/>',
  person: '<circle cx="8" cy="5.5" r="2.5"/><path d="M3 14c.6-2.6 2.6-4 5-4s4.4 1.4 5 4"/>',
  song: '<path d="M6 12V3.6l7-1.6v8.2"/><circle cx="4.5" cy="12" r="1.7"/><circle cx="11.5" cy="10.2" r="1.7"/>',
  food: '<path d="M4 2v4.5a2 2 0 0 0 4 0V2M6 6.5V14M11.5 14V2c1.6.8 2.4 2.5 2.4 5h-2.4"/>',
  ball: '<circle cx="8" cy="8" r="5.5"/><path d="M8 5.2l2.2 1.6-.8 2.6H6.6l-.8-2.6zM8 2.5v2.7M10.2 6.8l2.9-.9M9.4 9.4l1.6 2.6M6.6 9.4 5 12M5.8 6.8l-2.9-.9"/>',
  cup: '<path d="M5 2.5h6v3a3 3 0 0 1-6 0zM5 3.5H3a2 2 0 0 0 2 2.5M11 3.5h2a2 2 0 0 1-2 2.5M8 8.5v3M5.5 13.5h5"/>',
  share: '<path d="M8 10V2.5M5 5.5l3-3 3 3M3.5 9v4.5h9V9"/>',
  chat: '<path d="M2.5 3h11v7.5h-6.5l-3 2.5v-2.5h-1.5z"/>',
  flame: '<path d="M8 14c-2.5 0-4-1.7-4-3.8 0-2.6 2.3-3.7 2.5-6.7C8.6 4.8 9.5 6.5 9.5 8c.7-.4 1.1-1.1 1.2-1.9 1.1 1 1.3 2.3 1.3 3.6C12 12.2 10.5 14 8 14z"/>',
  medal: '<circle cx="8" cy="10" r="3.5"/><path d="M5.3 7.3L3.5 2h3l1.5 3.5L9.5 2h3l-1.8 5.3"/>',
  mic: '<rect x="6" y="1.5" width="4" height="8" rx="2"/><path d="M3.5 7.5a4.5 4.5 0 0 0 9 0M8 12v2.5"/>',
  pen: '<path d="M11 2.5l2.5 2.5L6 12.5H3.5V10zM9.5 4l2.5 2.5"/>',
  sun: '<circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1"/>',
  moon: '<path d="M13.5 9.5A5.5 5.5 0 0 1 6.5 2.5a5.5 5.5 0 1 0 7 7z"/>',
  eye: '<path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/>',
  heart: '<path d="M8 13.5S2.5 10.2 2.5 6.3A2.8 2.8 0 0 1 8 5a2.8 2.8 0 0 1 5.5 1.3C13.5 10.2 8 13.5 8 13.5z"/>',
  crown: '<path d="M2.5 5l2.8 2.6L8 3.5l2.7 4.1L13.5 5l-1.2 7H3.7z"/><path d="M4 13.5h8"/>',
  rocket: '<path d="M9.5 2.5c2.5.3 3.7 1.5 4 4L9 11 5 7z"/><path d="M5 7L3 7.5 2 10l2.5-.5M9 11l-.5 2-2.5 1 .5-2.5"/><circle cx="10" cy="6" r="1"/>',
  coffee: '<path d="M3 6h8v3.5A3.5 3.5 0 0 1 7.5 13h-1A3.5 3.5 0 0 1 3 9.5z"/><path d="M11 7h1a1.5 1.5 0 0 1 0 3h-1M5.5 2.5v1.5M8 2.5v1.5"/>',
  pizza: '<path d="M8 14L2.5 4a10 10 0 0 1 11 0z"/><circle cx="7" cy="6.5" r=".8"/><circle cx="9.5" cy="8.5" r=".8"/>',
  plus: '<path d="M8 3.5v9M3.5 8h9"/>',
  pin: '<path d="M8 14.5s-4.5-4-4.5-7.5a4.5 4.5 0 0 1 9 0c0 3.5-4.5 7.5-4.5 7.5z"/><circle cx="8" cy="7" r="1.6"/>',
  zoom: '<path d="M9.5 2.5h4v4M13.5 2.5L9 7M6.5 13.5h-4v-4M2.5 13.5L7 9"/>',
  bell: '<path d="M4 11.5V7.5a4 4 0 0 1 8 0v4l1.2 1.5H2.8z"/><path d="M6.5 14.2a1.6 1.6 0 0 0 3 0"/>',
  ok: '<path d="M3.5 8.5l3 3 6-6.5"/>',
  no: '<path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/>',
  star: '<path d="M8 1.8l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6z"/>',
  target: '<circle cx="8" cy="8" r="6"/><circle cx="8" cy="8" r="3"/><circle cx="8" cy="8" r=".6"/>',
  lock: '<rect x="3.5" y="7" width="9" height="7" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/>',
  mail: '<rect x="2" y="3.5" width="12" height="9" rx="1.5"/><path d="M2.5 4.5L8 9l5.5-4.5"/>',
  other: '<circle cx="8" cy="8" r="5.5"/>'
};
const CICON = { brans: 'ball', tkulup: 'ball', ykulup: 'ball', milli: 'ball', lig: 'cup', film: 'movie', yfilm: 'movie', dizi: 'tv', ydizi: 'tv', oyun: 'game', moyun: 'phone', masa: 'dice', kitap: 'book', ykitap: 'book', siir: 'verse', sair: 'person', yazar: 'pen', sarki: 'song', ysarki: 'song', sanatci: 'mic', ysanatci: 'mic', yemek: 'food', tatli: 'food', mesrubat: 'food', telefon: 'phone', bilgisayar: 'laptop', televizyon: 'tv', beyazesya: 'washer', otomotiv: 'car', atistirmalik: 'food', icecek: 'brand', gida: 'brand', fastfood: 'food', kahve: 'brand', spor: 'brand', giyim: 'brand' };
const ico = k => `<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IP[k] || IP.other}</svg>`;
const GROUPS = [
  { k: 'ekran', l: 'Film/Dizi', cats: ['film', 'yfilm', 'dizi', 'ydizi'], tp: ['dizi', 'film', 'ydizi', 'yfilm'] },
  { k: 'edebiyat', l: 'Edebiyat', cats: ['kitap', 'ykitap', 'yazar', 'siir', 'sair'], tp: ['kitap', 'ykitap', 'yazar', 'sair', 'siir'] },
  { k: 'muzik', l: 'Müzik', cats: ['sarki', 'ysarki', 'sanatci', 'ysanatci'], tp: ['sanatci', 'ysanatci', 'sarki', 'ysarki'] },
  { k: 'oyun', l: 'Oyun', cats: ['oyun', 'moyun', 'masa'], tp: ['oyun', 'moyun', 'masa'] },
  { k: 'lezzet', l: 'Yeme/İçme', cats: ['yemek', 'tatli', 'atistirmalik', 'mesrubat'], tp: ['yemek', 'tatli', 'atistirmalik', 'mesrubat'] },
  { k: 'sporg', l: 'Spor', cats: ['brans', 'tkulup', 'ykulup', 'milli', 'lig'], tp: ['tkulup', 'ykulup', 'milli', 'lig', 'brans'] },
  { k: 'marka', l: 'Marka', cats: ['telefon', 'bilgisayar', 'televizyon', 'beyazesya', 'otomotiv', 'gida', 'icecek', 'fastfood', 'kahve', 'spor', 'giyim'], tp: ['telefon', 'bilgisayar', 'televizyon', 'beyazesya', 'otomotiv', 'gida', 'icecek', 'fastfood', 'kahve', 'spor', 'giyim'] }
];
const gOfCat = c => GROUPS.find(g => g.cats.includes(c));
const gOfTopic = s => GROUPS.find(g => g.tp.includes(s)) || GROUPS[0];
// İki katmanlı filtre: üstte ekrana sığan grup sekmeleri, altta grubun alt seçenekleri (alt satıra geçer, kaydırma yok)
// Filtre: renkli ana konular + altı çizili alt konu bağlantıları (her konunun kendi rengi var)
const gcol = k => `--gc:var(--g-${esc(k)},var(--ink));--gt:var(--gt-${esc(k)},var(--bg))`;
const filterHtml = (groups, g, subs, s) => `<div class="gchips" role="tablist">${groups.map(x => `<button type="button" role="tab" aria-selected="${x.k === g}" class="gchip ${x.k === g ? 'on' : ''}" style="${gcol(x.k)}" data-g="${esc(x.k)}"><i class="gd" aria-hidden="true"></i>${esc(x.l)}</button>`).join('')}</div>`
  + (subs.length > 1 ? `<div class="slinks" style="${gcol(g)}">${subs.map(x => `<button type="button" class="slink ${String(x.k) === String(s) ? 'on' : ''}" aria-pressed="${String(x.k) === String(s)}" data-s="${esc(x.k)}">${esc(x.l)}</button>`).join('')}</div>` : '');
const catOpts = () => Object.entries(CATS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');

/* ---------- Demo veri katmanı (önizleme) ---------- */
function demoApi() {
  SEED = window.IKILEM_SEED;
  const S = { works: [], duels: [], votes: {}, sugg: [], users: {}, me: null, n: 1, visits: 0 };
  const wk = id => S.works.find(w => w.id === id);
  const byT = t => S.works.find(w => w.title === t);
  const blank = { subtitle: null, description: null, quote: null, quote_label: null, image_url: null, elo: 1500, wins: 0, losses: 0, draws: 0 };
  SEED.works.forEach(w => S.works.push({ ...blank, ...w, id: S.n++ }));
  const mk = (a, b, hrs, feat, va, vb, tr) => { const d = { id: S.n++, work_a: a, work_b: b, ends_at: Date.now() + hrs * HR, status: 'active', featured: !!feat, votes_a: va || 0, votes_b: vb || 0, winner: null, elo_change: null, tournament_id: tr ? tr[0] : null, t_round: tr ? tr[1] : null, t_slot: tr ? tr[2] : null }; S.duels.push(d); return d; };
  S.tours = []; S.reasons = []; S.voteAt = {};
  const advance = tid => {
    const t = S.tours.find(x => x.id === tid); if (!t || t.status !== 'active') return;
    const cur = S.duels.filter(d => d.tournament_id === tid && d.t_round === t.round).sort((x, y) => x.t_slot - y.t_slot);
    if (!cur.length || cur.some(d => d.status === 'active')) return;
    const w = cur.map(d => d.winner || (wk(d.work_b).elo > wk(d.work_a).elo ? d.work_b : d.work_a));
    if (w.length === 1) { t.status = 'done'; t.champion = w[0]; settleCup(t); return; }
    for (let i = 0; i < w.length / 2; i++) mk(w[2 * i], w[2 * i + 1], t.hours_per_round, false, 0, 0, [tid, t.round + 1, i]);
    t.round++;
  };
  S.cupPreds = {}; S.log = [];
  const uById = id => Object.values(S.users).find(u => u.id === id);
  const addPts = (uid, amount, reason, ref, label) => {
    if (S.log.some(l => l.uid === uid && l.reason === reason && l.ref === ref)) return false;
    S.log.unshift({ uid, amount, reason, ref, label: label || null, created_at: new Date().toISOString() });
    const u = uById(uid); if (u) { u.points = (+u.points || 0) + amount; try { localStorage.setItem('ikilem-demo-users', JSON.stringify(S.users)); } catch (e) { } } return true;
  };
  const daily = uid => {
    const r = todayKey(); if (!addPts(uid, 3, 'daily', r)) return;
    let n = 0; const has = k => S.log.some(l => l.uid === uid && l.reason === 'daily' && l.ref === k);
    for (let i = 0; ; i++) { const k = new Date(Date.now() + 3 * HR0 - i * 864e5).toISOString().slice(0, 10).replace(/-/g, ''); if (!has(k)) break; n++; }
    if (n > 0 && n % 7 === 0) addPts(uid, 15, 'streak', r);
  };
  const settle = d => {
    const ks = Object.keys(S.votes).filter(k => k.endsWith('|' + d.id)), tot = d.votes_a + d.votes_b; if (!ks.length || !tot) return;
    const lab = wk(d.work_a).title + ' – ' + wk(d.work_b).title;
    if (!d.winner) { ks.forEach(k => addPts(k.split('|')[0], 2, 'draw', d.id, lab)); return; }
    const side = d.winner === d.work_a ? 'a' : 'b', share = d['votes_' + side] / tot, pts = share < .55 ? 6 : 4;
    ks.filter(k => S.votes[k] === side).forEach(k => addPts(k.split('|')[0], pts, 'win', d.id, lab));
  };
  const settleCup = t => { Object.entries(S.cupPreds).filter(([k]) => k.endsWith('|' + t.id)).forEach(([k, v]) => { const ok2 = v.work_id === t.champion; v.points = ok2 ? 40 : 0; if (ok2) addPts(k.split('|')[0], 40, 'cup', t.id, t.title); }); };
  const close = d => {
    if (d.status !== 'active') return; const A = wk(d.work_a), B = wk(d.work_b);
    const sa = d.votes_a > d.votes_b ? 1 : d.votes_a < d.votes_b ? 0 : .5, ea = 1 / (1 + 10 ** ((B.elo - A.elo) / 400)), ch = Math.round(32 * (sa - ea));
    A.elo += ch; B.elo -= ch;
    if (sa === 1) { A.wins++; B.losses++; d.winner = A.id; } else if (sa === 0) { B.wins++; A.losses++; d.winner = B.id; } else { A.draws++; B.draws++; }
    d.status = 'closed'; d.featured = false; d.elo_change = Math.abs(ch); d.ends_at = Math.min(d.ends_at, Date.now());
    settle(d);
    if (d.tournament_id) advance(d.tournament_id);
  };
  // Önizleme de gerçek site gibi sıfırdan başlar: oy yok, biten düello yok
  const byTC = (t, c) => S.works.find(w => w.title === t && (!c || w.category === c));
  SEED.live.forEach(([a, b, h, f, c]) => mk(byTC(a, c).id, byTC(b, c).id, h, f, 0, 0));
  S.tours.push({ id: 9001, title: 'Yerli Film Kupası', category: 'film', size: 8, round: 1, hours_per_round: 48, status: 'active', champion: null });
  [['Babam ve Oğlum', 'Ayla'], ['Eşkıya', 'Kış Uykusu'], ['Hababam Sınıfı', 'G.O.R.A.'], ['Selvi Boylum Al Yazmalım', 'Vizontele']].forEach(([x, y], i) => mk(byTC(x, 'film').id, byTC(y, 'film').id, 48, false, 0, 0, [9001, 1, i]));
  /* Türkiye geneli (önizleme): şehir başına örnek oy dağılımı */
  const SN = SEED.topics.map((t, i) => ({ id: 1000 + i, slug: t.slug, kind: t.kind, title: t.title, description: t.description, status: 'active', sort: i, candidates: t.candidates.map((c, j) => ({ id: 2000 + i * 100 + j, topic_id: 1000 + i, title: c[0], subtitle: c[1], description: c[3] || null, color: SEED.palette[j % SEED.palette.length], sort: j, home: c[2] || [] })) }));
  let rs = 7; const rnd = () => (rs = rs * 16807 % 2147483647) / 2147483647;
  const POP = { 34: 9, 6: 4, 35: 3, 16: 2.2, 7: 1.9, 42: 1.7, 1: 1.7, 27: 1.6, 31: 1.3, 21: 1.3, 33: 1.4, 41: 1.5, 38: 1.1, 45: 1.1, 63: 1.6, 10: 1 };
  const NAT = {};
  SN.forEach(t => { const base = t.candidates.map(() => .6 + rnd()); NAT[t.id] = {}; for (let city = 1; city <= 81; city++) { const n = Math.round((30 + rnd() * 70) * (POP[city] || .6)); const w = t.candidates.map((c, j) => base[j] * (c.home.includes(city) ? 2.6 : 1) * (.7 + rnd() * .6)), sw = w.reduce((a, b) => a + b, 0); NAT[t.id][city] = {}; t.candidates.forEach((c, j) => { NAT[t.id][city][c.id] = 0; }); } });
  const myNat = {};
  const qT = SN.find(t => t.slug === 'yemek') || SN[0], qC = qT.candidates.find(c => c.title === 'Kuru Fasulye') || qT.candidates[0];
  let quar = [];
  const winOf = (tid, city) => { const o = NAT[tid][city]; let best = null, tot = 0; for (const k in o) { tot += o[k]; if (!best || o[k] > o[best]) best = k; } return best && tot ? { city, candidate_id: +best, votes: o[best], total: tot } : null; };
  const view = d => ({ ...d, a: wk(d.work_a), b: wk(d.work_b), mine: S.me ? S.votes[S.me.id + '|' + d.id] || null : null });
  const wait = v => new Promise(r => setTimeout(() => r(v), 80));
  const getW = (cat, t, sub) => { let w = S.works.find(x => x.category === cat && lc(x.title) === lc(t)); if (!w) { w = { ...blank, id: S.n++, category: cat, title: t, subtitle: sub || null }; S.works.push(w); } return w.id; };
  let cb = () => { };
  try { S.users = JSON.parse(localStorage.getItem('ikilem-demo-users') || '{}') || {}; } catch (e) { S.users = {}; }
  const saveUsers = () => { try { localStorage.setItem('ikilem-demo-users', JSON.stringify(S.users)); } catch (e) { } };
  const keep = e => { try { e ? localStorage.setItem('ikilem-demo-me', lc(e)) : localStorage.removeItem('ikilem-demo-me'); } catch (err) { } };
  const pwHash = async (e, p) => { try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('ikilem-demo|' + lc(e) + '|' + p)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } catch (err) { return 'x'; } };
  return {
    demo: true, me: () => S.me, init: async () => { try { Object.entries(S.users).forEach(([e, u]) => { u.is_admin = isDemoAdmin(e, u.username); u.email = e; }); const e = localStorage.getItem('ikilem-demo-me'); if (e && S.users[e]) S.me = S.users[e]; } catch (err) { } return S.me; }, onAuth: f => { cb = f; },
    signUp: async (email, pw, username) => {
      if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Geçerli bir e-posta yaz.');
      if (pw.length < 8) throw new Error('Şifre en az 8 karakter olmalı.');
      if (S.users[lc(email)]) throw new Error('Bu e-posta bu önizlemede zaten kayıtlı. Giriş yap sekmesini kullan.');
      const u = { id: 'u-' + lc(email), email: lc(email), username: (username || email.split('@')[0]).replace(/[^a-zA-Z0-9_.]/g, '').slice(0, 24) || 'uye', is_admin: isDemoAdmin(email, username), city: null, ph: await pwHash(email, pw) };
      S.users[lc(email)] = u; saveUsers(); S.me = u; keep(email); cb(); return { needsConfirm: false };
    },
    signIn: async (email, pw) => {
      const u = S.users[lc(email)];
      if (!u) throw new Error('Bu önizlemede böyle bir hesap yok. Önizleme hesapları yalnızca bu tarayıcıda tutulur; Üye ol sekmesinden yeni hesap açabilirsin.');
      if (u.ph !== await pwHash(email, pw)) throw new Error('Şifre hatalı.');
      S.me = u; keep(email); cb();
    },
    signOut: async () => { S.me = null; keep(null); cb(); },
    resetPassword: async () => { await wait(); throw new Error('Önizlemede e-posta gönderilmez. Gerçek sitede bu adrese sıfırlama bağlantısı gelir.'); },
    newPassword: async () => { },
    deleteAccount: async () => { const e = Object.keys(S.users).find(k => S.users[k] === S.me); if (e) delete S.users[e]; try { localStorage.setItem('ikilem-demo-users', JSON.stringify(S.users)); } catch (er) { } S.me = null; keep(null); cb(); },
    duels: async st => { const ds = S.duels.filter(d => d.status === st).sort((x, y) => st === 'active' ? x.ends_at - y.ends_at : y.ends_at - x.ends_at); return wait((st === 'closed' ? ds.slice(0, 12) : ds).map(view)); },
    vote: async (id, c) => {
      const d = S.duels.find(x => x.id === id), k = S.me.id + '|' + id;
      if (!d || d.status !== 'active' || d.ends_at <= Date.now()) throw new Error('Bu düello oylamaya kapandı.');
      if (S.votes[k]) throw new Error('Bu düelloya zaten oy verdin.');
      S.votes[k] = c; S.voteAt[k] = Date.now(); d['votes_' + c]++; daily(S.me.id); return wait();
    },
    board: async cat => wait(S.works.filter(w => w.category === cat).sort((a, b) => b.elo - a.elo || b.wins - a.wins)),
    works: async cat => S.works.filter(w => w.category === cat).sort((a, b) => a.title.localeCompare(b.title, 'tr')),
    suggest: async s => { if (!S.me.is_admin && (+S.me.points || 0) < 50) throw new Error('Düello önermek için 50 yıldız gerekli'); S.sugg.unshift({ ...s, id: S.n++, status: 'pending', user_id: S.me.id, username: S.me.username }); return wait(); },
    mySugg: async () => S.sugg.filter(s => s.user_id === S.me.id),
    pending: async () => S.sugg.filter(s => s.status === 'pending'),
    approve: async (id, h) => { const s = S.sugg.find(x => x.id === id); if (!s) return; const a = getW(s.category, s.a_title, s.a_subtitle), b = getW(s.category, s.b_title, s.b_subtitle); if (a === b) { s.status = 'rejected'; return; } mk(a, b, h, false); s.status = 'approved'; },
    reject: async id => { const s = S.sugg.find(x => x.id === id); if (s) s.status = 'rejected'; },
    addWork: async w => { if (S.works.some(x => x.category === w.category && lc(x.title) === lc(w.title))) throw new Error('Bu kategoride aynı isimde bir eser zaten var.'); S.works.push({ ...blank, ...w, id: S.n++ }); },
    addDuel: async (a, b, h, f) => { if (f) S.duels.forEach(d => { d.featured = false; }); mk(a, b, h, f); },
    closeDuel: async id => { const d = S.duels.find(x => x.id === id); if (d) close(d); },
    expire: async () => { S.duels.forEach(d => { if (d.status === 'active' && d.ends_at <= Date.now()) close(d); }); },
    health: async () => ({ overdue: 0, active: (S.duels || []).length, site: S.site || {}, jobs: [] }),
    fix: async () => 'Önizlemede çalışmaz.',
    endDuel: async () => 'Önizlemede çalışmaz.',
    siteStatus: async () => S.site || (S.site = { maintenance: false, duels_paused: false, national_paused: false }),
    siteSet: async (k, on, m) => { const x = S.site || (S.site = {}); if (k === 'maintenance') { x.maintenance = on; x.maintenance_msg = m || null; } else x[k === 'duels' ? 'duels_paused' : 'national_paused'] = on; return { ...x }; },
    resetNational: async () => 0,
    topics: async () => SN,
    cands: async tid => SN.find(t => t.id === tid)?.candidates || [],
    candsByIds: async ids => SN.flatMap(t => t.candidates).filter(c => ids.includes(c.id)),
    myCupPredictions: async () => S.me ? Object.entries(S.cupPreds).filter(([k]) => k.startsWith(S.me.id + '|')).map(([k, v]) => ({ tournament_id: +k.split('|')[1], work_id: v.work_id, points: v.points })) : [],
    predictCup: async (tid, wid) => { const t = S.tours.find(x => x.id === tid); if (!t || t.status !== 'active' || t.round !== 1) throw new Error('Şampiyon tahmini yalnızca ilk turda yapılabilir'); S.cupPreds[S.me.id + '|' + tid] = { work_id: wid, points: null }; return wait(); },
    myPoints: async () => { if (!S.me) return null; const L = S.log.filter(l => l.uid === S.me.id), mv = Object.entries(S.votes).filter(([k]) => k.startsWith(S.me.id + '|')).map(([k, c]) => ({ c, d: S.duels.find(x => x.id === +k.split('|')[1]) })).filter(x => x.d && x.d.status === 'closed'); const all = Object.values(S.users).map(u => +u.points || 0); return { points: +S.me.points || 0, rank: all.filter(x => x > (+S.me.points || 0)).length + 1, correct: mv.filter(x => x.d.winner === (x.c === 'a' ? x.d.work_a : x.d.work_b)).length, settled: mv.length, log: L.slice(0, 30) }; },
    pointsBoard: async days => { const lim = Date.now() - days * 864e5; return wait(Object.values(S.users).map(u => ({ username: u.username, total: +u.points || 0, pts: days ? S.log.filter(l => l.uid === u.id && +new Date(l.created_at) > lim).reduce((a, l) => a + l.amount, 0) : +u.points || 0 })).filter(x => x.pts > 0).sort((x, y) => y.pts - x.pts || y.total - x.total).slice(0, 50)); },
    track: async () => { S.visits = 1; },
    pushSub: async () => { throw new Error('Bildirimler önizlemede çalışmaz; gerçek sitede dene.'); },
    pushUnsub: async () => { }, pushPrefs: async () => ({ results: true, daily: true, cups: true }), setPushPrefs: async () => { }, pushTest: async () => { throw new Error('Önizlemede bildirim gönderilemez.'); },
    banned: async () => wait(S.bw = S.bw || []), setBanned: async (w, m, add) => { S.bw = (S.bw || []).filter(x => x.word !== w); if (add) S.bw.push({ word: w, mode: m }); },
    keyStatus: async () => wait({ ...(S.keys = S.keys || {}) }),
    getKeys: async () => wait({}),
    setKey: async (n, v) => { S.keys = S.keys || {}; S.keys[n] = !!v; },
    pool: async () => { const m = {}; S.works.forEach(w => { const r = m[w.category] = m[w.category] || { category: w.category, live_n: 0, pending_n: 0, active_duels: 0 }; w.live === false ? r.pending_n++ : r.live_n++; }); S.duels.filter(d => d.status === 'active').forEach(d => { const w = S.works.find(x => x.id === d.work_a); if (w && m[w.category]) m[w.category].active_duels++; }); return wait({ rows: Object.values(m), cfg: S.autoCfg = S.autoCfg || { enabled: true, target_active: 100 } }); },
    releaseCat: async (c, n) => { const p = S.works.filter(w => w.live === false && w.category === c).slice(0, n); p.forEach(w => { w.live = true; }); return wait(p.length); },
    releaseWorks: async n => { const p = S.works.filter(w => w.live === false).slice(0, n); p.forEach(w => { w.live = true; }); return wait(p.length); },
    setDurations: async (pc, sh, nh) => { S.autoCfg = { ...(S.autoCfg || {}), short_pct: pc, short_hours: sh, normal_hours: nh }; },
    setTarget: async (t, en, rel) => { S.autoCfg = { enabled: en, target_active: t, auto_release: rel }; },
    poolDuels: async () => { throw new Error('Önizlemede havuzdan düello açılamaz.'); },
    adminStats: async () => {
      const today = new Date().toISOString().slice(0, 10), nv = Object.values(myNat).reduce((a, o) => a + Object.keys(o).length, 0), dv = Object.keys(S.votes).length, uc = Object.keys(S.users).length;
      const daily = []; for (let i = 13; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); daily.push({ day: d, visitors: d === today ? S.visits : 0, duel_votes: d === today ? dv : 0, nat_votes: d === today ? nv : 0, signups: d === today ? uc : 0 }); }
      const act = S.duels.filter(d => d.status === 'active');
      return wait({ visitors_today: S.visits, visitors_7d: S.visits, visitors_30d: S.visits, users_total: uc, users_today: uc, duel_votes_total: dv, duel_votes_today: dv, nat_votes_total: nv, nat_votes_today: nv,
        active_duels: act.length, ending_24h: act.filter(d => d.ends_at - Date.now() < 24 * 36e5).length, open_cups: S.tours.filter(t => t.status === 'active').length, pending_sugg: S.sugg.filter(x => x.status === 'pending').length, quarantine: 0, reasons: S.reasons.length, daily,
        top_duels: act.slice().sort((x, y) => y.votes_a + y.votes_b - x.votes_a - x.votes_b || x.ends_at - y.ends_at).slice(0, 8).map(d => ({ id: d.id, a: wk(d.work_a).title, b: wk(d.work_b).title, category: wk(d.work_a).category, votes_a: d.votes_a, votes_b: d.votes_b, ends_at: d.ends_at })),
        topics: SN.map(t => { const r = {}; let tot = 0; for (let k = 1; k <= 81; k++) for (const c in NAT[t.id][k]) { r[c] = (r[c] || 0) + NAT[t.id][k][c]; tot += NAT[t.id][k][c]; } const b = Object.keys(r).sort((x, y) => r[y] - r[x])[0]; return { id: t.id, title: t.title, total: tot, leader: tot ? t.candidates.find(c => c.id === +b)?.title : null, leader_votes: tot ? r[b] : 0 }; }) });
    },
    results: async (tid, city) => { const r = {}; SN.find(t => t.id === tid).candidates.forEach(c => { r[c.id] = 0; }); for (let k = 1; k <= 81; k++) { if (city && k !== city) continue; const o = NAT[tid][k]; for (const c in o) r[c] += o[c]; } return wait(r); },
    cityWinners: async tid => { const out = []; for (let k = 1; k <= 81; k++) { const w = winOf(tid, k); if (w) out.push(w); } return wait(out); },
    citySummary: async city => wait(SN.map(t => winOf(t.id, city)).map((w, i) => w && { ...w, topic_id: SN[i].id }).filter(Boolean)),
    myNational: async () => S.me ? myNat[S.me.id] || {} : {},
    castVote: async (tid, cid) => {
      if (!S.me) throw new Error('Giriş gerekli'); if (!S.me.city) throw new Error('Önce şehrini seç');
      const mine = myNat[S.me.id] = myNat[S.me.id] || {}, v = mine[tid];
      if (v && v.candidate_id === cid) return v;
      if (v && v.changes >= chLim(S.me)) throw new Error('Bu konudaki oy değiştirme hakkını kullandın');
      if (v) NAT[tid][v.city][v.candidate_id]--;
      NAT[tid][S.me.city][cid]++;
      if (!v) daily(S.me.id);
      mine[tid] = { candidate_id: cid, changes: v ? v.changes + 1 : 0, city: S.me.city, status: 'ok', created_at: v ? v.created_at : Date.now() }; return wait(mine[tid]);
    },
    setCity: async c => { if (S.me.city && S.me.city !== c && S.me.city_set_at > Date.now() - 365 * 864e5) throw new Error('Şehrini yılda bir kez değiştirebilirsin'); if (S.me.city !== c) { S.me.city = c; S.me.city_set_at = Date.now(); saveUsers(); } },
    myDuelVotes: async () => S.me ? Object.entries(S.votes).filter(([k]) => k.startsWith(S.me.id + '|')).reverse().map(([k, c]) => ({ choice: c, created_at: S.voteAt[k] || Date.now(), duel: view(S.duels.find(d => d.id === Number(k.split('|')[1]))) })) : [],
    tournaments: async () => S.tours.slice().reverse().map(t => ({ ...t, champion_work: t.champion ? wk(t.champion) : null, duels: S.duels.filter(d => d.tournament_id === t.id).sort((x, y) => x.t_round - y.t_round || x.t_slot - y.t_slot).map(view) })),
    createTournament: async (title, cat, ids, h) => { const n = ids.length; if (![4, 8, 16].includes(n)) throw new Error('Turnuva 4, 8 ya da 16 eserle kurulur'); const id = S.n++; S.tours.push({ id, title, category: cat, size: n, round: 1, hours_per_round: h, status: 'active', champion: null }); for (let i = 0; i < n / 2; i++) mk(ids[i], ids[n - 1 - i], h, false, 0, 0, [id, 1, i]); return id; },
    reasons: async id => S.reasons.filter(r => r.duel_id === id && !r.hidden).slice().reverse().map(r => ({ ...r, mine: S.me && r.user_id === S.me.id })),
    addReason: async (id, body) => { const c = S.me && S.votes[S.me.id + '|' + id]; if (!c) throw new Error('Not yazmak için önce oy ver'); const b = String(body).replace(/\s+/g, ' ').trim(); if (b.length < 2 || b.length > 140) throw new Error('Not 2 ile 140 karakter arasında olmalı'); if (/(https?:\/\/|www\.)/i.test(b)) throw new Error('Notlarda bağlantı paylaşılamaz'); if (S.reasons.some(r => r.duel_id === id && r.user_id === S.me.id)) throw new Error('Bu düelloya zaten not yazdın. Her düelloya bir not yazılabilir.'); S.reasons.push({ id: S.n++, duel_id: id, user_id: S.me.id, username: S.me.username, choice: c, body: b, created_at: Date.now(), hidden: false }); },
    delReason: async id => { S.reasons = S.reasons.filter(r => !(r.duel_id === id && S.me && r.user_id === S.me.id)); },
    reportReason: async id => { const r = S.reasons.find(x => x.id === id); if (r) { r.reports = (r.reports || 0) + 1; if (r.reports >= 3) r.hidden = true; } },
    hideReason: async id => { const r = S.reasons.find(x => x.id === id); if (r) r.hidden = true; },
    memberNo: async () => S.me ? 1 : null,
    myReasonCount: async () => S.me ? S.reasons.filter(r => r.user_id === S.me.id).length : 0,
    missingImages: async () => [],
    setImage: async (t, id, url, src) => { const o = t === 'works' ? S.works.find(w => w.id === id) : SN.flatMap(x => x.candidates).find(c => c.id === id); if (o) { o.image_url = url; o.image_source = src; } },
    allImages: async () => [...S.works.map(w => ({ t: 'works', id: w.id, title: w.title, sub: w.subtitle, grp: w.category, kind: KIND[w.category] || '', image_url: w.image_url || null, image_source: w.image_source || null })),
      ...SN.flatMap(x => x.candidates.map(c => ({ t: 'candidates', id: c.id, title: c.title, sub: c.subtitle, grp: 't' + x.id, grpName: 'Türkiye · ' + x.title, kind: x.kind, image_url: c.image_url || null, image_source: c.image_source || null })))],
    fillImages: async () => { throw new Error('Sunucuda görsel bulma gerçek sitede çalışır.'); },
    fillResult: async () => ({ done: true }),
    quarantineGroups: async () => quar,
    resolveQuarantine: async (tid, h) => { quar = quar.filter(q => !(q.topic_id === tid && q.ip_hash === h)); },
    sim: () => { return; const act = S.duels.filter(d => d.status === 'active' && d.ends_at > Date.now()); if (!act.length) return; const d = act[Math.floor(Math.random() * act.length)], p = 1 / (1 + 10 ** ((wk(d.work_b).elo - wk(d.work_a).elo) / 400)); for (let i = 1 + Math.floor(Math.random() * 3); i > 0; i--) Math.random() < p ? d.votes_a++ : d.votes_b++; }
  };
}

/* ---------- Supabase veri katmanı ---------- */
async function sbApi() {
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm');
  const sb = createClient(CFG.url, CFG.key);
  const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
  const SEL = 'id,ends_at,status,featured,votes_a,votes_b,winner,elo_change,tournament_id,t_round,t_slot,a:works!duels_work_a_fkey(*),b:works!duels_work_b_fkey(*)';
  let me = null;
  const loadMe = async () => {
    const { data: { session } } = await sb.auth.getSession();
    if (!session) { me = null; return null; }
    let { data: rows, error: pe } = await sb.rpc('my_profile2'); if (pe) ({ data: rows } = await sb.rpc('my_profile')); const data = (rows || [])[0] || null;
    me = data || { id: session.user.id, username: session.user.email.split('@')[0], is_admin: false }; me.email = session.user.email;
    return me;
  };
  const usernames = async ids => { if (!ids.length) return {}; const rows = ok(await sb.from('profiles').select('id,username').in('id', [...new Set(ids)])); return Object.fromEntries(rows.map(r => [r.id, r.username])); };
  return {
    demo: false, me: () => me, init: loadMe,
    onAuth: f => sb.auth.onAuthStateChange(ev => { if (ev === 'INITIAL_SESSION') return; setTimeout(async () => { await loadMe(); f(ev); }, 0); }),
    resetPassword: async email => { const r = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname, captchaToken: capTok || undefined }); if (r.error) throw new Error(r.error.message); },
    newPassword: async pw => { const r = await sb.auth.updateUser({ password: pw }); if (r.error) throw new Error(r.error.message); },
    signUp: async (email, pw, username) => { const r = await sb.auth.signUp({ email, password: pw, options: { data: { username }, emailRedirectTo: location.origin + location.pathname, captchaToken: capTok || undefined } }); if (r.error) throw new Error(r.error.message); if (r.data.session) await loadMe(); return { needsConfirm: !r.data.session }; },
    signIn: async (email, pw) => { const r = await sb.auth.signInWithPassword({ email, password: pw, options: { captchaToken: capTok || undefined } }); if (r.error) throw new Error(r.error.message); await loadMe(); },
    signOut: async () => {
      // Çıkışta bu cihazın bildirim aboneliğini kaldır; başka hesap girince ona bildirim gitmesin
      try { const r = PUSH_OK ? await navigator.serviceWorker.getRegistration() : null, sub = r && await r.pushManager.getSubscription(); if (sub) { await sb.from('push_subs').delete().eq('endpoint', sub.endpoint); await sub.unsubscribe(); } } catch (e) { }
      await sb.auth.signOut(); me = null; },
    deleteAccount: async () => { ok(await sb.rpc('delete_my_account')); try { await sb.auth.signOut({ scope: 'local' }); } catch (e) { } me = null; },
    duels: async st => {
      let q = sb.from('duels').select(SEL).eq('status', st);
      q = st === 'active' ? q.order('ends_at') : q.order('ends_at', { ascending: false }).limit(12);
      const ds = ok(await q), mv = {};
      // Kendi oyların: yüzlerce düello kimliğini adrese yazmak yerine açık düellolara bağlı oyların doğrudan çekilir (RLS yalnızca kendi oylarını döndürür)
      if (me && st === 'active' && ds.length) ok(await sb.from('votes').select('duel_id,choice,duels!inner(status)').eq('user_id', me.id).eq('duels.status', 'active').limit(5000)).forEach(v => { mv[v.duel_id] = v.choice; });
      return ds.map(d => ({ ...d, ends_at: Date.parse(d.ends_at), mine: mv[d.id] || null }));
    },
    // Yoklama için yalnızca sayılar (eser bilgileri olmadan, ~200 kB yerine birkaç kB)
    duelStats: async () => ok(await sb.from('duels').select('id,votes_a,votes_b').eq('status', 'active')),
    vote: async (id, c) => { ok(await sb.from('votes').insert({ duel_id: id, user_id: me.id, choice: c })); },
    myVote: async id => { const r = ok(await sb.from('votes').select('choice').eq('duel_id', id).eq('user_id', me.id).maybeSingle()); return r ? r.choice : null; },
    board: async cat => ok(await sb.from('works').select('*').eq('category', cat).eq('live', true).order('elo', { ascending: false }).order('wins', { ascending: false })),
    works: async cat => ok(await sb.from('works').select('id,title').eq('category', cat).order('title')),
    suggest: async s => { ok(await sb.from('suggestions').insert({ ...s, user_id: me.id })); },
    mySugg: async () => ok(await sb.from('suggestions').select('*').eq('user_id', me.id).order('created_at', { ascending: false }).limit(30)),
    pending: async () => { const rows = ok(await sb.from('suggestions').select('*').eq('status', 'pending').order('created_at')); const names = await usernames(rows.map(r => r.user_id)); return rows.map(r => ({ ...r, username: names[r.user_id] || 'üye' })); },
    approve: async (id, h) => { ok(await sb.rpc('approve_suggestion', { sid: id, hours: h })); },
    reject: async id => { ok(await sb.from('suggestions').update({ status: 'rejected', reviewed_at: new Date().toISOString() }).eq('id', id)); },
    addWork: async w => { ok(await sb.from('works').insert(w)); },
    addDuel: async (a, b, h, f) => { if (f) ok(await sb.from('duels').update({ featured: false }).eq('featured', true)); ok(await sb.from('duels').insert({ work_a: a, work_b: b, ends_at: new Date(Date.now() + h * HR).toISOString(), featured: f, created_by: me.id })); },
    closeDuel: async id => { ok(await sb.rpc('admin_close_duel', { did: id })); },
    myCupPredictions: async () => me ? ok(await sb.rpc('my_cup_predictions')) || [] : [],
    predictCup: async (tid, wid) => { ok(await sb.rpc('predict_cup', { p_tour: tid, p_work: wid })); },
    myPoints: async () => { if (!me) return null; const r = ok(await sb.rpc('my_points')); if (r && me) me.points = r.points; return r; },
    pointsBoard: async days => ok(await sb.rpc('points_board', { p_days: days })) || [],
    setAvatar: async v => { ok(await sb.rpc('set_avatar', { p_value: v })); if (me) me.avatar = v; },
    track: async vid => { try { await sb.rpc('track_visit', { p_vid: vid }); } catch (e) { } },
    pushSub: async j => { ok(await sb.rpc('push_subscribe', { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth })); },
    pushUnsub: async ep => { ok(await sb.from('push_subs').delete().eq('endpoint', ep)); },
    pushPrefs: async () => (ok(await sb.from('push_prefs').select('results,daily,cups').maybeSingle())) || { results: true, daily: true, cups: true },
    setPushPrefs: async p => { ok(await sb.from('push_prefs').upsert({ user_id: me.id, ...p })); },
    pushTest: async () => { ok(await sb.rpc('push_test')); },
    banned: async () => ok(await sb.rpc('admin_banned_list')),
    setBanned: async (w, m, add) => { ok(await sb.rpc('admin_banned_set', { p_word: w, p_mode: m, p_add: add })); },
    keyStatus: async () => ok(await sb.rpc('admin_key_status')),
    getKeys: async () => ok(await sb.rpc('admin_get_keys')),
    setKey: async (n, v) => { ok(await sb.rpc('admin_set_key', { p_name: n, p_value: v })); },
    siteStatus: async () => ok(await sb.rpc('site_status')),
    health: async () => ok(await sb.rpc('admin_health')),
    fix: async a => ok(await sb.rpc('admin_fix', { p_action: a })),
    endDuel: async (id, cancel) => ok(await sb.rpc('admin_end_duel', { p_id: id, p_cancel: !!cancel })),
    siteSet: async (k, on, m) => ok(await sb.rpc('admin_site_set', { p_key: k, p_on: on, p_msg: m || null })),
    resetNational: async tid => ok(await sb.rpc('admin_reset_national', { p_topic: tid || null })),
    pool: async () => ({ rows: ok(await sb.rpc('admin_pool')), cfg: ok(await sb.rpc('admin_auto_get')) }),
    releaseWorks: async n => ok(await sb.rpc('admin_release_works', { p_count: n })),
    releaseCat: async (c, n) => ok(await sb.rpc('admin_release_category', { p_cat: c, p_count: n })),
    setDurations: async (pc, sh, nh) => { ok(await sb.rpc('admin_set_durations', { p_short_pct: pc, p_short_hours: sh, p_normal: nh })); },
    setTarget: async (t, en, rel) => { ok(await sb.rpc('admin_set_target', { p_target: t, p_enabled: en, p_release: rel })); },
    poolDuels: async (n, c, g) => ok(await sb.rpc('admin_pool_duels', { p_n: n, p_cat: c || null, p_grp: g || null })),
    adminStats: async () => { const r = ok(await sb.rpc('admin_stats')); return { ...r, top_duels: (r.top_duels || []).map(d => ({ ...d, ends_at: Date.parse(d.ends_at) })) }; },
    // Konular adaysız gelir; adaylar konu açılınca yüklenir (binlerce aday olabilir)
    topics: async () => ok(await sb.from('topics').select('id,slug,title,description,status,sort,kind').eq('status', 'active').order('sort')).map(t => ({ ...t, candidates: null })),
    // İlk sayfa toplam sayıyla gelir, kalan sayfalar aynı anda istenir (4.500 şarkılık başlık 5 sıralı istek yerine 2 adımda yüklenir)
    cands: async tid => {
      const q = (f, cnt) => sb.from('candidates').select('*', cnt ? { count: 'exact' } : undefined).eq('topic_id', tid).order('sort').order('id').range(f, f + 999);
      const r0 = await q(0, true); const first = ok(r0), n = r0.count || first.length;
      const rest = []; for (let f = 1000; f < n; f += 1000) rest.push(q(f).then(ok));
      return first.concat(...(await Promise.all(rest)));
    },
    candsByIds: async ids => ok(await sb.from('candidates').select('id,topic_id,title,color').in('id', ids)),
    results: async (tid, city) => Object.fromEntries(ok(await sb.rpc('topic_results', { p_topic: tid, p_city: city || null })).map(r => [r.candidate_id, r.votes])),
    cityWinners: async tid => ok(await sb.rpc('city_winners', { p_topic: tid })),
    citySummary: async city => ok(await sb.rpc('city_summary', { p_city: city })),
    myNational: async () => me ? Object.fromEntries(ok(await sb.from('national_votes').select('topic_id,candidate_id,changes,status,city,created_at')).map(v => [v.topic_id, v])) : {},
    castVote: async (tid, cid) => ok(await sb.rpc('cast_vote', { p_topic: tid, p_candidate: cid })),
    setCity: async c => { ok(await sb.rpc('set_city', { p_city: c })); await loadMe(); },
    myDuelVotes: async () => me ? ok(await sb.from('votes').select('choice,created_at,duel:duels(id,status,ends_at,votes_a,votes_b,winner,tournament_id,a:works!duels_work_a_fkey(id,title,category),b:works!duels_work_b_fkey(id,title,category))').eq('user_id', me.id).order('created_at', { ascending: false }).limit(100)) : [],
    tournaments: async () => {
      const ts = ok(await sb.from('tournaments').select('*,champion_work:works!tournaments_champion_fkey(id,title,category)').order('created_at', { ascending: false }).limit(10)); if (!ts.length) return [];
      const ds = ok(await sb.from('duels').select(SEL).in('tournament_id', ts.map(t => t.id)).order('t_round').order('t_slot'));
      return ts.map(t => ({ ...t, duels: ds.filter(d => d.tournament_id === t.id).map(d => ({ ...d, ends_at: Date.parse(d.ends_at) })) }));
    },
    createTournament: async (title, cat, ids, h) => ok(await sb.rpc('create_tournament', { p_title: title, p_category: cat, p_works: ids, p_hours: h })),
    reasons: async id => ok(await sb.rpc('duel_reasons_list', { p_duel: id })),
    delReason: async id => { ok(await sb.rpc('delete_my_reason', { p_duel: id })); },
    addReason: async (id, body) => { ok(await sb.rpc('add_reason', { p_duel: id, p_body: body })); },
    reportReason: async id => { ok(await sb.rpc('report_reason', { p_id: id })); },
    hideReason: async id => { ok(await sb.rpc('admin_hide_reason', { p_id: id })); },
    memberNo: async () => me ? ok(await sb.rpc('my_member_no')) : null,
    myReasonCount: async () => me ? ((await sb.from('duel_reasons').select('id', { count: 'exact', head: true }).eq('user_id', me.id)).count || 0) : 0,
    missingImages: async () => {
      const w = ok(await sb.from('works').select('id,title,subtitle,category').is('image_url', null).in('category', Object.keys(KIND)));
      const c = ok(await sb.from('candidates').select('id,title,subtitle,topics!inner(kind)').is('image_url', null).in('topics.kind', ['movie', 'tv', 'book', 'game', 'food', 'person', 'board']));
      return [...w.map(x => ({ t: 'works', id: x.id, title: x.title, sub: x.subtitle, kind: KIND[x.category] })), ...c.map(x => ({ t: 'candidates', id: x.id, title: x.title, sub: x.subtitle, kind: x.topics.kind }))];
    },
    // Görsel hem düello eserine hem Türkiye adayına (aynı başlık) birlikte yazılır
    setImage: async (t, id, url, src) => { ok(await sb.rpc('admin_set_image', { p_t: t, p_id: id, p_url: url, p_src: src })); },
    uploadImage: async (path, blob) => {
      ok(await sb.storage.from('gorseller').upload(path, blob, { contentType: 'image/jpeg', upsert: false, cacheControl: '31536000' }));
      return sb.storage.from('gorseller').getPublicUrl(path).data.publicUrl;
    },
    allImages: async () => {
      const [w, c] = await Promise.all([sb.from('works').select('id,title,subtitle,category,image_url,image_source').order('category').order('title'), sb.from('candidates').select('id,title,subtitle,image_url,image_source,topic_id,topics(title,kind)').order('topic_id').order('title')]);
      return [...ok(w).map(x => ({ t: 'works', id: x.id, title: x.title, sub: x.subtitle, grp: x.category, kind: KIND[x.category] || '', image_url: x.image_url, image_source: x.image_source })),
        ...ok(c).map(x => ({ t: 'candidates', id: x.id, title: x.title, sub: x.subtitle, grp: 't' + x.topic_id, grpName: 'Türkiye · ' + (x.topics?.title || ''), kind: x.topics?.kind || '', image_url: x.image_url, image_source: x.image_source }))];
    },
    fillImages: async (limit, retry) => ok(await sb.rpc('admin_fill_images', { p_limit: limit, p_retry: !!retry })),
    fillResult: async id => ok(await sb.rpc('admin_fill_result', { p_id: id })),
    quarantineGroups: async () => ok(await sb.rpc('quarantine_groups')).map(q => ({ ...q, first_at: Date.parse(q.first_at), last_at: Date.parse(q.last_at) })),
    resolveQuarantine: async (tid, h, act) => { ok(await sb.rpc('resolve_quarantine', { p_topic: tid, p_ip_hash: h, p_action: act })); },
    expire: async () => { },
    sim: () => { }
  };
}

/* ---------- Arayüz ---------- */
let api;
const ui = { v: 'duello', f: 'all', lb: 'film', mode: 'up', after: null, active: [], closed: [] };
window.IKUI = ui; // dosyanın sonundaki blok dışı kod (harita şeridi) aynı duruma buradan erişir
const msg = (el, t, k) => { el.textContent = t; el.className = 'msg ' + (k || ''); };
let toastT;
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 3200); };

/* ---------- Profil simgesi ---------- */
// İsteğe bağlı sesler: dosya yok, tarayıcı üretir; varsayılan kapalı
const SND = { on: () => { try { return localStorage.getItem('ikilem_snd') === '1'; } catch (e) { return false; } },
  set(v) { try { localStorage.setItem('ikilem_snd', v ? '1' : '0'); } catch (e) { } },
  ctx: null,
  tone(f, t0, dur, vol, type) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, c.currentTime + t0);
    g.gain.setValueAtTime(0.0001, c.currentTime + t0); g.gain.exponentialRampToValueAtTime(vol, c.currentTime + t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur);
    o.connect(g).connect(c.destination); o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + 0.02); },
  play(k, force) { if (!force && !this.on()) return; try { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; this.ctx = this.ctx || new A(); if (this.ctx.state === 'suspended') this.ctx.resume();
    if (k === 'tick') { this.tone(880, 0, 0.08, 0.12, 'triangle'); this.tone(1320, 0.03, 0.07, 0.06, 'sine'); }
    else if (k === 'ding') { this.tone(784, 0, 0.35, 0.12); this.tone(1175, 0.09, 0.45, 0.09); }
    else if (k === 'swoosh') this.tone(520, 0, 0.09, 0.05, 'sine'); } catch (e) { } } };
const AV_ICONS = { star: 'star', movie: 'movie', book: 'book', music: 'song', gamepad: 'game', pizza: 'pizza', coffee: 'coffee', heart: 'heart', flame: 'flame', crown: 'crown', rocket: 'rocket', moon: 'moon' };
const AV_COLORS = ['#e0533f', '#e9a23b', '#2a9d8f', '#4a63e7', '#9b59b6', '#d35d8a', '#6b7280', '#16a34a'];
const avParse = v => { const m = /^(i|l):([^:]+):(#[0-9a-f]{6})$/.exec(v || ''); return m ? { m: m[1], v: m[2], c: m[3] } : null; };
const avHtml = (v, uname, cls) => { const a = avParse(v); if (!a) return ''; return `<span class="uav ${cls || ''}" style="--ac:${a.c}" aria-hidden="true">${a.m === 'i' ? ico(AV_ICONS[a.v] || 'star') : esc(a.v)}</span>`; };
const hasImg = w => /^https:\/\//.test(w.image_url || '');
// Yüklenemeyen görsel boş kutu olarak kalmasın: yerine baş harf rozeti koyulur, büyütme kapatılır
// Bazı kaynaklar kapak yokken hata yerine 1×1 boş görsel döndürür; bunlar da bozuk sayılır
document.addEventListener('load', e => { const im = e.target; if (im && im.tagName === 'IMG' && im.naturalWidth > 0 && (im.naturalWidth < 30 || im.naturalHeight < 30)) brokenImg(im); }, true);
document.addEventListener('error', e => { const im = e.target; if (im && im.tagName === 'IMG') brokenImg(im); }, true);
function brokenImg(im) {
  const box = im.closest('.wt, .cth, .th, .gth, .media'); if (!box) return;
  const t = box.dataset.zt || im.alt || '';
  // Liderler gibi .media kutularında kutu yerinde kalır, içine baş harf yazılır (yoksa satır düzeni kayar)
  if (box.classList.contains('media')) { im.remove(); box.removeAttribute('data-zoom'); box.classList.remove('zb'); if (!box.querySelector('.ph')) { const p = document.createElement('span'); p.className = 'ph'; p.setAttribute('aria-hidden', 'true'); p.textContent = ini(t); box.appendChild(p); } return; }
  const sp = document.createElement('span'); sp.className = box.className.replace(/\bzb\b/, '') + ' ph lt'; sp.setAttribute('aria-hidden', 'true');
  if (box.style.cssText) sp.style.cssText = box.style.cssText; sp.textContent = t ? ini(t) : ''; box.replaceWith(sp);
}
// Yabancı filmlerde uluslararası ad parantez içinde (aramada da kullanılır)
const otH = x => x && x.orig_title ? ` <span class="ot">(${esc(x.orig_title)})</span>` : '';
const zAttr = w => `data-zoom="${esc(w.image_url)}" data-zt="${esc(w.title)}" data-zc="${esc(w.image_source || '')}" aria-label="${esc(w.title)} görselini büyüt"`;
const thumb = (w, cls) => hasImg(w) ? `<button type="button" class="wt ${cls || ''} ${TALL[w.category] ? 'tall' : ''}" ${zAttr(w)}><img src="${esc(w.image_url)}" alt="" loading="lazy"><span class="zi">${ico('zoom')}</span></button>`
  : `<span class="wt ph ${KIND[w.category] === 'brand' ? 'lt' : ''} ${cls || ''} ${TALL[w.category] ? 'tall' : ''}" aria-hidden="true">${KIND[w.category] === 'brand' ? esc(ini(w.title)) : ico(CICON[w.category] || 'other')}</span>`;
const subHtml = s => String(s).split(' · ').map((p, i) => `<span class="nw">${i ? '· ' : ''}${esc(p)}</span>`).join(' ');
function media(w, cls) {
  const img = hasImg(w) ? `<img src="${esc(w.image_url)}" alt="${esc(w.title)}" loading="lazy">` : '';
  return `<div class="media ${cls || (img && TALL[w.category] ? 'poster' : img ? 'wide' : 'slim')}"><span class="ph" aria-hidden="true">${esc(ini(w.title))}</span>${img}</div>`;
}
const ICO_NOTE = '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M6 12.5a2 2 0 1 1-1.5-1.94V3l8-1.5v8.94A2 2 0 1 1 11 8.5V4.3L6 5.3z" fill="currentColor"/></svg>';
const ICO_QUOTE = '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M2 9.5C2 6.5 3.6 4.4 6.3 3.5l.5 1C5.3 5.2 4.6 6.3 4.5 7.5H7V13H2zm7 0c0-3 1.6-5.1 4.3-6l.5 1c-1.5.7-2.2 1.8-2.3 3H14V13H9z" fill="currentColor"/></svg>';
const verse = q => String(q).split('\n').filter(l => l.trim()).map(l => `<span class="ln">${esc(l.trim())}</span>`).join('');
function side(w, k, d, big, im) {
  const me = d.mine, open = d.status === 'active' && d.ends_at > Date.now();
  const lab = w.quote_label || (w.category === 'sarki' ? 'Nakarat' : 'Dize'), song = w.category === 'sarki' || /nakarat/i.test(lab);
  const hl = w.highlights ? `<div class="blk"><span class="bl">${w.category === 'sanatci' ? 'Öne çıkan şarkıları' : 'Öne çıkan eserleri'}</span><ul class="hl">${String(w.highlights).split(' · ').map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';
  const q = w.quote ? `<figure class="blk q"><figcaption class="bl">${song ? ICO_NOTE : ICO_QUOTE}${esc(lab)}</figcaption><blockquote>${verse(w.quote)}</blockquote></figure>` : '';
  return `<div class="side s${k}"><div class="tt">${im ? thumb(w) : ''}<div class="ttx"><h3>${esc(w.title)}${otH(w)}</h3>${w.subtitle ? `<p class="sub">${subHtml(w.subtitle)}</p>` : ''}</div></div>
  ${w.description ? `<p class="desc">${esc(w.description)}</p>` : '<span></span>'}<div class="body">${hl}${q}</div>
  <button class="pick ${me === k ? 'mine' : ''}" data-v="${k}" ${me || !open ? 'disabled' : ''}>${me === k ? 'Seçimin ✓' : 'Bunu seç'}</button></div>`;
}
// "Geç": oy vermeden düelloyu listenin sonuna gönderir. Yalnızca bu cihazda saklanır, oylara etkisi yoktur.
const SKIPK = 'ikilem_skip';
const skipSet = () => { if (!ui.skip) { try { ui.skip = new Set(JSON.parse(localStorage.getItem(SKIPK) || '[]')); } catch (e) { ui.skip = new Set(); } } return ui.skip; };
const isSkip = id => skipSet().has(String(id));
function setSkip(id, on) {
  const s = skipSet(); on ? s.add(String(id)) : s.delete(String(id));
  // Biten düellolar listeden düşsün
  if (ui.active) { const live = new Set(ui.active.map(d => String(d.id))); [...s].forEach(x => { if (!live.has(x)) s.delete(x); }); }
  try { localStorage.setItem(SKIPK, JSON.stringify([...s])); } catch (e) { }
}
function card(d, big) {
  const t = d.votes_a + d.votes_b, pa = t ? Math.round(d.votes_a * 100 / t) : 50, im = hasImg(d.a) || hasImg(d.b), tr0 = tourOf(d);
  return `<article class="duel ${big ? 'big' : ''}" data-id="${esc(d.id)}"><div class="dh">${tr0 ? `<span class="tag cup">${ico('cup')}${esc(RNAME(tr0.size, d.t_round))}</span>` : ''}<span class="tag">${CATS[d.a.category]}</span><span class="cd" data-end="${+d.ends_at}"></span><span class="cnt">${t.toLocaleString('tr')} oy</span></div>
  <div class="pair">${side(d.a, 'a', d, big, im)}<span class="vs">VS</span>${side(d.b, 'b', d, big, im)}</div>
  ${d.mine ? `<div class="res"><div class="bar"><i style="width:${pa}%"></i></div><div class="pc"><span class="x">%${pa} <small>· ${d.votes_a.toLocaleString('tr')} kişi</small></span><span class="y"><small>${d.votes_b.toLocaleString('tr')} kişi ·</small> %${100 - pa}</span></div></div>
  <div class="acts2"><button class="mini" type="button" data-share="${esc(d.id)}">${ico('share')}Paylaş</button><button class="mini" type="button" data-why="${esc(d.id)}" aria-haspopup="dialog">${ico('chat')}Neden seçtiler?</button></div>` : `<div class="hintrow"><p class="hint">Oy verince sonuçları görürsün</p>${d.tournament_id ? '' : isSkip(d.id) ? `<button class="lnk skipb" type="button" data-unskip="${esc(d.id)}">Geri al</button>` : `<button class="lnk skipb" type="button" data-skip="${esc(d.id)}" title="Oy vermeden listenin sonuna gönder">Geç →</button>`}</div>`}</article>`;
}
/* ---------- Kupa (turnuva) ---------- */
const RNAME = (size, round) => { const left = size / 2 ** (round - 1); return left === 2 ? 'Final' : left === 4 ? 'Yarı final' : left === 8 ? 'Çeyrek final' : `Son ${left}`; };
const tourOf = d => d.tournament_id ? (ui.tours || []).find(x => x.id === d.tournament_id) : null;
function cupPredHtml(t) {
  const me = api.me(); if (!me) return '';
  const cp = (ui.cupPred || {})[t.id], works = [];
  t.duels.filter(d => d.t_round === 1).forEach(d => { works.push(d.a, d.b); });
  const nm = id => (works.find(w => w.id === id) || {}).title || '';
  if (t.status === 'done') return cp ? `<p class="cpred">${ico('target')}Şampiyon tahminin: <b>${esc(nm(cp.work_id))}</b> ${cp.points > 0 ? `<b class="pplus">${ico('star')}+40 yıldız</b>` : '<span class="mut">· tutmadı</span>'}</p>` : '';
  if (t.round !== 1) return cp ? `<p class="cpred">${ico('target')}Şampiyon tahminin: <b>${esc(nm(cp.work_id))}</b> <span class="mut">· doğruysa 40 yıldız</span></p>` : '';
  return `<form class="cpred cform2" data-cupform="${esc(t.id)}"><label for="cps${esc(t.id)}">${ico('target')}Şampiyonu tahmin et <span class="mut">· doğruysa 40 yıldız, ilk tur bitene kadar değiştirebilirsin</span></label><div class="inrow"><select id="cps${esc(t.id)}"><option value="">Seç…</option>${works.map(w => `<option value="${esc(w.id)}" ${cp && cp.work_id === w.id ? 'selected' : ''}>${esc(w.title)}</option>`).join('')}</select><button class="btn sm" type="submit">${cp ? 'Güncelle' : 'Kaydet'}</button></div></form>`;
}
function cupsHtml() {
  const ts = ui.tours || []; if (!ts.length) return '';
  return `<h2 class="ph0">Kupalar</h2><div class="cups">${ts.slice(0, 3).map(cupCard).join('')}</div>`;
}
function cupCard(t) {
  const rounds = Math.log2(t.size); let cols = '';
  for (let r = 1; r <= rounds; r++) {
    const n = t.size / 2 ** r, items = [];
    for (let s2 = 0; s2 < n; s2++) { const d = t.duels.find(x => x.t_round === r && x.t_slot === s2); items.push(d ? matchHtml(d) : '<div class="m tbd"><span>Belli değil</span><span>Belli değil</span></div>'); }
    cols += `<div class="rnd"><h4>${RNAME(t.size, r)}</h4>${items.join('')}</div>`;
  }
  const champ = t.champion_work ? `<div class="champ">${ico('cup')}<div><span>Şampiyon</span><b>${esc(t.champion_work.title)}</b></div></div>` : '';
  const cur = cupRound(t), end = cur.length ? Math.max(...cur.map(d => +d.ends_at)) : 0, voted = cur.filter(d => d.mine).length;
  const play = cur.length ? `<button class="btn cupgo" type="button" data-cupplay="${esc(t.id)}">${ico('cup')}${voted === cur.length ? `Oylarını gör · ${voted}/${cur.length}` : voted ? `Oylamaya devam et · ${voted}/${cur.length}` : `Oylamaya başla · ${cur.length} eşleşme`}</button>` : '';
  const chips = cur.length ? `<div class="cuprow">${cur.map((d, i) => `<button type="button" class="cchip ${d.mine ? 'ok' : ''}" data-cupplay="${esc(t.id)}:${i}">${d.mine ? ico('ok') : `<i>${i + 1}</i>`}<span>${esc(d.a.title)} – ${esc(d.b.title)}</span></button>`).join('')}</div>` : '';
  return `<div class="cup panel" data-tid="${esc(t.id)}"><div class="cuph"><div><b>${esc(t.title)}</b><span class="mut">${CATS[t.category] || ''} · ${t.size} eser · ${t.status === 'done' ? 'Tamamlandı' : RNAME(t.size, t.round) + ' oylanıyor'}</span></div>${end ? `<span class="cd" data-end="${end}"></span>` : ''}</div>${champ}${play}${chips}<details class="brk"><summary>Eşleşme tablosu</summary><div class="bracket">${cols}</div></details>${cupPredHtml(t)}</div>`;
}
const cupRound = t => t.status === 'done' ? [] : t.duels.filter(d => d.t_round === t.round && d.status === 'active').map(d => ui.active.find(x => x.id === d.id) || d).sort((x, y) => x.t_slot - y.t_slot);
function openCup(tid, at) {
  const t = (ui.tours || []).find(x => x.id === tid); if (!t) return; const cur = cupRound(t); if (!cur.length) return;
  let i = typeof at === 'number' && at < cur.length ? at : cur.findIndex(d => d.id === at); if (i < 0) { i = cur.findIndex(d => !d.mine); if (i < 0) i = 0; }
  ui.cupPlay = { tid, i }; paintCup(); $('#cupov').classList.add('on'); document.body.classList.add('noscroll');
}
function paintCup() {
  const P = ui.cupPlay; if (!P) return; const t = (ui.tours || []).find(x => x.id === P.tid); if (!t) return closeCup();
  const cur = cupRound(t); if (!cur.length) return closeCup(); P.i = Math.max(0, Math.min(P.i, cur.length - 1));
  const d = cur[P.i], done = cur.filter(x => x.mine).length, last = P.i === cur.length - 1;
  $('#cuphd').innerHTML = `<div><b>${esc(t.title)}</b><span class="mut">${RNAME(t.size, t.round)} · ${P.i + 1}/${cur.length} eşleşme · ${done} oy verildi</span></div><button class="tbtn" type="button" id="cupx" aria-label="Kapat">${ico('no')}</button>`;
  $('#cupdots').innerHTML = cur.map((x, i) => `<button type="button" class="cdot ${i === P.i ? 'on' : ''} ${x.mine ? 'ok' : ''}" data-cupi="${i}" aria-label="${i + 1}. eşleşme"></button>`).join('');
  $('#cupcard').innerHTML = card(d, true);
  const next = d.mine ? (last ? (done === cur.length ? `<button class="btn" type="button" id="cupx2">Bu turu bitirdin · Kapat</button>` : `<button class="btn" type="button" data-cupi="${cur.findIndex(x => !x.mine)}">Oy vermediğin eşleşmeye git</button>`) : `<button class="btn" type="button" data-cupi="${P.i + 1}">Sonraki eşleşme →</button>`) : '';
  $('#cupnav').innerHTML = `<button class="btn ghost" type="button" data-cupi="${P.i - 1}" ${P.i === 0 ? 'disabled' : ''}>← Önceki</button>${next || `<button class="btn ghost" type="button" data-cupi="${P.i + 1}" ${last ? 'disabled' : ''}>Atla →</button>`}`;
  cdUpd();
}
function closeCup() { $('#cupov').classList.remove('on'); $('#cupcard').innerHTML = ''; document.body.classList.remove('noscroll'); ui.cupPlay = null; if (ui.v === 'duello') paintKesfet(); }
function matchHtml(d) {
  const done = d.status === 'closed', mine = (ui.active.find(x => x.id === d.id) || d).mine;
  const row = (w, k) => `<span class="${done && d.winner === w.id ? 'win' : done ? 'lose' : ''}">${esc(w.title)}${mine === k ? ' ✓' : ''}</span>`;
  return `<button type="button" class="m ${done ? 'done' : ''}" ${done ? 'disabled' : `data-goto-duel="${esc(d.id)}"`}>${row(d.a, 'a')}${row(d.b, 'b')}</button>`;
}
function gotoDuel(id) {
  const cd = ui.active.find(x => x.id === id); if (cd && cd.tournament_id) { openCup(cd.tournament_id, id); return; }
  if (!document.querySelector(`.duel[data-id="${id}"]`)) { ui.fg = 'all'; ui.f = 'all'; ui.liveN = 1000; paintKesfet(); }
  const el = document.querySelector(`.duel[data-id="${id}"]`); if (!el) return;
  el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
}
/* ---------- Senin için ---------- */
function formeHtml() {
  if (!api.me() || !(ui.dv || []).length || ui.fg && ui.fg !== 'all') return '';
  const cnt = {}; ui.dv.forEach(x => { const c = x.duel?.a?.category; if (c) cnt[c] = (cnt[c] || 0) + 1; });
  const list = ui.active.filter(d => !d.mine && !d.tournament_id && d.ends_at > Date.now()).sort((x, y) => (cnt[y.a.category] || 0) - (cnt[x.a.category] || 0) || x.ends_at - y.ends_at).slice(0, 3);
  if (!list.length) return '';
  return `<div class="forme"><h2 class="ph0 fh">Senin için</h2><p class="mut sm0">En çok oy verdiğin kategorilerden henüz oylamadıkların.</p><div class="fl">${list.map(d => `<button type="button" class="fr" data-goto-duel="${esc(d.id)}"><span class="tag">${CATS[d.a.category]}</span><b>${esc(d.a.title)} <span class="mut">–</span> ${esc(d.b.title)}</b><span class="cd" data-end="${+d.ends_at}"></span></button>`).join('')}</div></div>`;
}
/* ---------- "Neden bunu seçtin?" ---------- */
function whyHtml(d) {
  const rs = (ui.reasons || {})[d.id], mineR = rs && rs.find(r => r.mine), adm = api.me()?.is_admin;
  const myC = d.mine ? (d.mine === 'a' ? d.a : d.b).title : '';
  return (!rs ? '' : mineR ? `<div class="whymine"><div class="wmh"><span class="mut sm0">Senin notun · ${esc(myC)} dedin</span><button class="lnk danger" type="button" data-whydel="${esc(d.id)}">${ui.whyDelAsk === d.id ? 'Emin misin? Sil' : 'Sil'}</button></div><p>${esc(mineR.body)}</p></div>`
      : `<form class="whyf" data-whyf="${esc(d.id)}"><input maxlength="140" placeholder="Neden ${esc(myC)}? (isteğe bağlı)" aria-label="Seçimin için kısa not"><button class="btn sm" type="submit">Gönder</button></form><p class="mut sm0 whyrule">Her düelloya bir not yazabilirsin. Değiştirmek istersen notunu silip yeniden yazabilirsin.</p>`)
    + (!rs ? '<p class="mut sm0">Yükleniyor…</p>' : rs.filter(r => !r.mine).length ? `<ul class="whyl">${rs.filter(r => !r.mine).map(r => `<li><i class="wd w${esc(r.choice)}"></i><div><b>@${esc(r.username)}</b> <span class="mut">${esc((r.choice === 'a' ? d.a : d.b).title)} dedi</span><p>${esc(r.body)}</p></div><span class="wact">${r.mine ? '' : `<button class="lnk" type="button" data-report="${esc(r.id)}" data-d="${esc(d.id)}">Bildir</button>`}${adm && !r.mine ? `<button class="lnk" type="button" data-hide="${esc(r.id)}" data-d="${esc(d.id)}">Gizle</button>` : ''}</span></li>`).join('')}</ul>` : `<p class="mut sm0 whyempty">${mineR ? 'Başka not yazılmadı.' : 'Henüz not yazılmadı. İlk notu sen yaz.'}</p>`);
}
async function loadWhy(id) { ui.reasons = ui.reasons || {}; try { ui.reasons[id] = await api.reasons(id); } catch (e) { ui.reasons[id] = []; toast(tr(e.message)); } paintWhy(); }
const whyDuel = id => (ui.active || []).find(x => x.id === id) || (ui.closed || []).find(x => x.id === id);
function paintWhy() { const d = whyDuel(ui.whyId); if (!d || !$('#whyov').classList.contains('on')) return;
  $('#whysub').textContent = `${d.a.title} – ${d.b.title}`; $('#whybody').innerHTML = whyHtml(d); }
function openWhy(id) { ui.whyId = id; ui.whyDelAsk = null; ui.whyBack = document.activeElement; $('#whyov').classList.add('on'); document.body.classList.add('noscroll'); $('#whybody').innerHTML = '<p class="mut sm0">Yükleniyor…</p>'; paintWhy(); loadWhy(id); setTimeout(() => $('#whyx').focus(), 30); }
function closeWhy() { $('#whyov').classList.remove('on'); document.body.classList.remove('noscroll'); ui.whyId = null; if (ui.whyBack) ui.whyBack.focus(); }
$('#whyx').addEventListener('click', closeWhy);
$('#whybody').addEventListener('click', async e => { const b = e.target.closest('[data-whydel]'); if (!b) return; const id = Number(b.dataset.whydel) || b.dataset.whydel;
  if (ui.whyDelAsk !== id) { ui.whyDelAsk = id; paintWhy(); return; }
  ui.whyDelAsk = null; try { await api.delReason(id); toast('Notun silindi.'); await loadWhy(id); } catch (er) { toast(tr(er.message)); } });
$('#whyov').addEventListener('click', e => { if (e.target.id === 'whyov') closeWhy(); });
/* ---------- Paylaşım görseli (1080×1920, hikâye boyutu) ---------- */
function wrapText(g, text, x, y, maxW, lh, maxLines) {
  const words = String(text).split(/\s+/); let line = '', lines = [];
  for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line);
  if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, '') + '…'; }
  lines.forEach((l, i) => g.fillText(l, x, y + i * lh)); return y + lines.length * lh;
}
async function makeShare(o) {
  try { await Promise.all([document.fonts.load('800 100px "Plus Jakarta Sans"'), document.fonts.load('600 40px Inter')]); } catch (e) { }
  const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const J = '"Plus Jakarta Sans", Inter, sans-serif', I = 'Inter, sans-serif';
  g.fillStyle = '#141519'; g.fillRect(0, 0, W, H);
  const glow = (x, y, r, col) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(20,21,25,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
  glow(80, 380, 760, 'rgba(224,83,63,.55)'); glow(W, H - 360, 820, 'rgba(74,99,231,.55)');
  { const x = 90, y = 112, k = .72; g.fillStyle = '#eef1fe'; g.beginPath(); g.roundRect ? g.roundRect(x, y, 100 * k, 100 * k, 24 * k) : g.rect(x, y, 100 * k, 100 * k); g.fill();
    g.fillStyle = '#18181b'; g.fillRect(x + 42 * k, y + 44 * k, 16 * k, 40 * k);
    g.fillStyle = '#cc4431'; g.beginPath(); g.arc(x + 50 * k, y + 26 * k, 12 * k, Math.PI / 2, Math.PI * 1.5); g.fill();
    g.fillStyle = '#4059de'; g.beginPath(); g.arc(x + 50 * k, y + 26 * k, 12 * k, -Math.PI / 2, Math.PI / 2); g.fill(); }
  g.fillStyle = '#fff'; g.font = `800 60px ${J}`; g.textBaseline = 'middle'; g.fillText('İkilem', 186, 148); g.textBaseline = 'alphabetic';
  g.fillStyle = '#ffcf4a'; g.font = `600 42px ${I}`; let y = wrapText(g, o.kicker, 90, 420, 900, 56, 2);
  g.fillStyle = 'rgba(255,255,255,.7)'; g.font = `600 44px ${I}`; g.fillText('Benim seçimim', 90, y + 70);
  g.fillStyle = '#fff'; g.font = `800 112px ${J}`; y = wrapText(g, o.choice, 90, y + 200, 900, 120, 3);
  if (o.other) { g.fillStyle = 'rgba(255,255,255,.7)'; g.font = `500 46px ${I}`; y = wrapText(g, 'karşısında: ' + o.other, 90, y + 30, 900, 60, 2); }
  y = Math.max(y + 110, 1180);
  if (o.bar) {
    const [pa, pb] = o.bar; g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(90, y, 900, 30);
    g.fillStyle = '#e0533f'; g.fillRect(90, y, 900 * pa / 100, 30); g.fillStyle = '#4a63e7'; g.fillRect(90 + 900 * pa / 100, y, 900 * pb / 100, 30);
    g.font = `800 72px ${J}`; g.fillStyle = '#ff8473'; g.fillText('%' + pa, 90, y + 120); g.fillStyle = '#8d9cff'; const tb = '%' + pb; g.fillText(tb, 990 - g.measureText(tb).width, y + 120); y += 170;
  }
  g.fillStyle = '#fff'; g.font = `600 46px ${I}`; if (o.stat) y = wrapText(g, o.stat, 90, y + 40, 900, 60, 2);
  g.fillStyle = 'rgba(255,255,255,.65)'; g.font = `500 38px ${I}`; if (o.sub) wrapText(g, o.sub, 90, y + 30, 900, 52, 2);
  g.fillStyle = '#fff'; g.font = `800 64px ${J}`; g.fillText('Sen hangisini seçerdin?', 90, H - 230);
  g.fillStyle = 'rgba(255,255,255,.65)'; g.font = `500 40px ${I}`; g.fillText(o.url, 90, H - 160);
  return c;
}
async function openShare(o) {
  const c = await makeShare(o), url = c.toDataURL('image/png');
  $('#shimg').src = url; ui.shareCanvas = c; ui.shareText = o.text;
  let can = false; try { can = !!(navigator.canShare && navigator.canShare({ files: [new File([new Blob()], 'x.png', { type: 'image/png' })] })); } catch (e) { }
  $('#shgo').hidden = !can;
  ui.shareCan = can; const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  $('#shnote').textContent = can ? (ios ? 'Paylaş ile Instagram hikâyene ya da mesajlara gönder. Kaydet’e basınca açılan menüden “Görüntüyü Kaydet”i seçersen Fotoğraflar’a eklenir.' : 'Paylaş ile Instagram hikâyene ya da mesajlara gönderebilir, Kaydet ile cihazına indirebilirsin.') : 'Kaydet ile görseli indirebilirsin. Telefonda görsele basılı tutarak da kaydedebilirsin.';
  $('#shov').classList.add('on');
}
function saveShare() {
  const c = ui.shareCanvas; if (!c) return;
  c.toBlob(async b => {
    const f = new File([b], 'ikilem.png', { type: 'image/png' });
    const mobile = /iP(hone|ad|od)|Android/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (mobile && ui.shareCan) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = 'ikilem.png'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000); toast('Görsel indirildi.');
  }, 'image/png');
}
const siteUrl = () => (location.protocol.startsWith('http') && !/claude\.ai|claudeusercontent/.test(location.host) ? location.host + location.pathname.replace(/index\.html$/, '') : 'İkilem').replace(/\/$/, '');
function shareDuel(id) {
  const d = ui.active.find(x => x.id === id); if (!d || !d.mine) return;
  const t = d.votes_a + d.votes_b, pa = t ? Math.round(d.votes_a * 100 / t) : 50, me = d.mine === 'a' ? d.a : d.b, ot = d.mine === 'a' ? d.b : d.a, same = d.mine === 'a' ? pa : 100 - pa, tr0 = tourOf(d);
  openShare({ kicker: (tr0 ? tr0.title + ' · ' + RNAME(tr0.size, d.t_round) : CATS[d.a.category] + ' düellosu'), choice: me.title, other: ot.title, bar: d.mine === 'a' ? [pa, 100 - pa] : [100 - pa, pa], stat: `Benimle aynı fikirde olanlar: %${same}`, sub: `${t.toLocaleString('tr')} kişi oy verdi`, url: siteUrl(), text: `${me.title} mi ${ot.title} mı? Ben ${me.title} dedim. Sen hangisini seçerdin?` });
}
async function shareNat(tid) {
  const t = (ui.topics || []).find(x => x.id === tid), my = (ui.mineNat || {})[tid]; if (!t || !my) return;
  await loadCands(t);
  const k = t.candidates.find(c => c.id === my.candidate_id), r = await api.results(t.id), tot = sum(r);
  const order = [...t.candidates].sort((a, b) => (r[b.id] || 0) - (r[a.id] || 0)), rank = order.findIndex(c => c.id === k.id) + 1;
  openShare({ kicker: t.title, choice: k.title, other: null, bar: null, stat: tot ? `Türkiye genelinde ${rank}. sırada · %${pct(r[k.id] || 0, tot)}` : 'İlk oylardan biri benden', sub: api.me()?.city ? `${cityName(api.me().city)} adına oy verdim` : '', url: siteUrl(), text: `${t.title}: benim seçimim ${k.title}. Seninki ne?` });
}
function dRow(d) {
  const sc = `${d.votes_a.toLocaleString('tr')}–${d.votes_b.toLocaleString('tr')}`;
  if (!d.winner) return `<div class="drow"><span class="tag">${CATS[d.a.category]}</span><div><b>${esc(d.a.title)}</b> <span class="mut">ile</span> <b>${esc(d.b.title)}</b> <span class="mut">berabere kaldı</span></div><div class="num">${sc}</div></div>`;
  const t = d.votes_a + d.votes_b, aw = d.winner === d.a.id, W = aw ? d.a : d.b, L = aw ? d.b : d.a, wp = pct(aw ? d.votes_a : d.votes_b, t);
  return `<div class="drow"><span class="tag">${CATS[d.a.category]}</span><div><b>${esc(W.title)}</b> <span class="mut">kazandı · rakip: ${esc(L.title)}</span></div><div class="num"><b>%${wp}</b> <span class="mut">· ${sc} ·</span> <span class="up">+${esc(d.elo_change ?? 0)} puan</span></div></div>`;
}
const ST = { pending: 'Bekliyor', approved: 'Yayında', rejected: 'Reddedildi' };
function pRow(p, admin) {
  return `<div class="prow"><span class="tag">${CATS[p.category]}</span><div><b>${esc(p.a_title)}</b> <span class="mut">vs</span> <b>${esc(p.b_title)}</b>${admin ? ` <span class="mut">· @${esc(p.username)}</span>` : ''}</div>
  ${admin ? `<div class="acts"><button class="btn sm" data-ok="${esc(p.id)}">Onayla</button><button class="btn ghost sm" data-no="${esc(p.id)}">Reddet</button></div>` : `<span class="st st-${esc(p.status)}">${ST[p.status] || esc(p.status)}</span>`}</div>`;
}

// Hafıza: son veriyi tut, ekranı anında çiz, sunucudan gelen yeni veri farklıysa sessizce güncelle
const C = { m: new Map(),
  has(k) { return this.m.has(k); }, get(k) { return this.m.get(k)?.v; },
  fresh(k, ms = 15000) { const e = this.m.get(k); return !!e && Date.now() - e.t < ms; },
  set(k, v) { const s = JSON.stringify(v), e = this.m.get(k), ch = !e || e.s !== s; this.m.set(k, { v, s, t: Date.now() }); return ch; },
  clear(p) { for (const k of [...this.m.keys()]) if (!p || k.startsWith(p)) this.m.delete(k); } };
const cached = async (k, ms, fn) => { if (C.fresh(k, ms)) return C.get(k); const v = await fn(); C.set(k, v); return v; };
async function rKesfet() {
  if (ui.active) paintKesfet();
  const res = await Promise.all([api.duels('active'), api.duels('closed'), api.tournaments(), api.me() ? api.myDuelVotes() : Promise.resolve([]), api.me() ? api.myCupPredictions().catch(() => []) : Promise.resolve([])]);
  const [a, c, tours, dv, pr] = res, ch = C.set('kesfet', res);
  if (!ch && ui.active) return;
  ui.active = a; ui.closed = c; ui.tours = tours; ui.dv = dv; ui.cupPred = {}; (pr || []).forEach(x => { ui.cupPred[x.tournament_id] = x; });
  if (ui.v === 'duello') paintKesfet();
}
function refreshPts() { const k = todayKey(); if (ui.ptsDay === k) return; ui.ptsDay = k; setTimeout(async () => { try { await api.myPoints(); } catch (e) { } renderUser(); }, 400); }
// Oy verilen düello sonucu birkaç saniye gösterilir, sonra listenin altındaki "Oy verdiklerin" bölümüne kayar
function sinkLater(id) {
  clearTimeout(ui.sinkT);
  ui.sinkT = setTimeout(() => {
    if (ui.v !== 'duello' || ui.dtab === 'cup' || ui.cupPlay) return;
    const el = document.querySelector(`#live .duel[data-id="${id}"], #feat .duel[data-id="${id}"]`); if (!el) return;
    // Kullanıcı o kartla uğraşıyorsa (neden seçtiler, paylaş, yazı) bekle
    if (el.contains(document.activeElement) && document.activeElement !== document.body && !document.activeElement.classList.contains('pick')) return sinkLater(id);
    const d = (ui.active || []).find(x => String(x.id) === String(id)); if (!d || !d.mine) return; // oy geri alındıysa yerinde kalsın
    if (document.querySelector('.ov.on') || el.querySelector('input:focus, textarea:focus')) return sinkLater(id);
    el.classList.add('gone'); setTimeout(paintKesfet, 220);
  }, 3500);
}
function paintKesfet() {
  const grp = GROUPS.find(g => g.k === ui.fg), inF = d => !grp || (ui.f === 'all' ? grp.cats.includes(d.a.category) : d.a.category === ui.f);
  // Oy verilmemiş düellolar önce, oy verilenler en alta (kendi içinde bitiş saatine göre)
  const act = ui.active.filter(d => inF(d) && !d.tournament_id), fresh = d => !d.mine && !isSkip(d.id);
  const f = act.find(d => d.featured && fresh(d)) || act.find(fresh) || act.find(d => !d.mine) || act.find(d => d.featured) || act[0];
  $('#chips').innerHTML = filterHtml([{ k: 'all', l: 'Tümü' }, ...GROUPS.filter(g => g.cats.length)], ui.fg || 'all', grp ? grp.cats.map(c => ({ k: c, l: CATS[c], ic: CICON[c] })) : [], ui.f);
  $('#feat').innerHTML = f ? `<h2 class="ph0 fh">${f.featured ? 'Günün düellosu' : 'Öne çıkan düello'}</h2>` + card(f, true) : '<p class="empty">Bu kategoride şu an açık düello yok.</p>';
  $('#forme').innerHTML = ''; // "Senin için" bölümü kaldırıldı
  // Kupalar ayrı alt sekmede; düello listesinde yalnızca açık kupalar için tek satırlık şerit
  const tours = ui.tours || [], openT = tours.filter(t => t.status !== 'done' && cupRound(t).length);
  if (!tours.length) ui.dtab = 'duel';
  const cupMode = ui.dtab === 'cup';
  $('#dseg').innerHTML = tours.length ? `<div class="seg2 dsegb" role="tablist"><button type="button" role="tab" data-dtab="duel" aria-selected="${!cupMode}" class="${cupMode ? '' : 'on'}">Düellolar</button><button type="button" role="tab" data-dtab="cup" aria-selected="${cupMode}" class="${cupMode ? 'on' : ''}">Kupalar${openT.length ? ` <i class="segn">${openT.length}</i>` : ''}</button></div>` : '';
  $('#v-duello').classList.toggle('cupmode', cupMode);
  if (cupMode) { $('#cups').innerHTML = `<div class="cups">${tours.map(cupCard).join('')}</div>`; cdUpd(); return; }
  const stripT = openT.filter(t => !grp || grp.cats.includes(t.category));
  $('#cups').innerHTML = stripT.map(t => { const cur = cupRound(t), v = cur.filter(d => d.mine).length, end = Math.max(...cur.map(d => +d.ends_at));
    return `<button type="button" class="cupstrip" data-cupplay="${esc(t.id)}">${ico('cup')}<span class="cs-t"><b>${esc(t.title)}</b><span class="mut">${RNAME(t.size, t.round)} · ${v ? `${v}/${cur.length} oyladın` : `${cur.length} eşleşme`} · <span class="cd" data-end="${end}"></span></span></span><span class="cs-go">${v === cur.length ? 'Gör' : 'Oyla'} →</span></button>`; }).join('');
  const rest = act.filter(d => d !== f), todo = rest.filter(fresh), did = rest.filter(d => d.mine), sk = rest.filter(d => !d.mine && isSkip(d.id));
  // Yüzlerce kartı birden çizmemek için oy verilmemişler 20'şer gösterilir
  const LN = ui.liveN || 20, more = todo.length > LN ? `<button class="btn ghost gsub" type="button" data-livemore>${todo.length - LN} düello daha göster</button>` : '';
  $('#live').innerHTML = (todo.slice(0, LN).map(d => card(d, false)).join('') + more + (did.length || sk.length ? (todo.length ? '' : '<p class="empty gsub">Açık düellolarının hepsine oy verdin. Yenileri geldikçe burada en üstte görünecek.</p>') + (did.length ? `<h3 class="gsub">Oy verdiklerin · ${did.length}</h3>` : '') + did.map(d => card(d, false)).join('') : '') + (sk.length ? `<h3 class="gsub">Geçtiklerin · ${sk.length}</h3>` + sk.map(d => card(d, false)).join('') : '')) || '<p class="empty">Başka açık düello yok.</p>';
  $('#done').innerHTML = ui.closed.filter(inF).map(dRow).join('') || '<p class="empty">Henüz sonuçlanan düello yok.</p>';
  cdUpd();
}
async function rLider() {
  const mode = ui.lbMode || 'eser';
  $('#lbmode').innerHTML = `<div class="seg2 lbm" role="tablist"><button type="button" role="tab" data-lbm="eser" aria-selected="${mode === 'eser'}" class="${mode === 'eser' ? 'on' : ''}">Eserler</button><button type="button" role="tab" data-lbm="kisi" aria-selected="${mode === 'kisi'}" class="${mode === 'kisi' ? 'on' : ''}">Kullanıcılar</button></div>`;
  $('#lblead').textContent = mode === 'eser' ? 'Sıralama yalnızca Düello sekmesindeki sonuçlara göre yapılır. Her eser 0 puanla başlar; düelloyu kazanan puan alır, kaybeden puan kaybeder, yani sevilmeyen eserler eksiye düşebilir. Güçlü bir rakibi yenmek daha çok puan getirir, zayıf bir rakibe kaybetmek daha çok puan götürür.' : 'Kullanıcılar yıldızlarına göre sıralanır. Yıldız; seçtiğin eser kazandığında, her gün oy verdiğinde ve kupa şampiyonunu bildiğinde gelir.';
  if (mode === 'kisi') {
    const dd = ui.lbDays ?? 7;
    $('#tabs').innerHTML = `<div class="subs"><button type="button" class="fsub ${dd === 7 ? 'on' : ''}" data-lbd="7">Bu hafta</button><button type="button" class="fsub ${dd === 30 ? 'on' : ''}" data-lbd="30">Bu ay</button><button type="button" class="fsub ${dd === 0 ? 'on' : ''}" data-lbd="0">Tüm zamanlar</button></div>`;
    const us = await cached('pb' + dd, 30000, () => api.pointsBoard(dd)), me = api.me();
    $('#lb').innerHTML = us.length ? us.map((u, i) => { const L = lvl(u.total); return `<li class="lr ur ${L.i >= 5 ? 'gold' : ''} ${i === 0 ? 'first' : ''} ${me && me.username === u.username ? 'me' : ''}"><span class="rk">${i + 1}</span>${avHtml(u.avatar, u.username, 'lbav') || `<span class="lvb l${L.i}">${ico('star')}</span>`}<div><b>@${esc(u.username)}</b><span class="mut">${esc(L.name)}</span></div><div class="elo"><b>${Number(u.pts).toLocaleString('tr')}</b><span class="mut pu">yıldız</span></div></li>`; }).join('')
      : '<li class="empty">Bu dönemde henüz yıldız kazanan yok. Oy ver, ilk sen ol.</li>';
    return;
  }
  const lg = gOfCat(ui.lb) || GROUPS[0];
  $('#tabs').innerHTML = filterHtml(GROUPS.filter(g => g.cats.length), lg.k, lg.cats.map(c => ({ k: c, l: CATS[c], ic: CICON[c] })), ui.lb);
  const ws = await cached('lb' + ui.lb, 30000, () => api.board(ui.lb));
  if (!ws.length) { $('#lb').innerHTML = '<li class="empty">Bu kategoride henüz eser yok.</li>'; return; }
  const mx = ws[0].elo, mn = ws[ws.length - 1].elo;
  $('#lb').innerHTML = ws.map((w, i) => `<li class="lr ${i === 0 ? 'first' : ''}"><span class="rk">${i + 1}</span>${hasImg(w) ? `<button type="button" class="media th zb" ${zAttr(w)}><img src="${esc(w.image_url)}" alt="" loading="lazy"></button>` : media(w, 'th')}<div><b>${esc(w.title)}${otH(w)}</b><span class="mut">${esc(w.subtitle || '')}</span></div><span class="rec">${w.wins} galibiyet · ${w.losses} mağlubiyet</span><div class="elo"><span class="eb"><i style="width:${Math.round(25 + 75 * (w.elo - mn) / ((mx - mn) || 1))}%"></i></span><b class="${w.elo > 1500 ? 'pos' : w.elo < 1500 ? 'neg' : ''}">${eloTxt(w.elo)}</b><span class="mut pu">puan</span></div></li>`).join('');
}
/* ---------- Yıldızlar ---------- */
const RSN = { win: 'Seçtiğin kazandı', draw: 'Berabere biten düello', daily: 'Günün ilk oyu', streak: '7 günlük seri', cup: 'Kupa şampiyonu tahmini' };
function ptsPanel(me, mp) {
  const P = +(mp?.points ?? me.points) || 0, L = lvl(P), acc = mp && mp.settled ? Math.round(mp.correct * 100 / mp.settled) : null;
  const perks = PERKS.map(([n, t]) => `<li class="${P >= n ? 'got' : ''}">${ico(P >= n ? 'ok' : 'lock')}<span>${esc(t)}</span><em>${n.toLocaleString('tr')}</em></li>`).join('');
  const log = (mp?.log || []).slice(0, 8).map(l => `<li><span>${esc(RSN[l.reason] || l.reason)}${l.label ? `<span class="mut"> · ${esc(l.label)}</span>` : ''}</span><b>+${l.amount}</b></li>`).join('');
  return `<div class="panel pts"><div class="ptop"><div class="plv"><span class="lvb l${L.i}">${ico('star')}</span><div><span class="mut">Seviye</span><b>${esc(L.name)}</b></div></div><div class="pnum"><b>${P.toLocaleString('tr')}</b><span class="mut">yıldız${mp?.rank ? ` · ${mp.rank}. sırada` : ''}</span></div></div>
  <div class="pbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${L.pct}" aria-label="Sonraki seviyeye ilerleme"><i style="width:${L.pct}%"></i></div>
  <p class="mut sm0">${L.next ? `${esc(L.nextName)} seviyesine <b>${(L.next - P).toLocaleString('tr')}</b> yıldız kaldı.` : 'En yüksek seviyedesin.'}${acc !== null ? ` · Seçtiklerinin %${acc}'i kazandı (${mp.correct}/${mp.settled})` : ''}</p>
  <details class="phow"><summary>Yıldız nasıl kazanılır?</summary><ul><li>Günün ilk oyu: <b>3</b></li><li>7 gün üst üste oy: <b>+15</b></li><li>Seçtiğin eser düelloyu kazanırsa: <b>4</b> (çekişmeli bittiyse <b>6</b>)</li><li>Berabere biten düello: <b>2</b></li><li>Kupa şampiyonunu ilk turda bilmek: <b>40</b></li></ul><p class="mut sm0">Yıldızlar düello bitince verilir. Oy verene kadar sonuçlar gizli kalır.</p></details>
  <h3>Ayrıcalıklar</h3><ul class="perks">${perks}</ul>${log ? `<h3>Son kazançlar</h3><ul class="plog">${log}</ul>` : ''}</div>`;
}
/* ---------- Profil: seri, uyum, rozetler ---------- */
async function profStats(me, ts, mine, dv) {
  const [no, rc] = await Promise.all([api.memberNo().catch(() => null), api.myReasonCount().catch(() => 0)]);
  const dk = t => { const x = new Date(t); return `${x.getFullYear()}-${x.getMonth() + 1}-${x.getDate()}`; };
  const days = new Set([...dv.map(x => x.created_at), ...Object.values(mine).map(v => v.created_at)].filter(Boolean).map(dk));
  let cur = 0; { const d = new Date(); if (!days.has(dk(d))) d.setDate(d.getDate() - 1); while (days.has(dk(d))) { cur++; d.setDate(d.getDate() - 1); } }
  let best = 0; { let run = 0, prev = null; [...days].map(s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).getTime(); }).sort((x, y) => x - y).forEach(t => { run = prev !== null && Math.round((t - prev) / 864e5) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = t; }); }
  // Uyum: seçimin çoğunlukla (Türkiye'nin ya da şehrinin birincisiyle / düellonun önde gidenle) aynı mı
  const lead = o => { let b = null; for (const k in o) if (o[k] > 0 && (b === null || o[k] > o[b])) b = k; return b === null ? null : Number(b); };
  const voted = ts.filter(t => mine[t.id]);
  const rs = await Promise.all(voted.map(t => Promise.all([api.results(t.id), me.city ? api.results(t.id, me.city) : Promise.resolve(null)])));
  let agT = 0, nT = 0, agC = 0, nC = 0;
  voted.forEach((t, i) => { const my = mine[t.id].candidate_id, ln = lead(rs[i][0]), lc2 = rs[i][1] ? lead(rs[i][1]) : null; if (ln !== null) { nT++; if (ln === my) agT++; } if (lc2 !== null) { nC++; if (lc2 === my) agC++; } });
  let wins = 0, cupV = 0; const cat = {};
  dv.forEach(x => {
    const d = x.duel; if (!d) return; const g = gOfCat(d.a.category)?.k; if (g) cat[g] = (cat[g] || 0) + 1; if (d.tournament_id) cupV++;
    let side = null; if (d.status === 'closed') { if (d.winner) side = d.winner === d.a.id ? 'a' : 'b'; } else if (d.votes_a !== d.votes_b) side = d.votes_a > d.votes_b ? 'a' : 'b';
    if (side) { nT++; if (side === x.choice) agT++; } if (d.status === 'closed' && side === x.choice) wins++;
  });
  const total = dv.length + voted.length, P = (v, n) => `${Math.min(v, n)}/${n}`;
  const B = [
    ['İlk adım', 'İlk seçimini yap.', total >= 1, P(total, 1)], ['Meraklı', '10 düelloda oy ver.', dv.length >= 10, P(dv.length, 10)],
    ['Tutkulu', '50 düelloda oy ver.', dv.length >= 50, P(dv.length, 50)], ["Türkiye'nin sesi", 'Bütün Türkiye konularında oy ver.', voted.length >= ts.length && ts.length > 0, P(voted.length, ts.length)],
    ['Kâhin', 'Seçtiğin taraf 5 düelloda kazansın.', wins >= 5, P(wins, 5)], ['Sinefil', 'Film ve dizi düellolarında 10 oy ver.', (cat.ekran || 0) >= 10, P(cat.ekran || 0, 10)],
    ['Kitap kurdu', 'Edebiyat düellolarında 5 oy ver.', (cat.edebiyat || 0) >= 5, P(cat.edebiyat || 0, 5)], ['Meloman', 'Müzik düellolarında 5 oy ver.', (cat.muzik || 0) >= 5, P(cat.muzik || 0, 5)],
    ['Oyuncu', 'Oyun düellolarında 5 oy ver.', ((cat.oyun || 0) + (cat.masa || 0)) >= 5, P((cat.oyun || 0) + (cat.masa || 0), 5)], ['Kupa takipçisi', 'Bir kupa düellosunda oy ver.', cupV >= 1, P(cupV, 1)],
    ['Yorumcu', 'Bir düelloya not yaz.', rc >= 1, P(rc, 1)], ['3 günlük seri', '3 gün üst üste oy ver.', best >= 3, P(best, 3)],
    ['Haftalık seri', '7 gün üst üste oy ver.', best >= 7, P(best, 7)], ['Aylık seri', '30 gün üst üste oy ver.', best >= 30, P(best, 30)],
    ['Öncü', 'İlk 100 üyeden biri ol.', !!no && no <= 100, no ? `${no}. üye` : '']
  ];
  const earned = B.filter(b => b[2]).length, city = me.city ? cityName(me.city) : null;
  $('#pstats').innerHTML = `<div class="stats">
    <div class="stat"><span class="sk">${ico('flame')}Seri</span><b>${cur} gün</b><span class="mut">En uzun seri: ${best} gün</span></div>
    <div class="stat"><span class="sk">Türkiye ile uyum</span><b>${nT ? '%' + pct(agT, nT) : '–'}</b><span class="mut">${nT ? `Çoğunlukla aynı: ${agT} / ${nT} seçim` : 'Oy verdikçe hesaplanır'}</span></div>
    <div class="stat"><span class="sk">${city ? esc(city) + ' ile uyum' : 'Şehrinle uyum'}</span><b>${nC ? '%' + pct(agC, nC) : '–'}</b><span class="mut">${nC ? `Çoğunlukla aynı: ${agC} / ${nC} konu` : city ? 'Türkiye sekmesinde oy verdikçe hesaplanır' : 'Şehrini seçince hesaplanır'}</span></div>
  </div>
  <h2>Rozetler <span class="mut cnt2">${earned} / ${B.length}</span></h2>
  <div class="badges">${B.map(b => `<div class="badge ${b[2] ? 'got' : ''}"><span class="bi">${ico('medal')}</span><div><b>${esc(b[0])}</b><span>${esc(b[1])}</span></div><em>${b[2] ? 'Kazanıldı' : esc(b[3])}</em></div>`).join('')}</div>`;
}
// Bildirimler
const PUSH_OK = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const STANDALONE = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const swReg = () => PUSH_OK ? navigator.serviceWorker.register('sw.js').catch(() => null) : Promise.resolve(null);
const b64u = s => { const p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, c => c.charCodeAt(0)); };
async function pushSubNow() { const reg = await swReg(); return reg ? reg.pushManager.getSubscription() : null; }
function paintSnd() {
  const el = $('#psnd'); if (!el) return;
  el.innerHTML = `<h2 class="ph0">${ico('song')}Sesler</h2><label class="ntog"><input type="checkbox" id="sndon" ${SND.on() ? 'checked' : ''}><span><b>Oy seslerini aç</b><small class="mut">Düelloda seçim yapınca kısa bir tık, Türkiye oylamasında bir çan sesi. Telefon sessizdeyse duyulmayabilir.</small></span></label>`;
}
document.addEventListener('change', e => { if (e.target.id === 'sndon') { SND.set(e.target.checked); if (e.target.checked) SND.play('ding', true); toast(e.target.checked ? 'Sesler açıldı.' : 'Sesler kapatıldı.'); } });
async function paintNotif() {
  const el = $('#pnotif'), me = api.me(); el.hidden = !me; if (!me) return;
  const head = `<h2 class="ph0" id="pnt">${ico('bell')}Bildirimler</h2>`;
  if (!PUSH_OK || !CFG.vapid) {
    el.innerHTML = head + (IOS && !STANDALONE
      ? `<p class="mut">iPhone'da bildirim almak için siteyi ana ekrana eklemen gerekiyor: Safari'de <b>Paylaş</b> düğmesine dokun, <b>Ana Ekrana Ekle</b>'yi seç, sonra İkilem'i ana ekrandaki simgeden açıp buraya dön.</p>`
      : '<p class="mut">Bu tarayıcı bildirimleri desteklemiyor.</p>');
    return;
  }
  const sub = await pushSubNow(), perm = Notification.permission, on = !!sub && perm === 'granted';
  let pr = { results: true, daily: true, cups: true }; if (on) { try { pr = await api.pushPrefs(); } catch (e) { } }
  const chk = (k, l, d) => `<label class="ntog"><input type="checkbox" data-npref="${k}" ${pr[k] ? 'checked' : ''}><span><b>${l}</b><small class="mut">${d}</small></span></label>`;
  el.innerHTML = head + (perm === 'denied'
    ? '<p class="mut">Bildirim izni bu tarayıcıda engellenmiş. Tarayıcı ayarlarından İkilem için bildirimlere izin verip sayfayı yenile.</p>'
    : on ? `<p class="mut sm0">Bu cihazda bildirimler açık.</p><div class="ntogs">${chk('results', 'Düello sonuçları', 'Seçtiğin düello bitince kazanan ve kazandığın yıldızlar')}${chk('daily', 'Günün düellosu', 'Her gün öğlene doğru, henüz seçim yapmadıysan')}${chk('cups', 'Kupa turları', 'Kupada yeni tur başladığında')}</div>
      <div class="row"><button class="btn ghost sm" type="button" id="ntest">Deneme bildirimi gönder</button><button class="btn ghost sm" type="button" id="noff">Bu cihazda kapat</button></div>`
      : `<p class="mut sm0">Seçtiğin düello bitince sonucu, her gün de günün düellosunu bildirim olarak al.</p><div class="row"><button class="btn sm" type="button" id="non">Bildirimleri aç</button></div>`)
    + '<p class="msg" id="nmsg" role="status"></p>';
}
document.addEventListener('click', async e => {
  const t = e.target.closest('#non,#noff,#ntest'); if (!t) return; const m = $('#nmsg'); t.disabled = true;
  try {
    if (t.id === 'non') {
      const p = await Notification.requestPermission(); if (p !== 'granted') { await paintNotif(); return; }
      const reg = await swReg(); await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(CFG.vapid) });
      await api.pushSub(sub.toJSON()); await paintNotif(); msg($('#nmsg'), 'Bildirimler açıldı. İstersen deneme bildirimi gönder.', 'ok');
    } else if (t.id === 'noff') {
      const sub = await pushSubNow(); if (sub) { await api.pushUnsub(sub.endpoint).catch(() => { }); await sub.unsubscribe(); }
      await paintNotif(); msg($('#nmsg'), 'Bu cihazda bildirimler kapatıldı.', 'ok');
    } else { await api.pushTest(); msg(m, 'Deneme bildirimi gönderildi, birkaç saniye içinde gelir.', 'ok'); }
  } catch (er) { msg($('#nmsg') || m, tr(er.message), 'err'); } finally { if (document.body.contains(t)) t.disabled = false; }
});
document.addEventListener('change', async e => { const c = e.target.closest('[data-npref]'); if (!c) return;
  const p = {}; document.querySelectorAll('[data-npref]').forEach(x => { p[x.dataset.npref] = x.checked; });
  try { await api.setPushPrefs(p); msg($('#nmsg'), 'Tercihin kaydedildi.', 'ok'); } catch (er) { msg($('#nmsg'), tr(er.message), 'err'); } });
async function rProfil() {
  const me = api.me();
  $('#pacts').innerHTML = me ? `<button class="btn ghost sm" type="button" data-act="city">${me.city ? 'Şehrini değiştir' : 'Şehrini seç'}</button><button class="btn ghost sm" type="button" id="pwchange">Şifreni değiştir</button><button class="btn ghost sm" type="button" id="logout">Çıkış yap</button>`
    : '<button class="btn ghost sm" type="button" id="loginBtn2">Giriş yap</button><button class="btn sm" type="button" data-act="signup">Üye ol</button>';
  $('#ptitle').innerHTML = me ? `<button type="button" class="avbtn" id="avbtn" aria-label="Profil simgeni değiştir">${avHtml(me.avatar, me.username, 'pf') || `<span class="uav pf none" aria-hidden="true">${ico('plus')}</span>`}<span class="avedit">${ico('pen')}</span></button><span>@${esc(me.username)}</span>` : 'Profil';
  $('#pmail').hidden = !me?.email; if (me?.email) $('#pmail').innerHTML = `${ico('mail')}<span>${esc(me.email)}</span><span class="mut">· yalnızca sen görürsün</span>`;
  $('#delacc').hidden = !me; if (!me) $('#delacc').open = false; paintNotif(); paintSnd();
  if (!me) {
    $('#plead').textContent = 'Oylarını takip etmek ve düello önermek için giriş yap.';
    ['#pnat', '#pduel', '#mine'].forEach(s => { $(s).innerHTML = '<p class="empty">Giriş yaptığında burada görünecek.</p>'; });
    $('#pstats').innerHTML = ''; $('#ppoints').innerHTML = '';
    return;
  }
  const [ts, mine, dv, sg, mp] = await Promise.all([getTopics(), api.myNational(), api.myDuelVotes(), api.mySugg(), api.myPoints().catch(() => null)]);
  $('#ppoints').innerHTML = ptsPanel(me, mp); renderUser();
  const canSug = me.is_admin || (+me.points || 0) >= 50;
  $('#oform').hidden = !canSug; $('#olock').hidden = canSug;
  if (!canSug) $('#olock').innerHTML = `${ico('lock')}<span>Düello önermek için <b>50 yıldız</b> (Meraklı seviyesi) gerekiyor. Şu an <b>${+me.points || 0}</b> yıldızın var. Her gün oy vererek ve doğru tahminlerle yıldız toplayabilirsin.</span>`;
  const nCount = Object.keys(mine).length;
  $('#plead').textContent = `${me.city ? cityName(me.city) : 'Şehir seçilmedi'} · ${dv.length} düello oyu · ${nCount}/${ts.length} Türkiye oyu`;
  const voted = ts.filter(t => mine[t.id]), todo = ts.filter(t => !mine[t.id]);
  await needCands(voted.map(t => mine[t.id].candidate_id));
  $('#pnat').innerHTML = (voted.map(t => {
    const v = mine[t.id], k = candOf(t, v.candidate_id);
    const st = v.status === 'quarantine' ? 'İncelemede' : v.changes >= chLim(me) ? 'Kesin' : 'Değiştirilebilir';
    return `<a class="nrow" href="#turkiye" data-goto="${esc(t.slug)}"><span class="tag">${esc(SHORT[t.slug] || t.title)}</span><b class="pick2"><i style="background:${esc(k?.color || '#888')}"></i>${esc(k?.title || '')}</b><span class="st ${v.changes ? 'st-approved' : 'st-pending'}">${st}</span></a>`;
  }).join('') || '<p class="empty">Henüz hiçbir konuda oy vermedin.</p>')
    + (todo.length ? `<div class="todo-wrap"><p class="mut sm0 mt">Oy vermediğin konular</p><div class="todo">${todo.map(t => `<a href="#turkiye" data-goto="${esc(t.slug)}">${ico(t.kind)}${esc(SHORT[t.slug] || t.title)}</a>`).join('')}</div></div>` : '');
  $('#pduel').innerHTML = dv.map(x => {
    const d = x.duel; if (!d) return '';
    const mineW = x.choice === 'a' ? d.a : d.b, t = d.votes_a + d.votes_b, my = x.choice === 'a' ? d.votes_a : d.votes_b;
    const res = d.status === 'active' ? `Devam ediyor · %${pct(my, t)}` : !d.winner ? 'Berabere' : d.winner === mineW.id ? 'Seçtiğin kazandı' : 'Seçtiğin kaybetti';
    const cls = d.status === 'active' ? 'st-pending' : !d.winner ? '' : d.winner === mineW.id ? 'st-approved' : 'st-rejected';
    return `<div class="prow"><span class="tag">${CATS[d.a.category] || ''}</span><div><span class="mut">Seçimin:</span> <b>${esc(mineW.title)}</b> <span class="mut nw2">· ${esc(d.a.title)} – ${esc(d.b.title)}</span></div><span class="st ${cls}">${res}</span></div>`;
  }).join('') || '<p class="empty">Henüz düelloda oy vermedin. Düello sekmesinden başlayabilirsin.</p>';
  $('#mine').innerHTML = sg.length ? sg.map(p => pRow(p, false)).join('') : '<p class="empty">Henüz öneri göndermedin.</p>';
  await profStats(me, ts, mine, dv);
}
async function fillDuelSel() {
  const ws = await api.works($('#dcat').value), a = $('#da').value, b = $('#db').value;
  const o = '<option value="">Seç…</option>' + ws.map(w => `<option value="${esc(w.id)}">${esc(w.title)}</option>`).join('');
  $('#da').innerHTML = o; $('#db').innerHTML = o; $('#da').value = a; $('#db').value = b;
}
async function fillTList() {
  const ws = await api.board($('#tcat').value), n = +$('#tsize').value;
  $('#tlist').innerHTML = ws.map((w, i) => `<label class="ck2"><input type="checkbox" value="${esc(w.id)}" ${i < n ? 'checked' : ''}><span>${esc(w.title)}</span><em>${eloTxt(w.elo)}</em></label>`).join('') || '<p class="empty">Bu kategoride eser yok.</p>';
  updTCount();
}
function updTCount() { const n = document.querySelectorAll('#tlist input:checked').length, need = +$('#tsize').value; $('#tcount').textContent = `${n} / ${need} seçildi`; }
/* ---------- Sistem sağlığı: arka plan işleri ve hızlı müdahale ---------- */
const JOBS = {
  'ikilem-close-duels': { l: 'Düello sonuçlandırma', d: 'Süresi dolan düelloları her dakika kapatır, kazananı belirler, yıldızları dağıtır.', fix: 'close', fl: 'Şimdi sonuçlandır', crit: true },
  'ikilem-auto-duels': { l: 'Otomatik düello açma', d: 'Otomatik düello açıksa 20 dakikada bir eksik düelloları tamamlar.', fix: 'autofill', fl: 'Şimdi çalıştır' },
  'ikilem-advance-tournaments': { l: 'Kupa turları', d: 'Kupa eşleşmeleri bitince bir sonraki tura geçirir.', fix: 'advance', fl: 'Şimdi çalıştır', crit: true },
  'ikilem-push': { l: 'Bildirim gönderme', d: 'Düello sonuçlarını bildirimleri açık kullanıcılara 5 dakikada bir gönderir.', fix: 'push', fl: 'Şimdi gönder' },
  'ikilem-push-daily': { l: 'Günün düellosu bildirimi', d: 'Her sabah günün düellosunu duyurur.' },
  'ikilem-push-clean': { l: 'Bildirim temizliği', d: 'Geçersiz bildirim kayıtlarını siler.' },
  'ikilem-flag-bursts': { l: 'Şüpheli oy denetimi', d: 'Aynı ağdan yığılan oyları karantinaya alır.' },
  'ikilem-fill-images': { l: 'Görsel arama', d: 'Görseli eksik eserlere görsel bulur.', fix: 'images', fl: 'Şimdi ara' },
  'ikilem-copy-images': { l: 'Görsel eşleme', d: 'Aynı eserin görselini düello ve Türkiye listesi arasında paylaştırır.' },
  'ikilem-clean-visits': { l: 'Ziyaret temizliği', d: 'Eski ziyaret kayıtlarını siler.' },
  'ikilem-cron-log-cleanup': { l: 'Kayıt temizliği', d: 'Eski iş kayıtlarını siler.' },
  'ikilem-trq': { l: 'Kitap kapağı yenileme', d: 'Kitap kapaklarını Türkçe baskılarla değiştiren geçici iş.' },
  'ikilem-ft': { l: 'Film adları', d: 'Geçici iş.' },
};
function errTr(m) { m = String(m || ''); if (/does not exist/.test(m)) return 'Kodda bir tablo ya da işlev bulunamıyor (yazılım hatası). Geçici çözüm: düğmeyle elle çalıştırmayı dene; yine olmazsa düzeltilmesi gerekir.';
  if (/timeout|timed out/i.test(m)) return 'İşlem zaman aşımına uğradı. Bir sonraki çalışmada genelde düzelir.'; if (/permission|yetki/i.test(m)) return 'Yetki hatası.'; if (/duplicate|unique/i.test(m)) return 'Aynı kayıt iki kez eklenmeye çalışıldı; çoğunlukla zararsız.'; return 'Beklenmedik hata.'; }
async function rHealth() {
  const el = $('#ahealth'); if (!el) return;
  let h; try { h = await api.health(); } catch (e) { el.innerHTML = `<p class="empty">${esc(tr(e.message))}</p>`; return; }
  const jobs = (h.jobs || []).filter(j => j.active !== false), bad = jobs.filter(j => j.last_status === 'failed'), ov = +h.overdue || 0;
  const ok2 = !bad.length && !ov, st = h.site || {};
  const tm = t => t ? new Date(t).toLocaleString('tr', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—';
  el.innerHTML = `<div class="hsum ${ok2 ? 'ok' : 'bad'}"><b>${ok2 ? 'Her şey yolunda' : 'Dikkat gereken sorun var'}</b><span>${ok2 ? 'Arka plan işleri sorunsuz çalışıyor.' : [ov ? `Süresi dolduğu hâlde kapanmamış ${ov} düello var.` : '', bad.length ? `${bad.length} arka plan işi hata veriyor.` : ''].filter(Boolean).join(' ')}</span>
    <button class="btn ghost sm" type="button" id="hRef">Yenile</button></div>
    ${ov ? `<div class="hrow bad"><div><b>Sonuçlanmayı bekleyen düellolar: ${ov}</b><p class="mut sm0">En eskisinin süresi ${tm(h.oldest_overdue)} tarihinde doldu. Kullanıcılar bunları "Sonuçlanıyor…" olarak görür.</p></div><button class="btn sm" type="button" data-hfix="close">Hepsini şimdi sonuçlandır</button></div>` : ''}
    ${st.maintenance || st.duels_paused || st.national_paused ? `<div class="hrow warn"><div><b>${[st.maintenance && 'Bakım modu açık', st.duels_paused && 'Düello oylaması durduruldu', st.national_paused && 'Türkiye oylaması durduruldu'].filter(Boolean).join(' · ')}</b><p class="mut sm0">Denetim sekmesindeki Site kontrolünden açabilirsin.</p></div></div>` : ''}
    <details class="hjobs" ${bad.length ? 'open' : ''}><summary>Arka plan işleri (${jobs.length})</summary>
    ${jobs.map(j => { const m = JOBS[j.name] || { l: j.name, d: '' }, f = j.last_status === 'failed';
      return `<div class="hrow ${f ? 'bad' : ''}"><div><b><i class="hdot ${f ? 'r' : j.last_status ? 'g' : ''}"></i>${esc(m.l)}</b><p class="mut sm0">${esc(m.d)} Son çalışma: ${tm(j.last_at)}${f ? ` · son 10 çalışmanın ${j.fails}'i hatalı` : ''}.</p>
        ${f ? `<p class="herr">${esc(errTr(j.last_msg))}</p><details class="htech"><summary>Teknik ayrıntı</summary><code>${esc(j.last_msg || '')}</code></details>` : ''}</div>
        ${m.fix ? `<button class="btn ${f ? '' : 'ghost'} sm" type="button" data-hfix="${m.fix}">${m.fl}</button>` : ''}</div>`; }).join('')}</details>
    <p class="msg" id="hmsg" role="status"></p>`;
  const tab = document.querySelector('.atabs [data-at="durum"]'); if (tab) tab.classList.toggle('alert', !ok2);
}
document.addEventListener('click', async e => {
  if (e.target.id === 'hRef') return rHealth();
  const b = e.target.closest('[data-hfix]'); if (!b) return;
  if (!await confirmBox({ title: `${b.textContent.trim()}?`, text: 'Bu arka plan işi şimdi elle bir kez çalıştırılacak. Normalde kendiliğinden çalışır; takıldığında kullanılır.' })) return;
  b.disabled = true; try { const r = await api.fix(b.dataset.hfix); msg($('#hmsg'), r || 'Tamam.', 'ok'); C.clear(); setTimeout(rHealth, 1500); } catch (er) { msg($('#hmsg'), tr(er.message), 'err'); b.disabled = false; }
});
async function rStats() {
  rHealth();
  const el = $('#astats'); if (!el) return;
  let s; try { s = await api.adminStats(); } catch (e) { el.innerHTML = `<p class="empty">${esc(tr(e.message))}</p>`; return; }
  const n = x => Number(x || 0).toLocaleString('tr'), tile = (k, v, sub, ic) => `<div class="stt"><span class="sk">${ic ? ico(ic) : ''}${k}</span><b>${n(v)}</b>${sub ? `<span class="mut">${sub}</span>` : ''}</div>`;
  const dl = s.daily || [], mx = Math.max(1, ...dl.map(d => Math.max(+d.visitors, +d.duel_votes + +d.nat_votes)));
  const days = dl.map(d => { const v = +d.visitors, o = +d.duel_votes + +d.nat_votes, dt = new Date(d.day + 'T12:00:00'); return `<div class="dc" title="${dt.toLocaleDateString('tr', { day: 'numeric', month: 'long' })}: ${v} ziyaretçi, ${o} oy, ${d.signups} yeni üye"><div class="bars"><i class="bv" style="height:${v / mx * 100}%"></i><i class="bo" style="height:${o / mx * 100}%"></i></div><span>${dt.getDate()}</span></div>`; }).join('');
  const td = (s.top_duels || []).map(d => { const t = d.votes_a + d.votes_b, p = t ? Math.round(d.votes_a * 100 / t) : 50; return `<li><span class="tag">${CATS[d.category] || ''}</span><div><b>${esc(d.a)}</b> <span class="mut">–</span> <b>${esc(d.b)}</b><span class="mut sm1">${t ? `%${p} – %${100 - p} · ${n(t)} oy` : 'Henüz oy yok'} · <span data-end="${+d.ends_at}"></span></span></div></li>`; }).join('');
  const tp = (s.topics || []).map(t => `<li><div><b>${esc(t.title)}</b><span class="mut sm1">${t.leader ? `Önde: ${esc(t.leader)} (${n(t.leader_votes)} oy)` : 'Henüz oy yok'}</span></div><em>${n(t.total)} oy</em></li>`).join('');
  const bd = $('#abadge'), nb = (+s.pending_sugg || 0) + (+s.quarantine || 0); if (bd) { bd.hidden = !nb; bd.textContent = nb; }
  el.innerHTML = `<div class="sth"><h2 class="ph0">Güncel durum</h2><button class="btn ghost sm" id="stRef" type="button">Yenile</button></div>
  <div class="stg">${tile('Bugün ziyaretçi', s.visitors_today, `7 gün: ${n(s.visitors_7d)} · 30 gün: ${n(s.visitors_30d)}`, 'eye')}${tile('Üyeler', s.users_total, `Bugün +${n(s.users_today)}`, 'person')}${tile('Düello oyları', s.duel_votes_total, `Bugün ${n(s.duel_votes_today)}`, 'cup')}${tile('Türkiye oyları', s.nat_votes_total, `Bugün ${n(s.nat_votes_today)}`, 'pin')}${tile('Açık düello', s.active_duels, `24 saatte biten: ${n(s.ending_24h)}`)}${tile('Süren kupa', s.open_cups)}${tile('Bekleyen öneri', s.pending_sugg)}${tile('İncelemedeki oy', s.quarantine)}${tile('Yazılan not', s.reasons)}</div>
  <div class="panel chart"><div class="sth"><h3>Son 14 gün</h3><span class="lg"><i class="bv"></i>Ziyaretçi <i class="bo"></i>Oy</span></div><div class="days">${days}</div></div>
  <div class="cols2"><div class="panel"><h3>En çok oy alan açık düellolar</h3><ol class="tl">${td || '<p class="empty">Açık düello yok.</p>'}</ol></div>
  <div class="panel"><h3>Türkiye konuları</h3><ul class="tl tp">${tp || '<p class="empty">Konu yok.</p>'}</ul></div></div>`;
  cdUpd();
}
async function rAdmin() {
  const adm = !!api.me()?.is_admin; $('#adm-lock').hidden = adm; $('#adm-body').hidden = !adm; if (!adm) return;
  ui.at = ui.at || 'durum'; showAt();
  if (ui.at === 'durum') await rStats(); else await rTools();
}
function showAt() {
  document.querySelectorAll('.atabs [data-at]').forEach(b => { const on = b.dataset.at === ui.at; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false'); });
  document.querySelectorAll('.atab').forEach(t => { t.hidden = t.dataset.at !== ui.at; });
}
async function rGallery(reload) {
  if (reload || !ui.gal) { try { ui.gal = await api.allImages(); } catch (e) { $('#galgrid').innerHTML = `<p class="empty">${esc(tr(e.message))}</p>`; return; } }
  const all = ui.gal, groups = [];
  all.forEach(x => { if (!groups.find(g => g.k === x.grp)) groups.push({ k: x.grp, l: x.grpName || CATS[x.grp] || x.grp }); });
  const cat = ui.galCat || 'all', f = ui.galF || 'all';
  $('#galcat').innerHTML = `<option value="all">Tümü (${all.length})</option>` + groups.map(g => { const n = all.filter(x => x.grp === g.k), m = n.filter(x => !hasImg(x)).length; return `<option value="${esc(g.k)}" ${cat === g.k ? 'selected' : ''}>${esc(g.l)} · ${n.length - m}/${n.length}${m ? ` (${m} eksik)` : ''}</option>`; }).join('');
  document.querySelectorAll('[data-galf]').forEach(b => b.classList.toggle('on', b.dataset.galf === f));
  const gq = trq(($('#galq').value || '').trim()), lim = ui.galN || 30;
  const full = all.filter(x => (cat === 'all' || x.grp === cat) && (f === 'all' || !hasImg(x)) && (!gq || trq(x.title).includes(gq))), list = full.slice(0, lim);
  const okN = all.filter(hasImg).length; $('#galsum').textContent = `${okN} / ${all.length} görselli`;
  $('#galgrid').innerHTML = list.map(x => { const k = x.t + ':' + x.id, ed = ui.galEdit === k, im = hasImg(x);
    return `<div class="gi ${im ? '' : 'miss'}">${im ? `<button type="button" class="gth" ${zAttr(x)}><img src="${esc(x.image_url)}" alt="" loading="lazy"></button>` : `<span class="gth ph0">${esc(ini(x.title))}</span>`}
    <div class="gb"><b>${esc(x.title)}</b><span class="mut">${esc(x.grpName || CATS[x.grp] || '')}</span><span class="gs">${im ? esc(x.image_source || '') : x.image_source === 'yok' ? 'Serbest lisanslı görsel bulunamadı' : 'Görsel yok'}</span>
    ${ed ? `<form class="gform" data-galset="${esc(k)}"><input type="url" inputmode="url" placeholder="https://… görsel adresi" value="${esc(im ? x.image_url : '')}"><button class="btn sm" type="submit">Kaydet</button><button class="btn ghost sm" type="button" data-galcancel>Vazgeç</button></form><label class="mini upl">Fotoğraf yükle<input type="file" accept="image/*" data-galup="${esc(k)}" hidden></label>`
      : `<div class="ga"><label class="mini upl">Fotoğraf yükle<input type="file" accept="image/*" data-galup="${esc(k)}" hidden></label><button type="button" class="mini" data-galedit="${esc(k)}">Adres gir</button>${im ? `<button type="button" class="mini" data-galdel="${esc(k)}">Kaldır</button>` : ''}<button type="button" class="mini" data-galre="${esc(k)}">Yeniden ara</button></div>`}</div></div>`; }).join('') + (full.length > lim ? `<button type="button" class="btn ghost sm galmore" data-galmore>Daha fazla göster (${full.length - lim} kaldı)</button>` : '') || `<p class="empty">${gq ? 'Bu aramayla eşleşen eser yok.' : 'Bu seçimde görsel yok.'}</p>`;
}
const galItem = k => { const [t, id] = k.split(':'); return (ui.gal || []).find(x => x.t === t && String(x.id) === id); };
async function galRun(limit, retry) {
  const m = $('#galmsg'), b = $('#galrun'); b.disabled = true;
  try {
    const id = await api.fillImages(limit, retry); msg(m, 'Sunucu görselleri arıyor… Bu 1–2 dakika sürebilir, sayfadan ayrılabilirsin.');
    for (let i = 0; i < 45; i++) { await new Promise(r => setTimeout(r, 4000)); const r = await api.fillResult(id); if (!r.done) continue;
      let o = {}; try { o = JSON.parse(r.body || '{}'); } catch (e) { }
      msg(m, r.status === 200 ? `${o.tried ?? 0} eser denendi, ${o.found ?? 0} tanesine görsel bulundu.${o.tried === 0 ? ' Eksik kalanların hepsi daha önce denenmiş; "Daha önce bulunamayanları da dene"yi işaretleyebilirsin.' : ''}` : 'Sunucu hata verdi: ' + (r.error || r.status), r.status === 200 ? 'ok' : 'err');
      await rGallery(true); return; }
    msg(m, 'İşlem uzun sürdü; birazdan sayfayı yenileyip sonuca bak.');
  } catch (e) { msg(m, tr(e.message), 'err'); } finally { b.disabled = false; }
}
async function rPool() {
  let p; try { p = await api.pool(); } catch (e) { $('#pstat').innerHTML = `<p class="empty">${esc(tr(e.message))}</p>`; return; }
  const n = x => Number(x || 0), rows = p.rows || [], live = rows.reduce((a, r) => a + n(r.live_n), 0), pend = rows.reduce((a, r) => a + n(r.pending_n), 0), act = rows.reduce((a, r) => a + n(r.active_duels), 0);
  const never = rows.reduce((a, r) => a + n(r.never_n), 0);
  $('#pstat').innerHTML = `<div><b>${act}</b><span>açık düello</span></div><div><b>${live}</b><span>yayında eser</span></div><div><b>${pend}</b><span>havuzda bekleyen</span></div><div><b>${never}</b><span>hiç düelloya girmemiş</span></div>`;
  $('#ptarget').value = p.cfg?.target_active ?? 100; $('#pauto').checked = p.cfg?.enabled !== false; $('#prel').checked = !!p.cfg?.auto_release; $('#pduels').disabled = !rows.some(r => n(r.pending_n) + n(r.live_unused) >= 2);
  $('#prelease').disabled = !pend;
  { const c = p.cfg || {}, nh = c.normal_hours || [24, 48]; $('#pdpct').value = String(c.short_pct ?? 30); $('#pdsh').value = String(c.short_hours ?? 6);
    $('#pdnorm').innerHTML = [12, 24, 36, 48, 72].map(h => `<label class="chk"><input type="checkbox" value="${h}" ${nh.includes(h) ? 'checked' : ''}>${h} saat</label>`).join(''); }
  const rc = Math.max(1, Math.min(500, +$('#pcount').value || 20));
  { const sel = $('#pdcat'), cur = sel.value; sel.innerHTML = '<option value="">Tüm konular (rastgele)</option>' + rows.filter(r => n(r.pending_n) + n(r.live_unused) >= 2).map(r => `<option value="${esc(r.category)}">${esc(CATS[r.category] || r.category)} · ${n(r.pending_n) + n(r.live_unused)} uygun</option>`).join(''); sel.value = [...sel.options].some(o => o.value === cur) ? cur : ''; if (sel.value !== cur) pdGrp(); }
  $('#ptable').innerHTML = `<p class="mut sm0">“Hiç düello” yayındakiler dahil, henüz hiçbir düelloya girmemiş eser sayısıdır. Satırdaki düğme o kategoriden havuzdaki ilk ${rc} eseri (eklenme sırasıyla) yayına alır; adedi yukarıdaki sayı kutusundan değiştirebilirsin.</p>
  <table class="tbl"><thead><tr><th>Kategori</th><th>Yayında</th><th>Hiç düello</th><th>Havuzda</th><th>Açık düello</th><th></th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(CATS[r.category] || r.category)}</td><td>${n(r.live_n)}</td><td>${n(r.never_n)}${n(r.live_unused) ? ` <span class="mut">(${n(r.live_unused)} yayında)</span>` : ''}</td><td>${n(r.pending_n)}</td><td>${n(r.active_duels)}</td><td>${n(r.pending_n) ? `<button class="btn sm" type="button" data-relcat="${esc(r.category)}">+${Math.min(rc, n(r.pending_n))} yayınla</button>` : ''}</td></tr>`).join('')}</tbody></table>`;
}
$('#pform').addEventListener('submit', async e => { e.preventDefault(); const t = Math.max(0, Math.min(500, parseInt($('#ptarget').value, 10) || 0));
  try { await api.setTarget(t, $('#pauto').checked, $('#prel').checked); msg($('#pmsg'), `Kaydedildi. Sistem açık düello sayısını ${t} civarında tutacak; eksikler 20 dakikada bir tamamlanır.${$('#prel').checked ? ' Yayındaki eserler tükenirse havuzdan aynı kategoriden eser çekilir.' : ''}`, 'ok'); await rPool(); } catch (er) { msg($('#pmsg'), tr(er.message), 'err'); } });
$('#pdur').addEventListener('submit', async e => { e.preventDefault(); const nh = [...document.querySelectorAll('#pdnorm input:checked')].map(i => +i.value);
  if (!nh.length) { msg($('#pmsg'), 'En az bir normal süre işaretle.', 'err'); return; }
  try { await api.setDurations(+$('#pdpct').value, +$('#pdsh').value, nh); msg($('#pmsg'), `Kaydedildi. Yeni düelloların %${$('#pdpct').value}'i ${$('#pdsh').value} saat, kalanı ${nh.join(' / ')} saat sürecek.`, 'ok'); } catch (er) { msg($('#pmsg'), tr(er.message), 'err'); } });
$('#pduels').addEventListener('click', async () => { const b = $('#pduels'), n = +$('#pdn').value; b.disabled = true;
  try { const k = await api.poolDuels(n, $('#pdcat').value, $('#pdgrp').value); C.clear(); msg($('#pmsg'), k ? `${k} yeni düello havuzdan açıldı; Düello sekmesinde görünüyor.` : 'Havuzda düello açacak kadar eser kalmadı.', k ? 'ok' : 'err'); await rPool(); } catch (er) { msg($('#pmsg'), tr(er.message), 'err'); b.disabled = false; } });
$('#ptable').addEventListener('click', async e => { const b = e.target.closest('[data-relcat]'); if (!b) return; const c = b.dataset.relcat, k0 = Math.max(1, Math.min(500, +$('#pcount').value || 20)); b.disabled = true;
  try { const k = await api.releaseCat(c, k0); msg($('#pmsg'), `${CATS[c] || c}: ${k} eser yayına alındı.`, 'ok'); await rPool(); } catch (er) { msg($('#pmsg'), tr(er.message), 'err'); b.disabled = false; } });
$('#pcount').addEventListener('change', () => rPool());
$('#prelease').addEventListener('click', async () => { const b = $('#prelease'), c = +$('#pcount').value; b.disabled = true;
  try { const k = await api.releaseWorks(c); msg($('#pmsg'), `${k} eser yayına alındı. Kategorilere dengeli dağıtıldı; yeni düellolarda görünmeye başlayacaklar.`, 'ok'); await rPool(); } catch (er) { msg($('#pmsg'), tr(er.message), 'err'); b.disabled = false; } });
// Yemek ve tatlıda düellolar tür içinde eşleşir; panelde tür seçilebilir
const GRPS = { yemek: { corba: 'Çorba', kebap: 'Kebap', kofte: 'Köfte', et: 'Et yemeği', sebze: 'Sebze ve zeytinyağlı', hamur: 'Hamur işi', pilav: 'Pilav', meze: 'Meze', kahvalti: 'Kahvaltılık', deniz: 'Deniz ürünü', sokak: 'Sokak lezzeti' },
  tatli: { serbetli: 'Şerbetli', sutlu: 'Sütlü', pastane: 'Pastane', meyve: 'Meyveli', seker: 'Helva ve şekerleme', dondurma: 'Dondurma' } };
function pdGrp() { const c = $('#pdcat').value, g = GRPS[c]; $('#pdgrpl').hidden = !g; $('#pdgrp').innerHTML = g ? '<option value="">Tüm türler</option>' + Object.entries(g).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('') : ''; }
$('#pdcat').addEventListener('change', pdGrp);
const SKEYS = ['tmdb', 'google_books', 'igdb_secret', 'pexels', 'brandfetch'];
async function paintKeys() {
  let st = {}; try { st = await api.keyStatus() || {}; } catch (e) { return; }
  document.querySelectorAll('[data-kst]').forEach(el => { const on = !!st[el.dataset.kst]; el.textContent = on ? 'kayıtlı ✓' : 'kayıtlı değil'; el.className = 'kst ' + (on ? 'on' : ''); });
  // Kayıtlı anahtarlar kutularda gizli (••••) olarak durur; "Anahtarları göster" ile açılır
  try { ui.keyVals = await api.getKeys() || {}; } catch (e) { ui.keyVals = {}; }
  SKEYS.forEach(k => { const el = $('#sk_' + k); if (el) el.value = ui.keyVals[k] || ''; });
}
$('#skshow').addEventListener('click', e => { const show = $('#sk_tmdb').type === 'password'; SKEYS.forEach(k => { const el = $('#sk_' + k); if (el) el.type = show ? 'text' : 'password'; }); e.target.textContent = show ? 'Anahtarları gizle' : 'Anahtarları göster'; });
$('#skform').addEventListener('submit', async e => { e.preventDefault(); const m = $('#skmsg'); let n = 0;
  try { for (const k of SKEYS) { const el = $('#sk_' + k), v = el.value.trim(); if (v && v !== ((ui.keyVals || {})[k] || '')) { await api.setKey(k, v); n++; } }
    msg(m, n ? `${n} anahtar sunucuya kaydedildi. Eksik görseller birkaç dakika içinde arka planda aranmaya başlar.` : 'Değişen anahtar yok. Silmek için satırdaki Sil düğmesini kullan.', n ? 'ok' : 'err'); await paintKeys(); } catch (er) { msg(m, tr(er.message), 'err'); } });
document.addEventListener('click', async e => { const b = e.target.closest('[data-skdel]'); if (!b) return;
  try { await api.setKey(b.dataset.skdel, ''); msg($('#skmsg'), 'Anahtar silindi.', 'ok'); await paintKeys(); } catch (er) { msg($('#skmsg'), tr(er.message), 'err'); } });
const BWM = { exact: 'tam', prefix: 'ekli', compact: 'harf harf' };
async function rBanned() {
  let l = []; try { l = await api.banned(); } catch (e) { $('#bwlist').innerHTML = `<p class="empty">${esc(tr(e.message))}</p>`; return; }
  $('#bwsum').textContent = `Listeyi göster (${l.length} kelime)`;
  $('#bwlist').innerHTML = l.map(x => `<span class="bw"><b>${esc(x.word)}</b><em>${BWM[x.mode] || x.mode}</em><button type="button" class="bwx" data-bwdel="${esc(x.word)}" aria-label="${esc(x.word)} kelimesini kaldır">×</button></span>`).join('') || '<p class="empty">Liste boş.</p>';
}
$('#bwform').addEventListener('submit', async e => { e.preventDefault(); const w = $('#bwword').value.trim().toLocaleLowerCase('tr'), m = $('#bwmsg');
  if (w.length < 2) return msg(m, 'En az 2 harf yaz.', 'err');
  try { await api.setBanned(w, $('#bwmode').value, true); $('#bwword').value = ''; msg(m, `"${w}" listeye eklendi.`, 'ok'); await rBanned(); } catch (er) { msg(m, tr(er.message), 'err'); } });
document.addEventListener('click', async e => { const b = e.target.closest('[data-bwdel]'); if (!b) return;
  try { await api.setBanned(b.dataset.bwdel, null, false); msg($('#bwmsg'), `"${b.dataset.bwdel}" listeden çıkarıldı.`, 'ok'); await rBanned(); } catch (er) { msg($('#bwmsg'), tr(er.message), 'err'); } });
async function rTools() {
  if (ui.at === 'denetim') { rBanned(); rSite(); }
  if (ui.at === 'icerik') rGallery();
  if (ui.at === 'duello') rPool();
  await fillDuelSel();
  if (!$('#tlist').children.length) await fillTList();
  paintKeys(); $('#imgstat').textContent = imgStatus(); $('#ktmdb').value = akey('tmdb'); $('#krawg').value = akey('rawg');
  await rQuar();
  const [pend, act] = await Promise.all([api.pending(), api.duels('active')]);
  $('#pend').innerHTML = pend.map(p => pRow(p, true)).join('') || '<p class="empty">Onay bekleyen öneri yok.</p>';
  $('#act').innerHTML = act.map(d => `<div class="prow"><span class="tag">${CATS[d.a.category]}</span><div><b>${esc(d.a.title)}</b> <span class="mut">vs</span> <b>${esc(d.b.title)}</b> <span class="mut">· ${d.votes_a + d.votes_b} oy · <span data-end="${+d.ends_at}"></span></span></div><span class="pbtns"><button class="btn ghost sm" data-endnow="${esc(d.id)}">Şimdi bitir</button><button class="btn ghost sm" data-cancel="${esc(d.id)}">İptal et</button></span></div>`).join('') || '<p class="empty">Açık düello yok.</p>';
}
/* ---------- Site durumu: bakım, durdurulan oylamalar ---------- */
async function loadSite() { try { ui.site = await api.siteStatus() || {}; } catch (e) { ui.site = ui.site || {}; } applySite(); }
function applySite() {
  const s = ui.site || {}, adm = !!api.me()?.is_admin, b = document.body;
  b.classList.toggle('duelpause', !!s.duels_paused || !!s.maintenance); b.classList.toggle('natpause', !!s.national_paused || !!s.maintenance);
  const m = $('#maint'); if (m) { m.hidden = !(s.maintenance && !adm && ui.v !== 'yonetim'); $('#maintx').textContent = s.maintenance_msg || "İkilem'i iyileştiriyoruz. Birazdan tekrar burada olacağız."; }
  const bar = $('#sitebar'); if (!bar) return;
  const t = ui.v === 'yonetim' ? (s.maintenance ? 'Site bakım modunda: kullanıcılar bakım ekranını görüyor.' : '')
    : s.maintenance && adm ? 'Bakım modu açık. Sen yönetici olduğun için siteyi görüyorsun.'
    : ui.v === 'duello' && s.duels_paused ? 'Düello oylaması kısa süreliğine durduruldu. Süreler işlemiyor, kimse hak kaybetmiyor.'
    : ui.v === 'turkiye' && s.national_paused ? 'Türkiye oylaması kısa süreliğine durduruldu. Sonuçları görebilirsin; oy verme birazdan açılacak.' : '';
  bar.textContent = t; bar.hidden = !t;
}
setInterval(() => { if (document.visibilityState === 'visible') loadSite(); }, 60000);
document.addEventListener('click', e => { if (e.target.id === 'maintr') loadSite(); });
// Onay penceresi: confirmBox({ title, text, word, ok }) → true/false
function confirmBox(o) {
  return new Promise(res => {
    const ov = $('#cfov'), f = $('#cfform'), w = $('#cfw'); $('#cft').textContent = o.title || 'Emin misin?'; $('#cfx').textContent = o.text || '';
    $('#cfwl').hidden = !o.word; $('#cfwt').textContent = o.word ? `Onaylamak için ${o.word} yaz` : ''; w.value = ''; $('#cfok').textContent = o.ok || 'Evet, uygula';
    $('#cfok').classList.toggle('danger', !!o.danger); msg($('#cfmsg'), ''); ov.classList.add('on');
    setTimeout(() => (o.word ? w : $('#cfno')).focus(), 30);
    const done = v => { ov.classList.remove('on'); f.onsubmit = null; $('#cfno').onclick = null; res(v); };
    f.onsubmit = e => { e.preventDefault(); if (o.word && w.value.trim().toLocaleUpperCase('tr') !== o.word) { msg($('#cfmsg'), `Tam olarak ${o.word} yazmalısın.`, 'err'); return; } done(true); };
    $('#cfno').onclick = () => done(false);
  });
}
const SITEK = [
  { k: 'maintenance', f: 'maintenance', l: 'Bakım modu', on: 'Site bakımda', off: 'Site açık', d: 'Açıkken yöneticiler dışında herkes bakım ekranını görür, hiçbir oy verilemez.' },
  { k: 'duels', f: 'duels_paused', l: 'Düello oylaması', on: 'Durduruldu', off: 'Açık', d: 'Durdurunca oy verilemez, yeni düello açılmaz ve süreler işlemez; açınca kalan süreler kaldığı yerden devam eder.', inv: true },
  { k: 'national', f: 'national_paused', l: 'Türkiye oylaması', on: 'Durduruldu', off: 'Açık', d: 'Durdurunca oy verilemez ve tercih değiştirilemez; sonuçlar görünmeye devam eder.', inv: true },
];
async function rSite() {
  await loadSite(); const s = ui.site || {};
  $('#sctl').innerHTML = SITEK.map(x => { const st = !!s[x.f];
    return `<div class="sitem ${st ? 'warn' : ''}"><div><b>${x.l}</b><span class="sst">${st ? x.on : x.off}</span><p class="mut sm0">${x.d}</p>${x.k === 'maintenance' ? `<label for="smtx" class="smtx">Bakım ekranındaki mesaj (isteğe bağlı)<input id="smtx" maxlength="160" placeholder="Birazdan döneceğiz." value="${esc(s.maintenance_msg || '')}"></label>` : ''}</div>
      <button type="button" class="btn sm ${st ? '' : 'ghost'}" data-sset="${x.k}" data-son="${st ? 0 : 1}">${x.k === 'maintenance' ? (st ? 'Bakımı bitir' : 'Bakıma al') : st ? 'Yeniden aç' : 'Durdur'}</button></div>`; }).join('');
  const sel = $('#srtopic'); if (sel.options.length < 2) { try { (ui.topics || await api.topics()).forEach(t => sel.insertAdjacentHTML('beforeend', `<option value="${esc(t.id)}">${esc(SHORT[t.slug] || t.title)}</option>`)); } catch (e) { } }
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-sset]'); if (!b) return;
  const x = SITEK.find(y => y.k === b.dataset.sset), on = b.dataset.son === '1';
  const txt = { maintenance: on ? 'Site bakıma alınacak. Yöneticiler dışında kimse siteyi kullanamaz, bütün oylamalar kapanır.' : 'Bakım bitecek ve site herkese açılacak.',
    duels: on ? 'Düello oylaması durdurulacak. Kimse oy veremez, yeni düello açılmaz, süreler durur.' : 'Düello oylaması yeniden açılacak. Açık düelloların süresi durdurulduğu kadar uzatılır.',
    national: on ? 'Türkiye oylaması durdurulacak. Kimse oy veremez ya da tercih değiştiremez.' : 'Türkiye oylaması yeniden açılacak.' }[x.k];
  if (!await confirmBox({ title: `${x.l}: ${on ? (x.k === 'maintenance' ? 'bakıma al' : 'durdur') : (x.k === 'maintenance' ? 'bakımı bitir' : 'yeniden aç')}?`, text: txt, danger: on })) return;
  b.disabled = true;
  try { ui.site = await api.siteSet(x.k, on, x.k === 'maintenance' ? $('#smtx')?.value : null); applySite(); msg($('#smsg'), `${x.l}: ${on ? x.on.toLocaleLowerCase('tr') : x.off.toLocaleLowerCase('tr')}.`, 'ok'); await rSite(); }
  catch (er) { msg($('#smsg'), tr(er.message), 'err'); b.disabled = false; }
});
document.addEventListener('click', async e => {
  if (e.target.id !== 'srbtn') return;
  const sel = $('#srtopic'), tid = sel.value, nm = sel.options[sel.selectedIndex].text;
  if (!await confirmBox({ title: tid ? `${nm} oyları sıfırlansın mı?` : 'Bütün Türkiye oyları sıfırlansın mı?', text: `${tid ? `"${nm}" konusundaki` : 'Bütün konulardaki'} oylar ve kullanıcıların değiştirme hakları kalıcı olarak silinecek. Bu işlem geri alınamaz.`, word: 'SIFIRLA', ok: 'Oyları sil', danger: true })) return;
  try { const n = await api.resetNational(tid ? +tid : null); C.clear(); msg($('#smsg'), `${n} oy silindi.`, 'ok'); } catch (er) { msg($('#smsg'), tr(er.message), 'err'); }
});
function renderUser() {
  const me = api.me(), r = document.documentElement, dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  $('#ubox').innerHTML = (api.demo ? '<span class="demo">Önizleme</span>' : '') + `<button class="tbtn" id="themeBtn" type="button" aria-label="${dark ? 'Açık temaya geç' : 'Koyu temaya geç'}" title="${dark ? 'Açık tema' : 'Koyu tema'}">${ico(dark ? 'sun' : 'moon')}</button>` + (me ? `<button class="tbtn nbtn" id="notifBtn" type="button" aria-label="Bildirimler" aria-expanded="false" aria-controls="npanel">${ico('bell')}<i class="ndot" id="ndot" hidden></i></button><a class="who" href="#profil">@${esc(me.username)}<span class="wpts" title="${esc(lvl(me.points).name)}">${ico('star')}${(+me.points || 0).toLocaleString('tr')}</span></a>` : '<button class="btn ghost sm" id="loginBtn" type="button">Giriş yap</button><button class="btn sm" id="signupBtn" type="button">Üye ol</button>');
}
async function render() {
  renderUser(); closeNotifs(); loadNotifs().then(paintNdot); applySite();
  try { await ({ duello: rKesfet, turkiye: rSehirler, liderler: rLider, profil: rProfil, yonetim: rAdmin, gizlilik: async () => { } })[ui.v](); } catch (e) { toast(tr(e.message)); }
  cdUpd();
}
function cdUpd() {
  const now = Date.now(); let exp = false;
  document.querySelectorAll('[data-end]').forEach(e => { const ms = +e.dataset.end - now; e.textContent = fmt(ms); e.classList.toggle('soon', ms > 0 && ms < HR); if (ms <= 0) exp = true; });
  return exp;
}
function swap(d, anim) {
  const el = document.querySelector(`.duel[data-id="${d.id}"]`); if (!el) return;
  el.outerHTML = card(d, el.classList.contains('big')); cdUpd();
  if (anim) { const b = document.querySelector(`.duel[data-id="${d.id}"] .bar i`); if (b) { const w = b.style.width; b.style.width = '50%'; requestAnimationFrame(() => requestAnimationFrame(() => { b.style.width = w; })); } }
}
async function vote(id, c) {
  const d = ui.active.find(x => x.id === id); if (!d || d.mine) return;
  if (!api.me()) { ui.after = () => vote(id, c); openAuth('up'); return; }
  d.mine = c; d['votes_' + c]++; swap(d, true); if (ui.cupPlay) paintCup(); SND.play('tick');
  document.querySelectorAll(`.duel[data-id="${d.id}"] .side.s${c}`).forEach(e => e.classList.add('pop'));
  try { await api.vote(id, c); refreshPts(); (ui.dv = ui.dv || []).push({ duel: d, choice: c, created_at: new Date().toISOString() }); sinkLater(d.id); } catch (e) {
    d['votes_' + c]--;
    // Daha önce (ör. başka cihazdan) oy verilmişse: geri alma, kayıtlı oyu ve sonuçları göster
    if (/votes_pkey|duplicate key/i.test(e.message || '') && api.myVote) { try { const was = await api.myVote(id); if (was) { d.mine = was; swap(d, false); toast('Bu düelloya daha önce oy vermişsin. Sonuçlar açıldı.'); return; } } catch (e2) { } }
    d.mine = null; swap(d, false); toast(tr(e.message)); }
}
function route() {
  const h = location.hash.slice(1); ui.confirm = null;
  if (ui.curHash && ui.curHash !== h && h === 'gizlilik' && ui.curHash !== 'gizlilik') ui.legalFrom = ui.curHash; ui.curHash = h;
  if (h.startsWith('konu-')) { ui.v = 'turkiye'; ui.topicSlug = h.slice(5); }
  else if (h === 'sehirler') ui.v = 'turkiye';
  else if (h === 'kesfet') ui.v = 'duello';
  else if (h === 'oner') { ui.v = 'profil'; ui.openOner = true; }
  else ui.v = VIEWS.includes(h) ? h : 'turkiye'; // giriş sayfası Türkiye
  document.querySelectorAll('.view').forEach(e => e.classList.toggle('on', e.id === 'v-' + ui.v));
  document.body.dataset.v = ui.v;
  document.body.classList.toggle('adm', ui.v === 'yonetim'); document.title = ui.v === 'yonetim' ? 'İkilem · Yönetim' : 'İkilem';
  const ad = ui.v === 'yonetim', ic = (id, f) => { const l = document.getElementById(id); if (l) l.href = f; };
  ic('favsvg', ad ? 'icon-admin.svg' : 'icon.svg'); ic('favpng', ad ? 'icon-admin-32.png' : 'icon-32.png'); ic('touchicon', ad ? 'icon-admin-180.png' : 'icon-180.png');
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + ui.v));
  render().then(() => { if (ui.openOner) { ui.openOner = false; $('#onerp').scrollIntoView({ block: 'start' }); } }); window.scrollTo(0, 0);
}

/* ---------- Türkiye ve Şehirler ---------- */
const MAP = window.IKILEM_MAP;
const cityName = c => MAP.names[c - 1] || '';
const eloTxt = e => { const v = Math.round(+e || 1500) - 1500; return v > 0 ? '+' + v : v < 0 ? '−' + Math.abs(v) : '0'; };
const SHORT = { brans: 'Spor dalı', tkulup: 'Yerli kulüp', ykulup: 'Yabancı kulüp', milli: 'Milli takım', lig: 'Futbol ligi', dizi: 'Yerli dizi', film: 'Yerli film', ydizi: 'Yabancı dizi', yfilm: 'Yabancı film', oyun: 'PC/konsol oyunu', moyun: 'Mobil oyun', masa: 'Masa oyunu', kitap: 'Yerli roman', ykitap: 'Yabancı roman', yazar: 'Yazar', sair: 'Şair', siir: 'Şiir', sanatci: 'Yerli müzisyen', ysanatci: 'Yabancı müzisyen', sarki: 'Yerli şarkı', ysarki: 'Yabancı şarkı', yemek: 'Yemek', tatli: 'Tatlı', telefon: 'Telefon', bilgisayar: 'Bilgisayar', televizyon: 'Televizyon', beyazesya: 'Beyaz eşya', otomotiv: 'Otomotiv', atistirmalik: 'Abur cubur', icecek: 'İçecek markası', gida: 'Gıda markası', mesrubat: 'İçecek', fastfood: 'Fast food', kahve: 'Kahve', spor: 'Spor', giyim: 'Giyim' };
const sum = o => Object.values(o).reduce((a, b) => a + Number(b), 0);
const pct = (n, t) => t ? Math.round(n * 100 / t) : 0;
async function getTopics(force) { if (!ui.topics || force) ui.topics = await api.topics(); return ui.topics; }
async function loadCands(t) { if (t && !t.candidates) t.candidates = await api.cands(t.id); return t?.candidates || []; }
const CBY = {};
async function needCands(ids) { const miss = [...new Set(ids)].filter(id => id != null && !CBY[id]); if (miss.length) (await api.candsByIds(miss)).forEach(c => { CBY[c.id] = c; }); }
const candOf = (t, cid) => (t?.candidates || []).find(c => c.id === cid) || CBY[cid];
function mapSvg(win, byId, sel) {
  const ent = Object.entries(MAP.paths).sort((x, y) => (+x[0] === sel) - (+y[0] === sel));
  return `<svg viewBox="0 0 ${MAP.w} ${MAP.h}" role="img" aria-label="Türkiye il haritası">${ent.map(([c, d]) => {
    const w = win[c], k = w && byId[w.candidate_id];
    const t = cityName(+c) + (k ? ` · ${k.title} %${pct(w.votes, w.total)} (${w.votes}/${w.total} oy)` : ' · henüz oy yok');
    return `<path d="${d}" data-c="${c}" data-t="${esc(t)}" class="${k ? '' : 'empty'}${+c === sel ? ' sel' : ''}"${k ? ` fill="${esc(k.color)}"` : ''}><title>${esc(t)}</title></path>`;
  }).join('')}</svg>`;
}
function cityBar(sel) {
  const me = api.me(), el = $(sel); if (!el) return;
  el.hidden = !me; el.innerHTML = !me ? ''
    // Şehir kutudan seçilir; seçim yılda bir değiştirilebildiği için kaydetmeden önce onay penceresi açılır
    : `<label class="mycity" for="mycity"><span>Şehrin</span><select id="mycity">${me.city ? '' : '<option value="" selected>Şehrini seç…</option>'}${MAP.names.map((n, i) => [n, i + 1]).sort((x, y) => x[0].localeCompare(y[0], 'tr')).map(([n, i]) => `<option value="${i}" ${i === me.city ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
}
const cityOpts = sel => '<option value="0">Türkiye geneli</option>' + MAP.names.map((n, i) => [n, i + 1]).sort((x, y) => x[0].localeCompare(y[0], 'tr')).map(([n, i]) => `<option value="${i}" ${i === sel ? 'selected' : ''}>${esc(n)}</option>`).join('');
async function rSehirler(force) {
  cityBar('#citybar');
  const ts = await getTopics(); if (!ts.length) { $('#rankp').innerHTML = '<p class="empty">Henüz açık konu yok.</p>'; return; }
  if (ui.topicSlug) { const t0 = ts.find(t => t.slug === ui.topicSlug); if (t0) ui.st = t0.id; ui.topicSlug = null; }
  if (!ts.some(t => t.id === ui.st)) ui.st = ts[0].id;
  if (ui.city == null) ui.city = 0;
  const cur = ts.find(x => x.id === ui.st), tg = gOfTopic(cur.slug), tgs = GROUPS.filter(g => ts.some(x => g.tp.includes(x.slug)));
  $('#stabs').innerHTML = filterHtml(tgs, tg.k, ts.filter(x => tg.tp.includes(x.slug)).sort((x, y) => tg.tp.indexOf(x.slug) - tg.tp.indexOf(y.slug)).map(x => ({ k: x.id, l: SHORT[x.slug] || x.title, ic: x.kind })), ui.st);
  const t = ts.find(x => x.id === ui.st), kW = 'cw' + t.id;
  await loadCands(t);
  if (C.has(kW) && C.has('mine')) { ui.mineNat = C.get('mine'); paintMap(t, C.get(kW)); }
  const need = force || !C.fresh(kW) || !C.fresh('mine');
  await Promise.all([rankPanel(t, force), need && Promise.all([api.cityWinners(t.id), api.myNational()]).then(([win, mine]) => {
    const cw = C.set(kW, win), cm = C.set('mine', mine); ui.mineNat = mine;
    if (ui.v !== 'turkiye' || ui.st !== t.id) return;
    if (cw || !$('#smap').firstChild) paintMap(t, win);
    if (cm) rankPanel(t);
  })]);
}
function paintMap(t, win) {
  const W = Object.fromEntries(win.map(w => [w.city, w])), byId = Object.fromEntries(t.candidates.map(c => [c.id, c]));
  $('#smap').innerHTML = mapSvg(W, byId, ui.city);
  const wonBy = {}; win.forEach(w => { wonBy[w.candidate_id] = (wonBy[w.candidate_id] || 0) + 1; });
  $('#slegend').innerHTML = win.length ? [...t.candidates].filter(c => wonBy[c.id]).sort((a, b) => wonBy[b.id] - wonBy[a.id]).map(c => `<span><i style="background:${esc(c.color)}"></i>${esc(c.title)} <em>${wonBy[c.id]} ilde birinci</em></span>`).join('') : '';
  $('#smapnote').textContent = win.length ? `${win.length} ilde sayılan oy var. Bir ile dokununca o ilin sıralaması açılır.` : 'Bu konuda henüz sayılan oy yok. Oylar geldikçe iller birincinin rengine boyanır.';
}
async function rankPanel(t, force) {
  await loadCands(t);
  const c = ui.city || 0, kR = `rs${t.id}|${c}`, kS = 'cs' + c, cur = () => ui.v === 'turkiye' && ui.st === t.id && (ui.city || 0) === c;
  const have = C.has(kR) && (!c || C.has(kS));
  if (have && c) await needCands(C.get(kS).map(s => s.candidate_id));
  if (have) paintRank(t, C.get(kR), c ? C.get(kS) : null);
  if (have && !force && C.fresh(kR) && (!c || C.fresh(kS))) return;
  const [r, sm] = await Promise.all([api.results(t.id, c || null), c ? api.citySummary(c) : Promise.resolve(null)]);
  const ch = C.set(kR, r) | (c ? C.set(kS, sm) : 0);
  if (sm) await needCands(sm.map(s => s.candidate_id));
  if ((ch || !have) && cur()) paintRank(t, r, sm);
}
function paintRank(t, r, sm) {
  const c = ui.city || 0, me = api.me(), my = (ui.mineNat || {})[t.id];
  // Konu ya da kapsam değişince arama sıfırlanır
  const qkey = t.id + ':' + (ui.city || 0), qv = ui.qkey === qkey ? ($('#csq')?.value || '') : '';
  ui.qkey = qkey;
  { const top = Object.entries(r).sort((x, y) => y[1] - x[1])[0], k = top && Number(top[1]) > 0 ? candOf(t, Number(top[0]) || top[0]) : null, n = sum(r);
    ui.stripHtml = `${ico('pin')}<span class="ms-k">${c ? esc(cityName(c)) : 'Türkiye geneli'}</span>` + (k ? `<i class="ms-c" style="background:${esc(k.color)}"></i><b>${esc(k.title)}</b><span class="ms-p">%${pct(Number(top[1]), n)} · ${n.toLocaleString('tr')} oy</span>` : '<span class="ms-p">Henüz oy yok</span>') + `<span class="ms-go">Harita ↑</span>`;
    const el = $('#mapstrip'); if (el) el.innerHTML = ui.stripHtml; }
  const tot = sum(r), young = me && !api.demo && me.created_at && Date.now() - Date.parse(me.created_at) < AGE_H * HR;
  const left = my ? Math.max(0, chLim(api.me()) - my.changes) : 0, chOn = my && left > 0 && ui.chg === t.id;
  const note = my ? (chOn ? `Yeni tercihine dokun. ${left > 1 ? `${left} değiştirme hakkın var.` : 'Bu son hakkın; sonra tercihin kesinleşir.'}` : '') + (young ? ' Yeni hesapların oyu 2 saat sonra sayılmaya başlar.' : '') + (my.status === 'quarantine' ? ' Verdiğin oy şu an incelemede.' : '') : !me ? 'Oy vermek için üye ol. Her konuda tek oy hakkın var.' : !me.city ? 'Oy vermeden önce şehrini seç. Verdiğin oy o şehre yazılır.'
    : (my ? (my.changes >= chLim(api.me()) ? 'Değiştirme hakkını kullandın, tercihin kesinleşti.' : chLim(api.me()) - my.changes > 1 ? 'Usta seviyesinde olduğun için tercihini iki kez değiştirebilirsin.' : 'Tercihini bir kez daha değiştirebilirsin.') : chLim(api.me()) > 1 ? 'Her konuda tek oy hakkın var; Usta seviyesinde tercihini iki kez değiştirebilirsin.' : 'Her konuda tek oy hakkın var ve tercihini bir kez değiştirebilirsin.') + (young ? ' Yeni hesapların oyu 2 saat sonra sayılmaya başlar.' : '') + (my && my.status === 'quarantine' ? ' Verdiğin oy şu an incelemede.' : '');
  const all = [...t.candidates].sort((a, b) => (r[b.id] || 0) - (r[a.id] || 0) || a.sort - b.sort);
  ui.showAll = ui.showAll || {};
  const open = ui.showAll[t.id] || all.length <= 10, myC = my && all.find(k => k.id === my.candidate_id);
  const top = new Set(all.slice(0, 10).concat(myC ? [myC] : []).map(k => k.id));
  const row = k => {
    const n = r[k.id] || 0, p = pct(n, tot), mineC = my && my.candidate_id === k.id, locked = my && my.changes >= chLim(api.me()), conf = ui.confirm === `${t.id}:${k.id}`, hid = my && !mineC && ui.chg !== t.id;
    const vis = hasImg(k) ? `<button type="button" class="cth" style="--k:${esc(k.color)}" ${zAttr(k)}><img src="${esc(k.image_url)}" alt="" loading="lazy"></button>` : `<span class="cth ph" style="--k:${esc(k.color)}" aria-hidden="true">${esc(ini(k.title))}</span>`;
    return `<li class="cand ${mineC ? 'me' : ''} ${open || top.has(k.id) ? '' : 'xtra'}" data-q="${esc(trq(k.title + ' ' + (k.orig_title || '') + ' ' + (k.subtitle || '')))}">${vis}<div class="nm"><b>${esc(k.title)}${otH(k)}</b>${k.subtitle ? `<span>${subHtml(k.subtitle)}</span>` : ''}${k.description ? `<p class="cdesc">${esc(k.description)}</p>` : ''}</div>
    <button class="vbtn ${mineC ? 'on' : ''}${hid ? ' hid' : ''}" type="button" data-tp="${esc(t.id)}" data-cv="${esc(k.id)}" ${mineC || locked ? 'disabled' : ''}>${mineC ? 'Seçimin ✓' : conf ? 'Emin misin?' : my ? 'Buna geç' : 'Oyla'}</button>
    <div class="cb"><span class="mb"><i style="width:${p}%;background:${esc(k.color)}"></i></span><span class="nw">${n.toLocaleString('tr')} oy</span><b>%${p}</b></div>${mineC && young ? `<p class="pend">${ico('lock')}Oyun alındı. Yeni hesaplarda oylar 2 saat sonra sayılır. Senin oyunun sayılmaya başlayacağı zaman: ${countAt(me.created_at)}.</p>` : mineC && my.status === 'quarantine' ? `<p class="pend">${ico('lock')}Oyun incelemede; onaylanınca sayılacak.</p>` : ''}</li>`;
  };
  // Uzun listelerde yalnızca görünenler çizilir: ilk 10 (+ senin seçimin), açılınca 150'şer, aramada en fazla 60 sonuç
  ui.showN = ui.showN || {};
  const lim = ui.showN[t.id] || 150;
  const pick = q => q ? all.filter(k => trq(k.title + ' ' + (k.orig_title || '') + ' ' + (k.subtitle || '')).includes(q)).slice(0, 60)
    : open ? all.slice(0, lim).concat(myC && all.indexOf(myC) >= lim ? [myC] : []) : all.filter(k => top.has(k.id));
  ui.rankList = q => { const l = pick(q); return { html: l.map(row).join(''), n: l.length }; };
  const rows = ui.rankList(trq(qv.trim())).html;
  const others = sm ? (ui.topics || []).filter(x => x.id !== t.id).map(x => {
    const s = sm.find(y => y.topic_id === x.id), k = s && candOf(x, s.candidate_id);
    return `<div class="crow"><span class="k">${esc(SHORT[x.slug] || x.title)}</span><b>${k ? `<i style="background:${esc(k.color)}"></i><span>${esc(k.title)}</span>` : '<span class="mut">Henüz oy yok</span>'}</b><span class="p">${s ? `%${pct(s.votes, s.total)}` : ''}</span></div>`;
  }).join('') : '';
  // Kapsam seçimi haritanın üstünde; oylama panelinin başlığı kaydırırken üstte sabit kalır,
  // harita ekrandan çıkınca başlığın altında o kapsamdaki birinci görünür (dokununca haritaya döner)
  const cb = $('#cpickbox'); if (cb) cb.innerHTML = `<label class="cpick" for="cpick"><span class="cpl">Kapsam</span><select id="cpick">${cityOpts(c)}</select></label>`;
  $('#rankp').innerHTML = `<div class="rhead"><div class="rtop"><p class="rtitle"><b>${esc(t.title)}</b><span>${c ? esc(cityName(c)) + ' · ' : ''}${tot.toLocaleString('tr')} oy</span></p>${my ? `<div class="racts">${left > 0 ? `<button type="button" class="rbtn ${chOn ? 'on' : ''}" data-chg="${esc(t.id)}" aria-pressed="${chOn}" title="Tercihini değiştir">${chOn ? 'Vazgeç' : `${ico('pen')}Değiştir${left > 1 ? ` · ${left}` : ''}`}</button>` : `<span class="rbtn off" title="Değiştirme hakkını kullandın">${ico('lock')}Kesin</span>`}<button type="button" class="rbtn ic" data-nshare="${esc(t.id)}" aria-label="Seçimimi paylaş" title="Seçimimi paylaş">${ico('share')}</button></div>` : ''}</div></div>
  ${note.trim() || conf2(t) ? `<div class="note">${esc(note.trim())}${conf2(t)}</div>` : ''}${all.length > 10 ? `<label class="csearch"><span class="vh">Adaylarda ara</span><input type="search" id="csq" placeholder="${all.length} aday içinde ara" autocomplete="off" value="${esc(qv)}"></label><p class="mut sm0" id="csnone" hidden>Bu aramayla eşleşen aday yok.</p>` : ''}<ol class="cands" id="clist">${rows}</ol>${!open ? `<button class="btn ghost more" type="button" data-more="${esc(t.id)}">Tüm adayları göster (${all.length})</button>` : lim < all.length ? `<button class="btn ghost more" type="button" data-more2="${esc(t.id)}">Daha fazla göster (${(all.length - lim).toLocaleString('tr')} kaldı)</button>` : ''}
  ${sm ? `<h3 class="rt2">Bu ildeki diğer birinciler</h3>${others}` : ''}`;
  $('#rankp').classList.toggle('srch', !!qv); // başka konudan kalan arama durumu "daha fazla" düğmesini gizlemesin
  if (qv) $('#csq').dispatchEvent(new Event('input', { bubbles: true }));
}
const trq = x => String(x).toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
document.addEventListener('input', e => {
  if (e.target.id !== 'csq') return;
  const q = trq(e.target.value.trim()), box = $('#rankp');
  box.classList.toggle('srch', !!q);
  if (!ui.rankList) return;
  const res = ui.rankList(q); $('#clist').innerHTML = res.html;
  box.querySelectorAll('.more').forEach(b => { b.hidden = !!q; });
  $('#csnone').hidden = !q || res.n > 0;
});
const conf2 = t => ui.confirm && ui.confirm.startsWith(t.id + ':') ? ' Değiştirmek için aynı butona bir kez daha bas; bu son hakkın.' : '';
async function natVote(tid, cid) {
  const me = api.me();
  if (!me) { ui.after = () => natVote(tid, cid); openAuth('up'); return; }
  if (!me.city) { ui.afterCity = () => natVote(tid, cid); openCity(); return; }
  const my = (ui.mineNat || {})[tid], key = `${tid}:${cid}`;
  if (my && ui.confirm !== key) { ui.confirm = key; await rSehirler(); return; }
  ui.confirm = null; ui.chg = null;
  let ok = false;
  try { await api.castVote(tid, cid); ok = true; SND.play('ding'); toast(my ? 'Tercihin değiştirildi. Bu konudaki oyun artık kesin.' : 'Oy verildi.'); } catch (e) { toast(tr(e.message)); }
  C.clear(); await rSehirler(true);
  if (ok) { const el = document.querySelector('#clist .cand.me'); if (el) { el.classList.add('pop'); const b = el.querySelector('.mb i'); if (b) { const w = b.style.width; b.style.width = '0%'; requestAnimationFrame(() => requestAnimationFrame(() => { b.style.width = w; })); } } }
}
function openCity() {
  const me = api.me(), o = MAP.names.map((n, i) => [n, i + 1]).sort((a, b) => a[0].localeCompare(b[0], 'tr'));
  $('#csel').innerHTML = '<option value="">Seç…</option>' + o.map(([n, i]) => `<option value="${i}">${esc(n)}</option>`).join('');
  $('#csel').value = me?.city || ''; msg($('#cmsg'), ''); $('#cov').classList.add('on'); setTimeout(() => $('#csel').focus(), 30);
}
function closeCity() { $('#cov').classList.remove('on'); ui.afterCity = null; cityBar('#citybar'); }
async function rQuar() {
  const [qs, ts] = await Promise.all([api.quarantineGroups(), getTopics()]);
  const tn = id => { const t = ts.find(x => x.id === id); return t ? SHORT[t.slug] || t.title : 'Konu'; }, cn = (tid, cid) => candOf(ts.find(x => x.id === tid), cid)?.title || '';
  await needCands(qs.map(q => q.top_candidate));
  const tm = d => new Date(d).toLocaleString('tr', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  $('#quar').innerHTML = qs.map(q => `<div class="qrow"><div><b>${esc(tn(q.topic_id))}</b> · ${esc(q.votes)} oy · ağ ${esc(String(q.ip_hash || 'bilinmiyor').slice(0, 6))}<br><span class="mut">${tm(q.first_at)} – ${tm(q.last_at)} · çoğunluğu ${esc(cn(q.topic_id, q.top_candidate))}</span></div>
  <div class="acts"><button class="btn sm" data-qok="${esc(q.topic_id)}" data-qh="${esc(q.ip_hash ?? '')}">Say</button><button class="btn ghost sm" data-qno="${esc(q.topic_id)}" data-qh="${esc(q.ip_hash ?? '')}">İptal et</button></div></div>`).join('') || '<p class="empty">Karantinada oy yok.</p>';
}
/* Bot koruması (Cloudflare Turnstile): config.js içinde turnstile anahtarı varsa açılır */
function captcha() {
  if (!CFG.turnstile || api.demo) return;
  const draw = () => { if (capId !== null) { window.turnstile.reset(capId); capTok = null; return; } capId = window.turnstile.render('#captcha', { sitekey: CFG.turnstile, callback: t => { capTok = t; }, 'expired-callback': () => { capTok = null; } }); };
  if (window.turnstile) draw(); else { const s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'; s.onload = draw; document.head.appendChild(s); }
}
/* ---------- Görsel bulma ----------
   Film/dizi: TMDB (config.tmdb anahtarı), kitap: Open Library, oyun: RAWG (config.rawg anahtarı), yemek: Wikipedia serbest görselleri.
   Kişiler (şair, müzisyen) için otomatik fotoğraf aranmaz. */
const akey = n => { try { return localStorage.getItem('ikilem-' + n) || ''; } catch (e) { return ''; } };
/* Wikipedia/Commons: yalnızca serbest lisanslı görseller; yazar ve lisans bilgisi atıf olarak saklanır */
async function wikiFree(j, q) {
  const r = await j(`https://tr.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrsearch=${q}&gsrlimit=1&prop=pageimages&piprop=thumbnail|name&pithumbsize=480&pilicense=free`);
  const p = Object.values(r.query?.pages || {})[0]; if (!p?.thumbnail?.source || !p.pageimage) return null;
  const m = await j(`https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&titles=${encodeURIComponent('File:' + p.pageimage)}&prop=imageinfo&iiprop=extmetadata`);
  const md = Object.values(m.query?.pages || {})[0]?.imageinfo?.[0]?.extmetadata; if (!md) return null;
  const lic = (md.LicenseShortName?.value || '').trim();
  if (!/public domain|kamu malı|^cc|pd/i.test(lic)) return null;
  const by = (md.Artist?.value || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
  return { url: p.thumbnail.source, src: `Fotoğraf: ${by || 'bilinmiyor'} · ${lic} · Wikimedia Commons`.slice(0, 200) };
}
async function findImage(kind, title, sub) {
  const j = async u => { const r = await fetch(u); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); };
  const yr = (String(sub || '').match(/(18|19|20)\d\d/) || [])[0], q = encodeURIComponent(title);
  if ((kind === 'movie' || kind === 'tv') && akey('tmdb')) {
    const base = `https://api.themoviedb.org/3/search/${kind}?api_key=${encodeURIComponent(akey('tmdb'))}&language=tr-TR&query=${q}`;
    let r = await j(base + (yr ? (kind === 'movie' ? '&year=' : '&first_air_date_year=') + yr : ''));
    if (yr && !(r.results || []).some(x => x.poster_path)) r = await j(base);
    const x = (r.results || []).find(x => x.poster_path); return x ? { url: 'https://image.tmdb.org/t/p/w342' + x.poster_path, src: 'Görsel: TMDB' } : null;
  }
  if (kind === 'book') {
    const r = await j(`https://openlibrary.org/search.json?title=${q}&limit=5&fields=cover_i`);
    const x = (r.docs || []).find(d => d.cover_i); return x ? { url: `https://covers.openlibrary.org/b/id/${x.cover_i}-L.jpg`, src: 'Kapak: Open Library' } : null;
  }
  if (kind === 'game' && akey('rawg')) {
    const r = await j(`https://api.rawg.io/api/games?key=${encodeURIComponent(akey('rawg'))}&search=${q}&page_size=3`);
    const x = (r.results || []).find(g => g.background_image); return x ? { url: x.background_image, src: 'Görsel: RAWG' } : null;
  }
  if (kind === 'person' || kind === 'food') return wikiFree(j, q);
  if (kind === 'by' || kind === 'song') { const who = String(sub || '').split('·')[0].replace(/\(.*?\)/g, '').trim(); if (!who || /^anonim|^halk|^geleneksel/i.test(who)) return null; const r = await wikiFree(j, encodeURIComponent(who)); return r ? { ...r, src: (r.src || '') + ' · ' + who } : null; }
  return null;
}
const imgStatus = () => `Yerli ve yabancı film/dizi: ${akey('tmdb') ? 'TMDB bağlı' : 'TMDB anahtarı eklenmedi'} · Kitap: Open Library ya da telifi bitmiş ilk baskı · Oyun: IGDB · Şarkı: Deezer albüm kapağı (sunucuda otomatik) · Şair, yazar, sanatçı, yemek ve tatlı (şiirlerde şairin fotoğrafı): Wikimedia Commons, serbest lisanslı ve fotoğrafçı bilgisiyle; yemekte bulunamazsa Pexels (anahtar varsa).`;
/* Bildirimler: oy verdiğin düellolar bitince ve kupalar sonuçlanınca */
const nKey = () => 'ikilem-nseen-' + (api.me()?.id || ''), nSeen = () => { try { return +localStorage.getItem(nKey()) || 0; } catch (e) { return 0; } };
async function loadNotifs(force) {
  const me = api.me(); if (!me) { ui.notifs = []; return; }
  if (!force && ui.nAt && Date.now() - ui.nAt < 60000) return; ui.nAt = Date.now();
  let dv = [], tours = [], mp = null;
  try { [dv, tours, mp] = await Promise.all([api.myDuelVotes(), api.tournaments(), api.myPoints().catch(() => null)]); } catch (e) { return; }
  const out = [], lim = Date.now() - 30 * 864e5, cupsMine = new Set();
  for (const v of dv) {
    const d = v.duel; if (!d) continue; if (d.tournament_id) cupsMine.add(d.tournament_id);
    const end = +new Date(d.ends_at); if (d.status !== 'closed' || end < lim) continue;
    const t = d.votes_a + d.votes_b, mine = v.choice === 'a' ? d.a : d.b, other = v.choice === 'a' ? d.b : d.a;
    const w = d.winner === d.a?.id ? d.a : d.winner === d.b?.id ? d.b : null, wp = w && t ? Math.round((w === d.a ? d.votes_a : d.votes_b) * 100 / t) : 50;
    const res = !w ? 'draw' : w.id === mine.id ? 'won' : 'lost';
    out.push({ at: end, id: d.id, res, title: w ? `${w.title} kazandı · %${wp}` : `${d.a.title} – ${d.b.title} berabere bitti`,
      sub: res === 'won' ? 'Senin seçimin kazandı.' : res === 'lost' ? `Senin seçimin ${mine.title} kaybetti.` : 'İki taraf eşit oy aldı.', cup: !!d.tournament_id });
  }
  for (const T of tours || []) {
    const ch = T.champion_work?.title; if (!ch || !cupsMine.has(T.id)) continue;
    const end = Math.max(0, ...(T.duels || []).map(d => +new Date(d.ends_at))); if (end < lim) continue;
    out.push({ at: end + 1, res: 'cup', title: `${T.title}: şampiyon ${ch}`, sub: 'Oy verdiğin kupa sona erdi.', cup: true });
  }
  const won = {}; for (const l of mp?.log || []) if (l.reason === 'win' || l.reason === 'draw') won[l.ref] = l.amount;
  out.forEach(x => { if (x.id && won[x.id]) x.sub += ` +${won[x.id]} yıldız`; });
  for (const l of mp?.log || []) {
    if (!['streak', 'cup'].includes(l.reason)) continue; const at = +new Date(l.created_at); if (at < lim) continue;
    out.push({ at: at + 2, res: 'star', title: l.reason === 'streak' ? `7 günlük seri! +${l.amount} yıldız` : `Şampiyonu bildin! +${l.amount} yıldız`, sub: l.label || RSN[l.reason] || '' });
  }
  ui.notifs = out.sort((x, y) => y.at - x.at).slice(0, 20); paintNdot();
}
function paintNdot() { const n = (ui.notifs || []).filter(x => x.at > nSeen()).length, d = $('#ndot'); if (d) { d.hidden = !n; d.textContent = n > 9 ? '9+' : n || ''; } const b = $('#notifBtn'); if (b) b.setAttribute('aria-label', n ? `Bildirimler, ${n} yeni` : 'Bildirimler'); }
function openNotifs() {
  const p = $('#npanel'), seen = nSeen(), L = ui.notifs || [];
  p.innerHTML = `<div class="nh"><b>Bildirimler</b><button class="lnk" type="button" id="nclose">Kapat</button></div>` + (L.length ? `<ul class="nl">${L.map(x => `<li class="${x.at > seen ? 'new' : ''}"><span class="ni ${x.res}">${ico(x.res === 'won' ? 'ok' : x.res === 'lost' ? 'no' : x.res === 'cup' ? 'cup' : x.res === 'star' ? 'star' : 'other')}</span><div><b>${esc(x.title)}</b><span class="mut">${x.cup && x.res !== 'cup' ? 'Kupa · ' : ''}${esc(x.sub)} · ${ago(x.at)}</span></div>${x.id ? `<button class="lnk" type="button" data-nduel="${x.id}">Gör</button>` : ''}</li>`).join('')}</ul>`
    : '<p class="empty">Henüz bildirim yok. Oy verdiğin düellolar bitince sonuçları burada görürsün.</p>');
  p.hidden = false; $('#notifBtn').setAttribute('aria-expanded', 'true');
  try { localStorage.setItem(nKey(), String(Date.now())); } catch (e) { } paintNdot();
}
function closeNotifs() { const p = $('#npanel'); if (p) p.hidden = true; const b = $('#notifBtn'); if (b) b.setAttribute('aria-expanded', 'false'); }
function ago(t) { const m = Math.round((Date.now() - t) / 6e4); return m < 60 ? `${Math.max(m, 1)} dk önce` : m < 1440 ? `${Math.round(m / 60)} sa önce` : `${Math.round(m / 1440)} gün önce`; }
/* Giriş / üyelik penceresi */
function setMode(m) {
  ui.mode = m; const up = m === 'up', rs = m === 'reset', np = m === 'newpw';
  document.querySelectorAll('.seg button').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
  $('#atitle').textContent = ({ up: 'Üye ol', in: 'Giriş yap', reset: 'Şifremi unuttum', newpw: 'Yeni şifre belirle' })[m];
  $('#asub').textContent = ({ up: 'Üye ol', in: 'Giriş yap', reset: 'Sıfırlama bağlantısı gönder', newpw: 'Şifreyi kaydet' })[m];
  $('#aform .seg').hidden = np; $('#auserw').hidden = !up; $('#aokw').hidden = !up;
  $('#aemail').closest('label').hidden = np; $('#apw').closest('label').hidden = rs; $('#apw2w').hidden = !np; $('#forgot').hidden = m !== 'in';
  $('#rsnote').hidden = !rs; $('#apw').autocomplete = up || np ? 'new-password' : 'current-password'; msg($('#amsg'), '');
}
function openZoom(b) {
  $('#zimg').src = b.dataset.zoom; $('#zimg').alt = b.dataset.zt; $('#zt').textContent = b.dataset.zt;
  $('#zc').textContent = b.dataset.zc || ''; $('#zc').hidden = !b.dataset.zc; $('#zov').classList.add('on'); ui.zBack = b; $('#zclose').focus();
}
function closeZoom() { $('#zov').classList.remove('on'); $('#zimg').removeAttribute('src'); if (ui.zBack) ui.zBack.focus(); ui.zBack = null; }
function openAuth(m) { setMode(m); captcha(); $('#ademo').hidden = !api.demo; $('#ov').classList.add('on'); setTimeout(() => $(m === 'up' ? '#auser' : m === 'newpw' ? '#apw' : '#aemail').focus(), 30); }
function closeAuth() { $('#ov').classList.remove('on'); ui.after = null; if (ui.hidePw) ui.hidePw(); }

// Üst başlığın gerçek yüksekliği: yapışkan çubuklar tam altına otursun, arada boşluk kalmasın
(() => { const h = document.querySelector('header'); if (!h) return; const set = () => document.documentElement.style.setProperty('--hh', h.getBoundingClientRect().height + 'px');
  set(); addEventListener('resize', set); if ('ResizeObserver' in window) new ResizeObserver(set).observe(h); })();
// Ana ekrana ekle: uygulama olarak açıldıysa rehberi gizle, cihaza uyan adımı öne al, destekleyen tarayıcıda yükle butonu
let instEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); instEvt = e; const b = $('#iinstall'); if (b) b.hidden = false; });
document.addEventListener('click', async e => { if (!e.target.closest('#iinstall') || !instEvt) return; instEvt.prompt(); try { await instEvt.userChoice; } catch (er) { } instEvt = null; $('#iinstall').hidden = true; });
function paintInstall() {
  const sec = $('#iinst'); if (!sec) return;
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true) { sec.hidden = true; return; }
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), and = /Android/i.test(navigator.userAgent);
  const box = sec.querySelector('.isteps'), first = ios ? 'ios' : and ? 'android' : null;
  if (first) { const el = box.querySelector(`[data-os="${first}"]`); box.prepend(el); el.classList.add('me'); }
}
paintInstall();
// Tanıtım: yalnızca "Önce bir göz at" ya da giriş/üyelik tamamlanınca bir daha gösterilmez
const introDone = () => { try { localStorage.setItem('ikilem-intro', '1'); } catch (er) { } hideIntro(); };
const hideIntro = () => { $('#intro').hidden = true; document.body.classList.remove('noscroll'); };
const showIntro = () => { $('#intro').hidden = false; document.body.classList.add('noscroll'); };
document.addEventListener('click', e => { const b = e.target.closest('[data-intro]'); if (!b) return; e.preventDefault();
  const k = b.dataset.intro;
  if (k === 'up' || k === 'in') return openAuth(k);
  if (k === 'legal') { ui.introBack = true; hideIntro(); location.hash = '#gizlilik'; window.scrollTo(0, 0); return; }
  introDone(); window.scrollTo(0, 0); });
document.addEventListener('click', e => { const a = e.target.closest('[data-legal-from-auth]'); if (!a) return; e.preventDefault(); ui.legalAuth = ui.mode; $('#ov').classList.remove('on'); if (!$('#intro').hidden) { ui.introBack = true; hideIntro(); } location.hash = '#gizlilik'; window.scrollTo(0, 0); });
document.addEventListener('pointerdown', e => { const p = $('#npanel'); if (p && !p.hidden && !e.target.closest('#npanel,#notifBtn')) closeNotifs(); });
document.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.remove(); }, true);
document.addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return;
  try {
    if (t.classList.contains('pick')) vote(Number(t.closest('.duel').dataset.id) || t.closest('.duel').dataset.id, t.dataset.v);
    else if (t.dataset.g || t.dataset.s) {
      const box = t.closest('#chips, #tabs, #stabs'), g = t.dataset.g, s = t.dataset.s;
      if (box?.id === 'chips') { if (g) { ui.fg = g; ui.f = 'all'; } else ui.f = ui.f === s ? 'all' : s; paintKesfet(); }
      else if (box?.id === 'tabs') { ui.lb = g ? GROUPS.find(x => x.k === g).cats[0] : s; await rLider(); }
      else if (box?.id === 'stabs') { const ts = ui.topics || []; if (g) { const gr = GROUPS.find(x => x.k === g), t0 = gr.tp.map(sl => ts.find(x => x.slug === sl)).find(Boolean); if (t0) ui.st = t0.id; } else ui.st = Number(s) || s; ui.confirm = null; await rSehirler(); }
    }
    else if (t.dataset.mode) setMode(t.dataset.mode);
    else if (t.dataset.ok) { t.disabled = true; await api.approve(Number(t.dataset.ok) || t.dataset.ok, 24); toast('Öneri onaylandı, düello yayında.'); await render(); }
    else if (t.dataset.no) { t.disabled = true; await api.reject(Number(t.dataset.no) || t.dataset.no); await render(); }
    else if (t.dataset.endnow) { if (!await confirmBox({ title: 'Düello şimdi bitirilsin mi?', text: 'Süresi beklenmeden sonuçlandırılır; o ana kadarki oylara göre kazanan belirlenir ve yıldızlar dağıtılır.' })) return; t.disabled = true; await api.closeDuel(Number(t.dataset.endnow) || t.dataset.endnow); toast('Düello kapatıldı, puanlar güncellendi.'); await render(); }
    else if (t.dataset.cancel) { if (!await confirmBox({ title: 'Düello iptal edilsin mi?', text: 'Düello ve verilen oylar silinir; kimse yıldız kazanmaz ya da kaybetmez. Geri alınamaz.', danger: true, ok: 'İptal et' })) return; t.disabled = true; toast(await api.endDuel(Number(t.dataset.cancel), true)); await render(); }
    else if (t.dataset.cv) await natVote(Number(t.dataset.tp) || t.dataset.tp, Number(t.dataset.cv) || t.dataset.cv);
    else if (t.dataset.act === 'city') openCity();
    else if (t.dataset.act === 'signup') openAuth('up');
    else if (t.dataset.qok || t.dataset.qno) { t.disabled = true; const ok = !!t.dataset.qok; await api.resolveQuarantine(Number(t.dataset.qok || t.dataset.qno), t.dataset.qh || null, ok ? 'ok' : 'void'); toast(ok ? 'Oylar sayıma eklendi.' : 'Oylar iptal edildi.'); await rQuar(); }
    else if (t.id === 'ccancel') closeCity();
    else if (t.id === 'loginBtn2' || t.dataset.act === 'login') openAuth('in');
    else if (t.id === 'stRef') rStats();
    else if (t.dataset.dtab) { ui.dtab = t.dataset.dtab; paintKesfet(); window.scrollTo({ top: 0 }); }
    else if (t.dataset.lbm) { ui.lbMode = t.dataset.lbm; await rLider(); }
    else if (t.dataset.lbd !== undefined) { ui.lbDays = +t.dataset.lbd; await rLider(); }
    else if (t.id === 'notifBtn') { if ($('#npanel').hidden) { await loadNotifs(true); openNotifs(); } else closeNotifs(); }
    else if (t.id === 'nclose') closeNotifs();
    else if (t.dataset.nduel) { closeNotifs(); const id = +t.dataset.nduel; if (ui.v !== 'duello') { location.hash = '#duello'; setTimeout(() => gotoDuel(id), 900); } else gotoDuel(id); }
    else if (t.closest && t.closest('.atabs [data-at]')) { ui.at = t.closest('[data-at]').dataset.at; showAt(); window.scrollTo(0, 0); if (ui.at === 'durum') rStats(); else rTools(); }
    else if (t.id === 'admOut') api.signOut();
    else if (t.dataset.livemore !== undefined) { ui.liveN = (ui.liveN || 20) + 20; paintKesfet(); }
    else if (t.dataset.skip || t.dataset.unskip) { const on = !!t.dataset.skip, el = t.closest('.duel'); setSkip(t.dataset.skip || t.dataset.unskip, on);
      if (on && el) { SND.play('swoosh'); el.classList.add('gone'); setTimeout(() => { paintKesfet(); toast('Listenin sonuna taşındı. Oyların etkilenmedi.'); }, 220); } else paintKesfet(); }
    else if (t.dataset.share) shareDuel(Number(t.dataset.share) || t.dataset.share);
    else if (t.dataset.chg) { const id = Number(t.dataset.chg) || t.dataset.chg; ui.chg = ui.chg === id ? null : id; ui.confirm = null; await rSehirler(); }
    else if (t.dataset.nshare) await shareNat(Number(t.dataset.nshare) || t.dataset.nshare);
    else if (t.dataset.why) openWhy(Number(t.dataset.why) || t.dataset.why);
    else if (t.dataset.report) { if (!api.me()) { openAuth('in'); return; } await api.reportReason(Number(t.dataset.report)); toast('Bildirimin alındı. Teşekkürler.'); await loadWhy(Number(t.dataset.d) || t.dataset.d); }
    else if (t.dataset.hide) { await api.hideReason(Number(t.dataset.hide)); toast('Not gizlendi.'); await loadWhy(Number(t.dataset.d) || t.dataset.d); }
    else if (t.dataset.gotoDuel) gotoDuel(Number(t.dataset.gotoDuel) || t.dataset.gotoDuel);
    else if (t.id === 'shclose') $('#shov').classList.remove('on');
    else if (t.dataset.legalBack !== undefined) { const b = ui.legalAuth; ui.legalAuth = null; location.hash = '#' + (ui.introBack ? 'duello' : ui.legalFrom || 'duello'); if (ui.introBack) { ui.introBack = false; showIntro(); } window.scrollTo(0, 0); if (b) setTimeout(() => { openAuth(b); }, 120); }
    else if (t.id === 'pwchange') openAuth('newpw');
    else if (t.id === 'galrun') galRun(60, $('#galretry').checked);
    else if (t.dataset.galf) { ui.galF = t.dataset.galf; ui.galN = 30; rGallery(); }
    else if (t.dataset.galmore !== undefined) { ui.galN = (ui.galN || 30) + 30; rGallery(); }
    else if (t.dataset.jump) { $('#' + t.dataset.jump).scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else if (t.dataset.galedit) { ui.galEdit = t.dataset.galedit; rGallery(); }
    else if (t.dataset.galcancel !== undefined) { ui.galEdit = null; rGallery(); }
    else if (t.dataset.galdel) { const x = galItem(t.dataset.galdel); if (x) { await api.setImage(x.t, x.id, null, 'yok'); x.image_url = null; x.image_source = 'yok'; toast('Görsel kaldırıldı.'); rGallery(); } }
    else if (t.dataset.galre) { const x = galItem(t.dataset.galre); if (!x) return; t.disabled = true;
      if (x.kind === 'movie' || x.kind === 'tv') { try { const r = await findImage(x.kind, x.title, x.sub); if (r) { await api.setImage(x.t, x.id, r.url, r.src); toast('Yeni görsel bulundu.'); await rGallery(true); } else toast(akey('tmdb') ? 'Görsel bulunamadı.' : 'Film ve dizi için önce TMDB anahtarını kaydet.'); } catch (e) { toast(tr(e.message)); } t.disabled = false; return; }
      await api.setImage(x.t, x.id, null, null); x.image_url = null; x.image_source = null; galRun(80, false); }
    else if (t.id === 'shdl') saveShare();
    else if (t.dataset.cupplay) { const [tid, i] = t.dataset.cupplay.split(':'); openCup(Number(tid) || tid, i !== undefined ? +i : undefined); }
    else if (t.dataset.cupi !== undefined && ui.cupPlay) { ui.cupPlay.i = +t.dataset.cupi; paintCup(); }
    else if (t.id === 'cupx' || t.id === 'cupx2') closeCup();
    else if (t.id === 'shgo') { ui.shareCanvas.toBlob(async b => { try { await navigator.share({ files: [new File([b], 'ikilem.png', { type: 'image/png' })], text: ui.shareText }); } catch (err) { } }, 'image/png'); }
    else if (t.id === 'tautopick') { const n = +$('#tsize').value; document.querySelectorAll('#tlist input').forEach((x, i) => { x.checked = i < n; }); updTCount(); }
    else if (t.dataset.more2) { const id = Number(t.dataset.more2) || t.dataset.more2; ui.showN = ui.showN || {}; ui.showN[id] = (ui.showN[id] || 150) + 150; const tp = (ui.topics || []).find(x => String(x.id) === t.dataset.more2); if (tp) await rankPanel(tp); }
    else if (t.dataset.more) { ui.showAll = ui.showAll || {}; ui.showAll[Number(t.dataset.more) || t.dataset.more] = true; const tp = (ui.topics || []).find(x => String(x.id) === t.dataset.more); if (tp) await rankPanel(tp); }
    else if (t.id === 'themeBtn') { const r = document.documentElement, dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; r.dataset.theme = dark ? 'light' : 'dark'; try { localStorage.setItem('ikilem-theme', r.dataset.theme); } catch (err) { } renderUser(); }
    else if (t.id === 'wfind') {
      const kind = KIND[$('#wcat').value], title = $('#wtitle').value.trim(), m = $('#wmsg');
      if (api.demo) return msg(m, 'Görsel bulma gerçek sitede çalışır; önizleme dış sitelere bağlanamaz.', 'err');
      if (!title) return msg(m, 'Önce eser adını yaz.', 'err');
      if (!kind) return msg(m, 'Bu kategori için otomatik görsel aranmıyor; adresi elle ekleyebilirsin.', 'err');
      t.disabled = true; msg(m, 'Aranıyor…');
      const r = await findImage(kind, title, $('#wsub').value); t.disabled = false;
      if (!r) return msg(m, kind === 'movie' || kind === 'tv' ? (akey('tmdb') ? 'Görsel bulunamadı.' : 'Film ve dizi görselleri için TMDB anahtarı gerekiyor (Görseller panelinden ekle).') : kind === 'game' && !akey('rawg') ? 'Oyun görselleri için RAWG anahtarı gerekiyor (Görseller panelinden ekle).' : 'Görsel bulunamadı.', 'err');
      $('#wimg').value = r.url; $('#wimg').dataset.src = r.src;
      const pv = $('#wprev'); pv.hidden = false; pv.innerHTML = `<img src="${esc(r.url)}" alt=""><span>Kaynak: ${esc(r.src)}. Yanlışsa adresi değiştirebilirsin.</span>`; msg(m, '');
    }
    else if (t.id === 'keysave') {
      try { localStorage.setItem('ikilem-tmdb', $('#ktmdb').value.trim()); localStorage.setItem('ikilem-rawg', $('#krawg').value.trim()); } catch (err) { }
      $('#imgstat').textContent = imgStatus(); msg($('#imgmsg'), 'Anahtarlar bu tarayıcıya kaydedildi.', 'ok');
    }
    else if (t.id === 'imgall') {
      const m = $('#imgmsg');
      if (api.demo) return msg(m, 'Görsel bulma gerçek sitede çalışır; önizleme dış sitelere bağlanamaz.', 'err');
      t.disabled = true;
      // Tarayıcıdan aranabilenler: film/dizi (TMDB) ve oyun (RAWG). Diğerleri sunucuda aranır.
      const okKind = k => ((k === 'movie' || k === 'tv') && akey('tmdb')) || (k === 'game' && akey('rawg'));
      const all = (await api.missingImages()).filter(it => okKind(it.kind));
      // Aynı adı tek kez ara: bulunan afiş Düello eserine de Türkiye adayına da yazılır
      const groups = new Map(); all.forEach(it => { const k = it.kind + '|' + trq(it.title); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(it); });
      const jobs = [...groups.values()]; let found = 0, done = 0;
      if (!jobs.length) { t.disabled = false; return msg(m, akey('tmdb') ? 'Film ve dizilerde eksik afiş yok.' : 'Önce TMDB anahtarını kaydet.', akey('tmdb') ? 'ok' : 'err'); }
      const work = async g => { const it = g.find(x => x.t === 'works') || g[0];
        try { const r = await findImage(it.kind, it.title, it.sub); if (r) { for (const x of g) await api.setImage(x.t, x.id, r.url, r.src); found++; } } catch (err) { }
        done++; msg(m, `${done}/${jobs.length} aranıyor · ${found} afiş bulundu`); };
      for (let i = 0; i < jobs.length; i += 4) { await Promise.all(jobs.slice(i, i + 4).map(work)); await new Promise(r => setTimeout(r, 120)); }
      const list = jobs;
      t.disabled = false; ui.topics = null;
      msg(m, `${list.length} film/dizi arandı, ${found} tanesine afiş eklendi (Düello ve Türkiye listelerine birlikte).${found < list.length ? ' Bulunamayanları galeriden elle ekleyebilirsin.' : ''} Kitap, kişi, yemek ve şarkılar için galerideki "Eksik görselleri sunucuda bul" butonunu kullan.`, 'ok'); C.clear();
    }
    else if (t.id === 'loginBtn') openAuth('in');
    else if (t.id === 'signupBtn') openAuth('up');
    else if (t.id === 'logout') { await api.signOut(); if (ui.v === 'yonetim') ui.at = 'durum'; await render(); }
    else if (t.id === 'acancel') closeAuth();
  } catch (err) { t.disabled = false; toast(tr(err.message)); }
});
// Arka plana dokununca kapanma: yalnızca dokunuş arka planda başlayıp bittiyse ve formda yazılı bir şey yoksa
// (metin seçerken fare dışarı kayınca ya da telefonda klavyeyi kapatmak için boşluğa dokununca pencere kapanmasın)
let ovDown = false;
$('#ov').addEventListener('pointerdown', e => { ovDown = e.target.id === 'ov'; });
$('#ov').addEventListener('click', e => { const fromBg = ovDown; ovDown = false; if (e.target.id !== 'ov' || !fromBg) return;
  if ([...$('#aform').querySelectorAll('input:not([type=checkbox])')].some(i => i.value.trim())) return; closeAuth(); });
// Şifreyi göster / gizle
{ const EYE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    EYEOFF = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7c1.8 0 3.3-.5 4.6-1.2M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
  document.querySelectorAll('#aform input[type=password]').forEach(i => {
    const w = document.createElement('span'); w.className = 'pwbox'; i.replaceWith(w); w.append(i);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pweye'; b.setAttribute('aria-label', 'Şifreyi göster'); b.innerHTML = EYE; w.append(b);
    b.addEventListener('click', () => { const show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.innerHTML = show ? EYEOFF : EYE; b.setAttribute('aria-label', show ? 'Şifreyi gizle' : 'Şifreyi göster'); b.setAttribute('aria-pressed', String(show)); i.focus(); });
  });
  ui.hidePw = () => document.querySelectorAll('#aform .pwbox').forEach(w => { const i = w.querySelector('input'), b = w.querySelector('button'); i.type = 'password'; b.innerHTML = EYE; b.setAttribute('aria-label', 'Şifreyi göster'); b.setAttribute('aria-pressed', 'false'); });
}
$('#cupov').addEventListener('click', e => { if (e.target.id === 'cupov') closeCup(); });
$('#zov').addEventListener('click', e => { if (e.target.id === 'zov' || e.target.closest('#zclose')) closeZoom(); });
document.addEventListener('click', e => { const z = e.target.closest('[data-zoom]'); if (z) { e.preventDefault(); e.stopPropagation(); openZoom(z); } }, true);
$('#shov').addEventListener('click', e => { if (e.target.id === 'shov') $('#shov').classList.remove('on'); });
document.addEventListener('submit', async e => {
  const f = e.target.closest('form[data-whyf]'); if (!f) return; e.preventDefault();
  const id = Number(f.dataset.whyf) || f.dataset.whyf, v = f.querySelector('input').value;
  try { await api.addReason(id, v); toast('Notun eklendi.'); await loadWhy(id); } catch (err) { toast(tr(err.message)); }
});
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if ($('#zov').classList.contains('on')) closeZoom(); else if ($('#whyov').classList.contains('on')) closeWhy(); if ($('#cupov').classList.contains('on')) closeCup(); if ($('#ov').classList.contains('on')) closeAuth(); if ($('#cov').classList.contains('on')) closeCity(); });

document.addEventListener('submit', async e => {
  const f = e.target.closest('[data-cupform]'); if (!f) return; e.preventDefault();
  const tid = Number(f.dataset.cupform) || f.dataset.cupform, v = f.querySelector('select').value; if (!v) return toast('Önce bir eser seç.');
  try { await api.predictCup(tid, Number(v) || v); ui.cupPred = ui.cupPred || {}; ui.cupPred[tid] = { tournament_id: tid, work_id: Number(v) || v, points: null }; toast('Şampiyon tahminin kaydedildi.'); paintKesfet(); } catch (er) { toast(tr(er.message)); }
});
document.addEventListener('submit', async e => {
  const f = e.target.closest('[data-galset]'); if (!f) return; e.preventDefault();
  const x = galItem(f.dataset.galset), u = f.querySelector('input').value.trim(); if (!x) return;
  if (!/^https:\/\/\S+$/.test(u)) return toast('Görsel adresi https:// ile başlamalı.');
  try { await api.setImage(x.t, x.id, u, 'Görsel: yönetici tarafından eklendi'); x.image_url = u; x.image_source = 'Görsel: yönetici tarafından eklendi'; ui.galEdit = null; toast('Görsel kaydedildi.'); rGallery(); } catch (er) { toast(tr(er.message)); }
});
// Telefondan/bilgisayardan fotoğraf yükleme: en uzun kenar 900 piksele küçültülür, JPEG olarak depoya konur
async function shrinkImage(file) {
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Görsel okunamadı.')); i.src = URL.createObjectURL(file); });
  const k = Math.min(1, 900 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src);
  return await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
}
document.addEventListener('change', async e => {
  const inp = e.target.closest && e.target.closest('input[data-galup]'); if (!inp || !inp.files || !inp.files[0]) return;
  const x = galItem(inp.dataset.galup); if (!x || !api.uploadImage) return;
  const lb = inp.closest('label'); if (lb) lb.classList.add('busy');
  try {
    toast('Fotoğraf yükleniyor…');
    const blob = await shrinkImage(inp.files[0]);
    const url = await api.uploadImage(`${x.t}/${x.id}-${Date.now()}.jpg`, blob), src = 'Fotoğraf: yönetici tarafından yüklendi';
    await api.setImage(x.t, x.id, url, src);
    // Sunucu eşini de (düello eseri ↔ Türkiye adayı) güncelledi; galeride aynı adlı ve aynı türdeki kaydı da yenile
    (ui.gal || []).filter(y => y.kind === x.kind && y.title.toLocaleLowerCase('tr') === x.title.toLocaleLowerCase('tr')).forEach(y => { y.image_url = url; y.image_source = src; });
    x.image_url = url; x.image_source = src; ui.galEdit = null; toast('Fotoğraf kaydedildi.'); rGallery();
  } catch (er) { toast(tr(er.message)); } finally { if (lb) lb.classList.remove('busy'); inp.value = ''; }
});
$('#galcat').addEventListener('change', e => { ui.galCat = e.target.value; ui.galN = 30; rGallery(); });
let galT; $('#galq').addEventListener('input', () => { clearTimeout(galT); galT = setTimeout(() => { ui.galN = 30; rGallery(); }, 200); });
$('#delform').addEventListener('submit', async e => {
  e.preventDefault(); const me = api.me(), m = $('#delmsg'); if (!me) return;
  if ($('#delconf').value.trim().toLowerCase() !== String(me.username).toLowerCase()) return msg(m, 'Kullanıcı adın eşleşmedi.', 'err');
  const b = e.target.querySelector('button'); b.disabled = true;
  try { await api.deleteAccount(); $('#delconf').value = ''; $('#delacc').open = false; location.hash = '#turkiye'; toast('Hesabın ve tüm verilerin silindi.'); await render(); }
  catch (er) { msg(m, tr(er.message), 'err'); } finally { b.disabled = false; }
});
$('#aform').addEventListener('submit', async e => {
  e.preventDefault(); const m = $('#amsg'), email = $('#aemail').value.trim(), pw = $('#apw').value, user = $('#auser').value.trim();
  if (ui.mode !== 'newpw' && CFG.turnstile && !api.demo && !capTok) return msg(m, 'Güvenlik doğrulaması tamamlanmadı. Kutucuğun yeşil tik olmasını bekle, gerekirse üzerine dokun.', 'err');
  if (ui.mode === 'reset') {
    if (!/^\S+@\S+\.\S+$/.test(email)) return msg(m, 'Geçerli bir e-posta adresi yaz.', 'err');
    $('#asub').disabled = true;
    try { await api.resetPassword(email); msg(m, 'Bu adrese kayıtlı bir hesap varsa şifre sıfırlama bağlantısı gönderildi. E-postanı (gerekirse gereksiz klasörünü) kontrol et.', 'ok'); }
    catch (er) { msg(m, tr(er.message), 'err'); } finally { $("#asub").disabled = false; captcha(); } return;
  }
  if (ui.mode === 'newpw') {
    if (pw.length < 8) return msg(m, 'Şifre en az 8 karakter olmalı.', 'err');
    if (pw !== $('#apw2').value) return msg(m, 'İki şifre aynı değil.', 'err');
    $('#asub').disabled = true;
    try { await api.newPassword(pw); $('#apw').value = $('#apw2').value = ''; closeAuth(); toast('Yeni şifren kaydedildi.'); render(); }
    catch (er) { msg(m, tr(er.message), 'err'); } finally { $('#asub').disabled = false; } return;
  }
  if (ui.mode === 'up' && !/^[a-zA-Z0-9_.]{3,24}$/.test(user)) return msg(m, 'Kullanıcı adı 3–24 karakter olmalı; harf, rakam, _ ve . kullanabilirsin.', 'err');
  if (!email || !pw) return msg(m, 'E-posta ve şifreyi doldur.', 'err');
  if (ui.mode === 'up' && !$('#aok').checked) return msg(m, 'Üye olmak için gizlilik ve kullanım koşullarını kabul etmelisin.', 'err');
  $('#asub').disabled = true;
  try {
    if (ui.mode === 'up') {
      const r = await api.signUp(email, pw, user);
      if (r.needsConfirm) { setMode('in'); captcha(); msg(m, 'Doğrulama bağlantısı e-postana gönderildi. Onayladıktan sonra buradan giriş yap.', 'ok'); return; }
    } else await api.signIn(email, pw);
    const f = ui.after; $('#ov').classList.remove('on'); ui.after = null; $('#apw').value = ''; capTok = null; if (ui.hidePw) ui.hidePw();
    await render(); if (f) f();
  } catch (err) { msg(m, tr(err.message), 'err'); captcha(); } finally { $('#asub').disabled = false; }
});
$('#oform').addEventListener('submit', async e => {
  e.preventDefault(); const m = $('#omsg'), a = $('#oat').value.trim(), b = $('#obt').value.trim();
  if (!a || !b) return msg(m, 'İki eserin adını da yaz.', 'err');
  if (lc(a) === lc(b)) return msg(m, 'İki köşede aynı eser olamaz.', 'err');
  if (!api.me()) { ui.after = () => $('#oform').requestSubmit(); openAuth('up'); return; }
  try {
    await api.suggest({ category: $('#ocat').value, a_title: a, a_subtitle: $('#oas').value.trim() || null, b_title: b, b_subtitle: $('#obs').value.trim() || null });
    ['#oat', '#oas', '#obt', '#obs'].forEach(s => { $(s).value = ''; }); msg(m, 'Önerin admin onayına gönderildi.', 'ok'); await rProfil();
  } catch (err) { msg(m, tr(err.message), 'err'); }
});
$('#wform').addEventListener('submit', async e => {
  e.preventDefault(); const m = $('#wmsg'), q = $('#wq').value.trim(), img = $('#wimg').value.trim();
  const w = { category: $('#wcat').value, title: $('#wtitle').value.trim(), subtitle: $('#wsub').value.trim() || null, description: $('#wdesc').value.trim() || null, highlights: $('#whl').value.trim().split(/\s*[,\n·]\s*/).filter(Boolean).join(' · ') || null, quote: q || null, quote_label: q ? $('#wql').value : null, image_url: img || null, image_source: img ? ($('#wimg').dataset.src || 'Elle eklendi') : null };
  if (!w.title) return msg(m, 'Eser adını yaz.', 'err');
  if (img && !/^https:\/\/\S+$/.test(img)) return msg(m, 'Görsel adresi https:// ile başlamalı.', 'err');
  try { await api.addWork(w); e.target.reset(); $('#wimg').dataset.src = ''; $('#wprev').hidden = true; $('#wcat').value = w.category; msg(m, `Eklendi: ${w.title}`, 'ok'); $('#dcat').value = w.category; await fillDuelSel(); }
  catch (err) { msg(m, tr(err.message), 'err'); }
});
$('#tcat').addEventListener('change', fillTList);
$('#tsize').addEventListener('change', fillTList);
$('#tlist').addEventListener('change', updTCount);
$('#tform').addEventListener('submit', async e => {
  e.preventDefault(); const m = $('#tmsg'), title = $('#ttitle').value.trim(), need = +$('#tsize').value;
  const ids = [...document.querySelectorAll('#tlist input:checked')].map(x => Number(x.value) || x.value);
  if (title.length < 3) return msg(m, 'Kupaya bir ad ver.', 'err');
  if (ids.length !== need) return msg(m, `Tam ${need} eser seçmelisin; şu an ${ids.length} seçili.`, 'err');
  try { await api.createTournament(title, $('#tcat').value, ids, +$('#thours').value); msg(m, `Kupa başladı: ${title}`, 'ok'); $('#ttitle').value = ''; }
  catch (err) { msg(m, tr(err.message), 'err'); }
});
$('#dcat').addEventListener('change', () => { $('#da').value = ''; $('#db').value = ''; fillDuelSel(); });
$('#dform').addEventListener('submit', async e => {
  e.preventDefault(); const m = $('#dmsg'), a = $('#da').value, b = $('#db').value;
  if (!a || !b) return msg(m, 'İki köşeyi de seç.', 'err');
  if (a === b) return msg(m, 'Bir eser kendisiyle kapışamaz.', 'err');
  const ta = $('#da').selectedOptions[0].textContent, tb = $('#db').selectedOptions[0].textContent;
  try { await api.addDuel(Number(a) || a, Number(b) || b, +$('#ddur').value, $('#dfeat').checked); $('#da').value = ''; $('#db').value = ''; $('#dfeat').checked = false; msg(m, `Yayında: ${ta} vs ${tb}`, 'ok'); await rAdmin(); }
  catch (err) { msg(m, tr(err.message), 'err'); }
});

document.addEventListener('click', e => { const g = e.target.closest('a[data-goto]'); if (g) { ui.topicSlug = g.dataset.goto; ui.city = 0; } });
/* Harita: dokunma, ipucu, şehir seçimi formu */
async function setScope(c) {
  ui.city = c; ui.confirm = null;
  document.querySelectorAll('#smap path.sel').forEach(x => x.classList.remove('sel'));
  const p = c && document.querySelector(`#smap path[data-c="${c}"]`); if (p) { p.classList.add('sel'); p.parentNode.appendChild(p); }
  const t = (ui.topics || []).find(x => x.id === ui.st);
  try { if (t) await rankPanel(t); } catch (err) { toast(tr(err.message)); }
}
document.addEventListener('click', async e => {
  const p = e.target.closest('#smap path[data-c]'); if (!p) return;
  await setScope(+p.dataset.c);
  if (matchMedia('(max-width:900px)').matches) $('#rankp').scrollIntoView({ behavior: 'smooth', block: 'start' });
});
document.addEventListener('mousemove', e => {
  const p = e.target.closest && e.target.closest('.mapbox path[data-c]'), tip = $('#tip');
  if (!p) { tip.hidden = true; return; }
  tip.textContent = p.dataset.t; tip.hidden = false;
  tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + 'px'; tip.style.top = (e.clientY + 16) + 'px';
});
document.addEventListener('change', e => {
  if (e.target.id === 'cpick') setScope(Number(e.target.value));
  if (e.target.id === 'mycity') { const v = Number(e.target.value); if (!v || v === api.me()?.city) return; openCity(); $('#csel').value = String(v); }
});
$('#cov').addEventListener('click', e => { if (e.target.id === 'cov') closeCity(); });
/* Profil simgesi seçici */
function avPaint() {
  const st = ui.av, cur = `${st.m}:${st.m === 'i' ? st.ic : (st.l || '?')}:${st.c}`;
  $('#avprev').innerHTML = avHtml(st.m === 'l' && !st.l ? `l:?:${st.c}` : cur, '', 'pf big') || '';
  document.querySelectorAll('[data-avm]').forEach(b => b.classList.toggle('on', b.dataset.avm === st.m));
  $('#avicons').hidden = st.m !== 'i'; $('#avltl').hidden = st.m !== 'l';
  $('#avicons').innerHTML = Object.keys(AV_ICONS).map(k => `<button type="button" class="avo ${st.ic === k ? 'on' : ''}" data-avi="${k}" aria-label="${k}" style="--ac:${st.c}">${ico(AV_ICONS[k])}</button>`).join('');
  $('#avcols').innerHTML = AV_COLORS.map(c => `<button type="button" class="avc ${st.c === c ? 'on' : ''}" data-avc="${c}" style="background:${c}" aria-label="Renk"></button>`).join('');
}
function openAvatar() {
  const me = api.me(); if (!me) return; if (!api.setAvatar) return toast('Önizleme modunda kullanılamaz.');
  const a = avParse(me.avatar) || { m: 'i', v: 'star', c: AV_COLORS[0] };
  ui.av = { m: a.m, ic: a.m === 'i' ? a.v : 'star', l: a.m === 'l' ? a.v : (me.username || '').slice(0, 2).toLocaleUpperCase('tr').replace(/[^A-Z0-9ÇĞİÖŞÜ]/g, ''), c: a.c };
  $('#avlt').value = ui.av.l; msg($('#avmsg'), ''); avPaint(); $('#avov').classList.add('on');
}
const closeAvatar = () => $('#avov').classList.remove('on');
document.addEventListener('click', e => {
  if (e.target.closest('#avbtn')) return openAvatar();
  if (!ui.av || !$('#avov').classList.contains('on')) return;
  const b = e.target.closest('[data-avm],[data-avi],[data-avc]');
  if (b) { if (b.dataset.avm) ui.av.m = b.dataset.avm; if (b.dataset.avi) ui.av.ic = b.dataset.avi; if (b.dataset.avc) ui.av.c = b.dataset.avc; avPaint(); return; }
  if (e.target.id === 'avov' || e.target.id === 'avcancel') return closeAvatar();
});
$('#avlt').addEventListener('input', e => { const v = e.target.value.toLocaleUpperCase('tr').replace(/[^A-Z0-9ÇĞİÖŞÜ]/g, '').slice(0, 2); e.target.value = v; ui.av.l = v; avPaint(); });
$('#avclear').addEventListener('click', async () => { try { await api.setAvatar(null); closeAvatar(); C.clear(); toast('Profil simgen kaldırıldı.'); await render(); } catch (er) { msg($('#avmsg'), tr(er.message), 'err'); } });
$('#avform').addEventListener('submit', async e => {
  e.preventDefault(); const st = ui.av;
  if (st.m === 'l' && !st.l) return msg($('#avmsg'), 'En az bir harf yaz.', 'err');
  try { await api.setAvatar(`${st.m}:${st.m === 'i' ? st.ic : st.l}:${st.c}`); closeAvatar(); C.clear(); toast('Profil simgen kaydedildi.'); await render(); } catch (er) { msg($('#avmsg'), tr(er.message), 'err'); }
});
$('#cform').addEventListener('submit', async e => {
  e.preventDefault(); const v = Number($('#csel').value), m = $('#cmsg');
  if (!v) return msg(m, 'Bir şehir seç.', 'err');
  try { await api.setCity(v); const f = ui.afterCity; $('#cov').classList.remove('on'); ui.afterCity = null; toast(`Şehrin ${cityName(v)} olarak kaydedildi.`); await render(); if (f) f(); }
  catch (err) { msg(m, tr(err.message), 'err'); }
});

/* Sabit filtre çubuğu yapışınca altına ince çizgi */
addEventListener('scroll', () => { document.querySelectorAll('.view.on .filters').forEach(f => f.classList.toggle('stuck', f.getBoundingClientRect().top <= 62)); }, { passive: true });

/* Canlı güncelleme: geri sayım her saniye, oy sayıları belirli aralıklarla */
let lastExp = 0;
setInterval(async () => {
  if (cdUpd() && Date.now() - lastExp > 15e3) { lastExp = Date.now(); await api.expire(); if (!api.demo) await new Promise(r => setTimeout(r, 4000)); await render(); }
}, 1000);
async function poll() {
  if (document.hidden) return;
  // Türkiye sekmesi açıkken sonuçlar ve harita 15 saniyede bir yenilenir (değişiklik varsa ekrana yansır)
  if (ui.v === 'turkiye') { if (Date.now() - (ui.trPoll || 0) > 14000 && !ui.confirm && !document.activeElement?.matches?.('#csq, select')) { ui.trPoll = Date.now(); try { await rSehirler(true); } catch (e) { } } return; }
  if (ui.v !== 'duello') return;
  api.sim();
  try {
    const prev = new Map(ui.active.map(d => [d.id, d]));
    if (api.duelStats) {
      // Önce yalnızca sayılar; düello listesi değiştiyse tam liste çekilir
      const st = await api.duelStats();
      const same = st.length === ui.active.length && st.every(x => prev.has(x.id));
      if (same) { st.forEach(x => { const d = prev.get(x.id); if (d.votes_a !== x.votes_a || d.votes_b !== x.votes_b) { d.votes_a = x.votes_a; d.votes_b = x.votes_b; swap(d, false); } }); return; }
    }
    const act = await api.duels('active');
    const same = act.length === ui.active.length && act.every(d => prev.has(d.id));
    ui.active = act;
    if (!same) { paintKesfet(); return; }
    act.forEach(d => { const p = prev.get(d.id); if (p.votes_a !== d.votes_a || p.votes_b !== d.votes_b || p.mine !== d.mine) swap(d, false); });
  } catch (e) { }
}

(async () => {
  try { const th = localStorage.getItem('ikilem-theme'); if (th) document.documentElement.dataset.theme = th; } catch (e) { }
  ['#ocat', '#wcat', '#dcat', '#tcat'].forEach(s => { $(s).innerHTML = catOpts(); });
  try { api = CFG.demo ? demoApi() : await sbApi(); }
  catch (e) {
    toast('Sunucuya bağlanılamadı, önizleme modunda açıldı.');
    if (!window.IKILEM_SEED) await new Promise(r => { const sc = document.createElement('script'); sc.src = 'seed-data.js'; sc.onload = sc.onerror = r; document.head.appendChild(sc); });
    api = demoApi(); }
  const PL = ' · <a href="#gizlilik">Gizlilik ve kullanım koşulları</a>';
  if (!api.demo) $('#foot').innerHTML = 'İkilem · Görseller ve alıntılar eser sahiplerine aittir. Film ve dizi görselleri TMDB API ile sağlanır; bu ürün TMDB tarafından onaylanmamıştır. Kitap kapakları Open Library, oyun kapakları IGDB, albüm kapakları Deezer kaynaklıdır. Bazı yemek fotoğrafları Pexels\'tendir. Kişi ve yemek fotoğrafları Wikimedia Commons\'tan serbest lisansla, fotoğrafçısı ve lisansı belirtilerek kullanılır. Marka adları ve logoları sahiplerine aittir; yalnızca markayı tanıtmak için gösterilir, İkilem bu markalarla bağlantılı değildir ve onlar tarafından desteklenmez.' + PL;
  if (api.demo) $('#foot').innerHTML = 'İkilem · Önizleme: veriler bu sayfada tutulur, sayfa yenilenince sıfırlanır.' + PL;
  try { await api.init(); } catch (e) { }
  await loadSite();
  try { let v = localStorage.getItem('ikilem-vid'); if (!v) { v = (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36)).toLowerCase(); localStorage.setItem('ikilem-vid', v); } api.track(v); } catch (e) { api.track('anon-' + Math.random().toString(36).slice(2, 12)); }
  api.onAuth(ev => { C.clear(); if (ev === 'PASSWORD_RECOVERY') openAuth('newpw'); if (api.me() && !$('#intro').hidden) introDone(); render(); });
  if (RECOVERY && api.me()) setTimeout(() => openAuth('newpw'), 300);
  if (LINKERR) toast(LINKERR[1] === 'otp_expired' ? 'Bağlantının süresi dolmuş. Yeni bir bağlantı iste.' : 'Bağlantı geçersiz. Yeni bir bağlantı iste.');
  if (RECOVERY || LINKERR || /access_token=/.test(location.hash)) history.replaceState(null, '', location.pathname + '#turkiye');
  // Ana ekrandan açılışta iPhone son açık sayfanın ya da ekleme anındaki adresin (#duello) üzerinden açabiliyor;
  // bildirimden gelinmediyse uygulama her soğuk açılışta Türkiye sekmesinden başlar
  try {
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    const fromPush = new URLSearchParams(location.search).get('src') === 'bildirim';
    if (standalone && !fromPush && /^#?(duello)?$/.test(location.hash)) history.replaceState(null, '', location.pathname + '#turkiye');
    if (fromPush) history.replaceState(null, '', location.pathname + location.hash);
  } catch (e) { }
  addEventListener('hashchange', route);
  route();
  if (!api.demo) swReg();
  let seen = true; try { seen = !!localStorage.getItem('ikilem-intro'); } catch (e) { }
  if (!seen && !api.me() && !RECOVERY && !LINKERR && /^#?(turkiye|duello)?$/.test(location.hash)) { $('#intro').hidden = false; document.body.classList.add('noscroll'); }
  setInterval(poll, api.demo ? 3500 : 15000);
})();
}

// Telefonda harita sabitlenmez; harita ekrandan çıkınca "Haritaya dön" düğmesi görünür
{ const fab = document.getElementById('mapfab'), mw = document.querySelector('.mapwrap');
  if (fab && mw && 'IntersectionObserver' in window) {
    // "Haritaya dön" düğmesinin yerini sabit filtrelerin altındaki özet şeridi aldı
    fab.hidden = true;
    // Sabit üst alanın (menü + filtreler) altı hesaplanır; harita bu çizginin üstüne çıkınca şerit görünür
    const upd = () => {
      const sb = document.getElementById('stabs'), fh = sb ? sb.offsetHeight : 0; document.documentElement.style.setProperty('--fh', fh + 'px');
      if (document.body.dataset.v !== 'turkiye') return;
      const line = (sb ? sb.getBoundingClientRect().bottom : 0) + 8, on = !matchMedia('(min-width:901px)').matches && mw.getBoundingClientRect().bottom < line;
      const U = window.IKUI || {}; if (on !== U.stripOn) { U.stripOn = on; const st = document.getElementById('mapstrip'); if (st) st.hidden = !on; }
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); setInterval(upd, 1500);
    document.addEventListener('click', ev => { if (!ev.target.closest('#mapstrip')) return; const y = mw.getBoundingClientRect().top + scrollY - (document.getElementById('stabs')?.offsetHeight || 0) - 70; scrollTo({ top: Math.max(0, y), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
  } }
