// Görseli eksik eserlere görsel bulur:
// kitap → Google Books kapağı (anahtar varsa), yoksa Open Library (önce Türkçe baskı); şair, yazar, sanatçı, yemek → Wikimedia Commons (yalnızca serbest lisanslı; yemekte yoksa Pexels);
// şarkı → Deezer albüm kapağı (yoksa sanatçı fotoğrafı); şiir → şairin serbest lisanslı fotoğrafı; oyun → IGDB kapağı; film/dizi → TMDB afişi. Anahtarlar yönetim panelinden (app_secrets) ya da Supabase gizli değerlerinden okunur.
// Çağrı: POST /functions/v1/fill-images?limit=40  başlık: x-run-key (public.app_secrets tablosundaki değer)
import { createClient } from "npm:@supabase/supabase-js@2";

const UA = "IkilemBot/1.0 (https://can-art99.github.io/ikilem/)";
const KIND: Record<string, string> = { kitap: "book", ykitap: "book", sair: "person", yazar: "person", sanatci: "person", ysanatci: "person", sarki: "song", ysarki: "song", siir: "by", oyun: "game", moyun: "igdb", masa: "board", telefon: "brand", bilgisayar: "brand", televizyon: "brand", beyazesya: "brand", otomotiv: "brand", atistirmalik: "brand", icecek: "brand", fastfood: "brand", kahve: "brand", spor: "brand", giyim: "brand", yemek: "food", tatli: "food", film: "movie", yfilm: "movie", dizi: "tv", ydizi: "tv" };
const IGDB_ID = "5p821ei7i0cesqdp4n8cxku1lab1p3";
let igdbTok = "";
let sb: any = null;
const keyCache: Record<string, string | null> = {};
// Anahtar önce yönetim panelinden kaydedilen değerden (app_secrets), yoksa Supabase gizli değerinden okunur
async function key(name: string, env: string) {
  if (!(name in keyCache)) {
    const { data } = await sb.from("app_secrets").select("value").eq("name", "key_" + name).maybeSingle();
    keyCache[name] = data?.value || Deno.env.get(env) || null;
  }
  return keyCache[name];
}
async function igdb(title: string, sub: string | null, strict = false) {
  const sec = await key("igdb_secret", "IGDB_CLIENT_SECRET"); if (!sec) throw new Error("IGDB anahtarı yok");
  if (!igdbTok) {
    const t = await fetch(`https://id.twitch.tv/oauth2/token?client_id=${IGDB_ID}&client_secret=${encodeURIComponent(sec)}&grant_type=client_credentials`, { method: "POST" });
    if (!t.ok) throw new Error("Twitch token " + t.status); igdbTok = (await t.json()).access_token;
  }
  // IGDB saniyede 4 istekle sınırlı; 429 gelirse kısa bekleyip yeniden dener
  let r: Response | null = null;
  for (let i = 0; i < 3; i++) {
    r = await fetch("https://api.igdb.com/v4/games", { method: "POST", headers: { "Client-ID": IGDB_ID, Authorization: "Bearer " + igdbTok, "Content-Type": "text/plain" },
      body: `search "${title.replace(/"/g, "")}"; fields name,cover.image_id,first_release_date; where cover != null; limit 8;` });
    if (r.status !== 429) break;
    await new Promise((s) => setTimeout(s, 1200));
  }
  if (!r || !r.ok) throw new Error("IGDB " + r?.status);
  const list: any[] = await r.json(); if (!list.length) return null;
  const yr = Number((String(sub || "").match(/(19|20)\d\d/) || [])[0]);
  const norm = (t: string) => String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  if (strict) { const g = list.find((g) => norm(g.name) === norm(title));
    return g?.cover?.image_id ? { url: `https://images.igdb.com/igdb/image/upload/t_cover_big/${g.cover.image_id}.jpg`, src: "Kapak: IGDB (dijital sürüm)" } : null; }
  const best = list.find((g) => norm(g.name) === norm(title) && (!yr || new Date((g.first_release_date || 0) * 1000).getUTCFullYear() === yr))
    || list.find((g) => norm(g.name) === norm(title)) || list[0];
  return best?.cover?.image_id ? { url: `https://images.igdb.com/igdb/image/upload/t_cover_big/${best.cover.image_id}.jpg`, src: "Kapak: IGDB" } : null;
}

async function j(u: string) {
  const r = await fetch(u, { headers: { "User-Agent": UA, "Api-User-Agent": UA } });
  if (!r.ok) throw new Error("HTTP " + r.status);
  return await r.json();
}

async function wikiFree(q: string, langs: string[] = ["tr", "en"]) {
  for (const lang of langs) {
    const r = await j(`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=1&prop=pageimages&piprop=thumbnail|name&pithumbsize=480&pilicense=free`);
    const p: any = Object.values(r.query?.pages || {})[0];
    if (!p?.thumbnail?.source || !p.pageimage) continue;
    if (/signature|_imza|imzas|location|_map|harita|logo|\.svg/i.test(p.pageimage)) continue;
    const m = await j(`https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${encodeURIComponent("File:" + p.pageimage)}&prop=imageinfo&iiprop=extmetadata`);
    const md: any = (Object.values(m.query?.pages || {})[0] as any)?.imageinfo?.[0]?.extmetadata;
    if (!md) continue;
    const lic = String(md.LicenseShortName?.value || "").trim();
    if (!/public domain|kamu malı|^cc|pd/i.test(lic)) continue;
    const by = String(md.Artist?.value || "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().slice(0, 60);
    return { file: p.pageimage as string, url: p.thumbnail.source as string, src: `Fotoğraf: ${by || "bilinmiyor"} · ${lic} · Wikimedia Commons`.slice(0, 200) };
  }
  return null;
}

// Şirketin resmî logosu: Vikipedi sayfası → Wikidata "logo" (P154) → Commons dosyası (yalnızca serbest lisans)
async function wdLogo(q: string) {
  const enc = encodeURIComponent;
  let r = await j(`https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageprops&ppprop=wikibase_item&titles=${enc(q)}`);
  let qid: string | undefined = (Object.values(r.query?.pages || {})[0] as any)?.pageprops?.wikibase_item;
  // Tam sayfa yoksa Türkçe Vikipedi'de aynı adla dene; arama yapılmaz (yanlış şirketin logosu gelmesin)
  if (!qid) {
    r = await j(`https://tr.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageprops&ppprop=wikibase_item&titles=${enc(q)}`);
    qid = (Object.values(r.query?.pages || {})[0] as any)?.pageprops?.wikibase_item;
  }
  if (!qid) return null;
  const e = await j(`https://www.wikidata.org/wiki/Special:EntityData/${qid}.json`);
  const cl: any[] = e.entities?.[qid]?.claims?.P154 || [];
  const c = cl.find((x) => x.rank === "preferred") || cl.find((x) => !x.qualifiers?.P582) || cl[0];
  const file = c?.mainsnak?.datavalue?.value; if (!file) return null;
  const m = await j(`https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${enc("File:" + file)}&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=320`);
  const ii: any = (Object.values(m.query?.pages || {})[0] as any)?.imageinfo?.[0]; const md = ii?.extmetadata;
  if (!ii?.thumburl || !md) return null;
  const lic = String(md.LicenseShortName?.value || "").trim();
  if (!/public domain|kamu malı|^cc|pd/i.test(lic)) return null;
  return { file: String(file), url: String(ii.thumburl), src: `Logo: Wikimedia Commons · ${lic}`.slice(0, 200) };
}

// Ürün fotoğrafı: Open Food Facts (gönüllülerin çektiği, CC BY-SA lisanslı paket fotoğrafları).
// Ürün adı aranır; adı aranan kelimelerin hepsini içeren ve markası tutan ilk ürünün ön yüz fotoğrafı alınır.
async function offProduct(title: string, brand: string | null) {
  const n = (t: string) => String(t || "").toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i").replace(/[^a-z0-9]+/g, " ").trim();
  const words = n(title).split(" ").filter((w) => w.length > 1);
  const br = n(String(brand || "")).split(" ")[0];
  const s = await j(`https://search.openfoodfacts.org/search?q=${encodeURIComponent(title + (brand ? " " + brand : ""))}&page_size=10&fields=code,product_name,brands`);
  const hit = (s.hits || []).find((h: any) => { const pn = n(h.product_name); return words.every((w) => pn.includes(w)) && (!br || n([].concat(h.brands || []).join(" ")).includes(br) || pn.includes(br)); });
  if (!hit?.code) return null;
  const p = await j(`https://world.openfoodfacts.org/api/v2/product/${hit.code}?fields=image_front_url`);
  const u = p.product?.image_front_url;
  return u ? { url: String(u), src: "Fotoğraf: Open Food Facts katkıcıları · CC BY-SA 3.0" } : null;
}

// Yayınevi önceliği: ilk 7'si birinci grup, gerisi yedek; aynı grupta en yeni baskı seçilir
const PUBS = ["is bankasi", "turkiye is", "can yayin", "can sanat", "yapi kredi", "ithaki", "everest", "ayrinti", "iletisim",
  "metis", "sel yayin", "kirmizi kedi", "dogan kitap", "alfa", "koridor", "pegasus", "domingo", "altin kitap", "epsilon", "remzi", "timas", "yordam", "kopernik", "jaguar", "siren", "dedalus", "monokl", "turkuvaz", "beyaz baykus", "kolektif"];
const TOP = 9; // ilk 9 anahtar = ilk 7 yayınevi (İş Bankası ve Can iki yazımla)
const trn = (t: string) => String(t || "").toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const tier = (pub: string) => { const pb = trn(pub); const i = PUBS.findIndex((x) => pb.includes(x)); return i < 0 ? 9 : i < TOP ? 1 : 2; };
const yearOf = (d: any) => Number((String(d || "").match(/(19|20)\d\d/) || [])[0]) || 0;
async function trBook(title: string, sub: string | null) {
  const au = String(sub || "").split("·")[0].replace(/\(.*?\)/g, "").trim(), hasAu = au && !/^\d/.test(au);
  const last = hasAu ? trn(au).split(" ").pop()! : "";
  const best = (l: any[]) => l.filter((x) => x.t < 9 && x.y >= 1995).sort((a, b) => a.t - b.t || b.y - a.y)[0];
  const gk = await key("google_books", "GOOGLE_BOOKS_KEY");
  let quota = false, gFallback: any = null;
  if (gk) {
    try {
      const g = await j(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(`intitle:${title}` + (hasAu ? ` inauthor:${last}` : ""))}&langRestrict=tr&maxResults=40&printType=books&key=${gk}`);
      const l = (g.items || []).map((i: any) => i.volumeInfo).filter((vi: any) => vi?.imageLinks?.thumbnail && vi.language === "tr" && trn(vi.title).startsWith(trn(title))
        && (!hasAu || (vi.authors || []).some((a: string) => trn(a).includes(last))))
        .map((vi: any) => ({ t: tier(vi.publisher), y: yearOf(vi.publishedDate), url: String(vi.imageLinks.thumbnail).replace(/^http:/, "https:").replace("&edge=curl", ""), pub: vi.publisher }));
      const v = best(l);
      if (v && v.t === 1) return { url: v.url, src: `Kapak: Google Books · ${v.pub} · ${v.y}` };
      // birinci grupta yoksa Open Library'de birinci grup aranır; o da yoksa bu yedek kullanılır
      gFallback = v;
    } catch (e) { if (/429/.test((e as Error).message)) quota = true; else throw e; }
  }
  // Open Library: eserin Türkçe baskıları (anahtarsız)
  let o: any = null;
  try {
    const r = await j(`https://openlibrary.org/search.json?title=${encodeURIComponent(title)}${hasAu ? "&author=" + encodeURIComponent(au) : ""}&limit=3&fields=key`);
    for (const d of (r.docs || []).slice(0, 2)) {
      const e = await j(`https://openlibrary.org${d.key}/editions.json?limit=300`);
      const l = (e.entries || []).filter((x: any) => x.covers?.[0] > 0 && (x.languages || []).some((g: any) => g.key === "/languages/tur"))
        .map((x: any) => ({ t: tier((x.publishers || []).join(" ")), y: yearOf(x.publish_date), url: `https://covers.openlibrary.org/b/id/${x.covers[0]}-L.jpg`, pub: (x.publishers || [])[0] }));
      const v = best(l); if (v && (!o || v.t < o.t || (v.t === o.t && v.y > o.y))) o = v;
    }
  } catch (_) { /* yoksa geç */ }
  const g2 = gFallback;
  const pickO = o && (!g2 || o.t < g2.t || (o.t === g2.t && o.y > g2.y));
  const v = pickO ? o : g2;
  // Google kotası dolduysa ve birinci grupta baskı bulunmadıysa sonra yeniden denensin (Google'da daha iyisi olabilir)
  if (quota && (!v || v.t !== 1)) throw new Error("HTTP 429");
  if (v) return { url: v.url, src: `Kapak: ${pickO ? "Open Library" : "Google Books"} · ${v.pub} · ${v.y}` };
  return null;
}
async function find(kind: string, title: string, sub: string | null, trOnly = false) {
  if (kind === "book" && trOnly) return await trBook(title, sub);
  if (kind === "book") {
    // Yazar adı alt bilgide ("Orhan Pamuk · 2002"); varsa yazarla birlikte ara, yanlış kitabın kapağı gelmesin
    const au = String(sub || "").split("·")[0].replace(/\(.*?\)/g, "").trim();
    const hasAu = au && !/^\d/.test(au);
    const norm = (t: string) => String(t || "").toLocaleLowerCase("tr").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    // Önce Google Books (anahtar varsa), olmazsa Open Library
    const gq = `intitle:${title}` + (hasAu ? `+inauthor:${au}` : "");
    const gk = await key("google_books", "GOOGLE_BOOKS_KEY");
    for (const lr of gk ? ["&langRestrict=tr", ""] : []) {
      try {
        const g = await j(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(gq)}${lr}&maxResults=10&printType=books&key=${gk}`);
        const v = (g.items || []).map((i: any) => i.volumeInfo).find((vi: any) => vi?.imageLinks?.thumbnail && norm(vi.title).startsWith(norm(title)) && (!hasAu || (vi.authors || []).some((a: string) => norm(a).includes(norm(au).split(" ").pop()!))));
        if (v) return { url: String(v.imageLinks.thumbnail).replace(/^http:/, "https:").replace("&edge=curl", ""), src: "Kapak: Google Books" };
      } catch (_) { /* sıradakine geç */ }
    }
    let x: any = null;
    // Open Library: önce Türkçe baskının kapağı, sonra herhangi bir baskı
    if (hasAu) { const r = await j(`https://openlibrary.org/search.json?title=${encodeURIComponent(title)}&author=${encodeURIComponent(au)}&language=tur&limit=5&fields=cover_i,title,editions,editions.cover_i,editions.language`);
      for (const d of r.docs || []) { const e = (d.editions?.docs || []).find((e: any) => e.cover_i && (e.language || []).includes("tur")); if (e) { x = { cover_i: e.cover_i }; break; } } }
    if (!x && hasAu) { const r = await j(`https://openlibrary.org/search.json?title=${encodeURIComponent(title)}&author=${encodeURIComponent(au)}&limit=5&fields=cover_i,title`); x = (r.docs || []).find((d: any) => d.cover_i); }
    if (!x) { const r = await j(`https://openlibrary.org/search.json?title=${encodeURIComponent(title)}&limit=10&fields=cover_i,title`); x = (r.docs || []).find((d: any) => d.cover_i && norm(d.title) === norm(title)); }
    return x ? { url: `https://covers.openlibrary.org/b/id/${x.cover_i}-L.jpg`, src: "Kapak: Open Library" } : null;
  }
  if (kind === "song") {
    // Şarkının albüm kapağı (Deezer, anahtarsız); bulunamazsa sanatçı fotoğrafına düşer
    const who = String(sub || "").split("·")[0].replace(/\(.*?\)/g, "").trim();
    const n = (t: string) => String(t || "").toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i").replace(/[^a-z0-9]+/g, " ").trim();
    if (who && !/^(anonim|halk|geleneksel)/i.test(who)) {
      const d = await j(`https://api.deezer.com/search?q=${encodeURIComponent(`artist:"${who}" track:"${title}"`)}&limit=10`);
      const hit = (d.data || []).find((x: any) => n(x.title).startsWith(n(title)) && n(x.artist?.name).includes(n(who).split(" ")[0])) || null;
      if (hit?.album?.cover_xl) return { url: hit.album.cover_xl as string, src: `Albüm kapağı: ${hit.album.title} · Deezer`.slice(0, 200) };
      const r = await wikiFree(who);
      return r ? { ...r, src: (r.src + " · " + who).slice(0, 200) } : null;
    }
    return null;
  }
  if (kind === "movie" || kind === "tv") {
    // TMDB afişi: v3 anahtarı (32 karakter) ya da v4 erişim jetonu desteklenir; yıl tutmazsa yılsız tekrar dener
    const tk = await key("tmdb", "TMDB_KEY"); if (!tk) throw new Error("TMDB anahtarı yok");
    const v4 = tk.length > 40, yr = (String(sub || "").match(/(18|19|20)\d\d/) || [])[0];
    const base = `https://api.themoviedb.org/3/search/${kind}?language=tr-TR&query=${encodeURIComponent(title)}${v4 ? "" : "&api_key=" + encodeURIComponent(tk)}`;
    const get = async (u: string) => { const r = await fetch(u, { headers: v4 ? { Authorization: "Bearer " + tk } : {} }); if (!r.ok) throw new Error("TMDB " + r.status); return await r.json(); };
    let r = await get(base + (yr ? (kind === "movie" ? "&year=" : "&first_air_date_year=") + yr : ""));
    if (yr && !(r.results || []).some((x: any) => x.poster_path)) r = await get(base);
    const x = (r.results || []).find((x: any) => x.poster_path);
    return x ? { url: "https://image.tmdb.org/t/p/w342" + x.poster_path, src: "Görsel: TMDB" } : null;
  }
  if (kind === "game") return await igdb(title, sub);
  // Masa oyunu: önce serbest lisanslı fotoğraf, yoksa oyunun dijital sürümünün kapağı (yalnızca tam ad eşleşirse)
  if (kind === "board") return (await wikiFree(title + " oyun", ["tr"])) || (await wikiFree(title + " game", ["en"])) || (await igdb(title, sub, true).catch(() => null));
  if (kind === "igdb") return await igdb(title, sub, true);
  if (kind === "brand") return await wdLogo(title);
  if (kind === "product") return await offProduct(title, sub);
  if (kind === "person") return await wikiFree(title);
  if (kind === "food") {
    const r = await wikiFree(title);
    if (r) return r;
    // Wikimedia'da yoksa Pexels (ücretsiz lisans, fotoğrafçı adı belirtilir)
    const pk = await key("pexels", "PEXELS_KEY");
    if (!pk) return null;
    const pr = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(title + " turkish food")}&per_page=5`, { headers: { Authorization: pk } });
    if (!pr.ok) throw new Error("Pexels " + pr.status);
    const ph = ((await pr.json()).photos || [])[0];
    return ph ? { url: ph.src.medium as string, src: `Fotoğraf: ${String(ph.photographer).slice(0, 60)} · Pexels`.slice(0, 200) } : null;
  }
  if (kind === "by") {
    const who = String(sub || "").split("·")[0].replace(/\(.*?\)/g, "").trim();
    if (!who || /^(anonim|halk|geleneksel)/i.test(who)) return null;
    const r = await wikiFree(who);
    return r ? { ...r, src: (r.src + " · " + who).slice(0, 200) } : null;
  }
  return null;
}

Deno.serve(async (req) => {
  for (const k in keyCache) delete keyCache[k]; // panelden değişen anahtar hemen geçerli olsun
  sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: sec } = await sb.from("app_secrets").select("value").eq("name", "fill_images").maybeSingle();
  if (!sec || req.headers.get("x-run-key") !== sec.value) return new Response("yetkisiz", { status: 401 });
  const limit = Math.min(80, Math.max(1, Number(new URL(req.url).searchParams.get("limit")) || 40));
  // Elle verilen arama ifadeleriyle yeniden deneme: { items: [{ t: "works"|"candidates", id, q }] }
  let body: any = {}; try { body = await req.json(); } catch (_) { /* boş gövde */ }
  if (Array.isArray(body.items) && body.items.length) {
    const res: string[] = [];
    for (const it of body.items.slice(0, 40)) {
      if (!["works", "candidates"].includes(it.t)) continue;
      try {
        const r: any = it.kind ? await find(String(it.kind), String(it.q), it.sub ?? null, !!it.tr) : await wikiFree(String(it.q), it.lang ? [String(it.lang)] : undefined);
        if (r) { await sb.from(it.t).update({ image_url: r.url, image_source: r.src }).eq("id", it.id); res.push("+ " + it.q + " → " + (r.file || r.url)); }
        else res.push("- " + it.q);
      } catch (e) { res.push("! " + it.q + " " + (e as Error).message); }
    }
    return new Response(JSON.stringify({ manual: res }), { headers: { "Content-Type": "application/json" } });
  }

  // Daha önce denenip bulunamayanları tekrar denememek için image_source = 'yok' işareti kullanılır
  // TMDB anahtarı yoksa film/diziler sıraya hiç alınmaz (yoksa her çağrıda kitap, kişi gibi diğerlerinin önünü tıkarlar)
  const hasT = !!(await key("tmdb", "TMDB_KEY")), cats = Object.keys(KIND).filter((c) => hasT || !["movie", "tv"].includes(KIND[c]));
  const { data: w } = await sb.from("works").select("id,title,subtitle,category").is("image_url", null).is("image_source", null).in("category", cats).limit(limit);
  const items: any[] = (w || []).map((x: any) => ({ t: "works", id: x.id, title: x.title, sub: x.subtitle, kind: KIND[x.category] }));
  if (items.length < limit) {
    const { data: c } = await sb.from("candidates").select("id,title,subtitle,topics!inner(kind)").is("image_url", null).is("image_source", null).in("topics.kind", hasT ? ["book", "food", "person", "game", "board", "brand", "movie", "tv", "song"] : ["book", "food", "person", "game", "board", "brand", "song"]).limit(limit - items.length);
    for (const x of c || []) items.push({ t: "candidates", id: x.id, title: x.title, sub: x.subtitle, kind: (x as any).topics.kind });
  }
  let found = 0; const out: string[] = [];
  for (const it of items) {
    try {
      const r = await find(it.kind, it.title, it.sub);
      if (r) { await sb.from(it.t).update({ image_url: r.url, image_source: r.src }).eq("id", it.id); found++; out.push("+ " + it.title + " → " + ((r as any).file || r.url)); }
      else { await sb.from(it.t).update({ image_source: "yok" }).eq("id", it.id); out.push("- " + it.title); }
    } catch (e) { out.push("! " + it.title + " " + (e as Error).message); }
    await new Promise((r) => setTimeout(r, 120));
  }
  return new Response(JSON.stringify({ tried: items.length, found, out }), { headers: { "Content-Type": "application/json" } });
});
