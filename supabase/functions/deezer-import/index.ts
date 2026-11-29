// Deezer'dan sanatçı ve en sevilen şarkılarını içe aktarır (anahtar gerekmez).
// Gövde: { artists: [{ name, song_cat: "sarki"|"ysarki", artist_cat: "sanatci"|"ysanatci", sub?, desc?, limit?, tr? }] }
// tr: true ise sanatçının şarkılarında Türkçe harf aranır; bulunmazsa yanlış (yabancı) sanatçı sanılıp atlanır.
import { createClient } from "npm:@supabase/supabase-js@2";

const COLORS = ["#e0533f", "#4a63e7", "#e9a23b", "#2a9d8f", "#9b59b6", "#d35d8a"];
const low = (t: string) => String(t || "").toLocaleLowerCase("tr").replace(/\s+/g, " ").trim();
const norm = (t: string) => low(t).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i").replace(/[^a-z0-9]+/g, " ").trim();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const SKIP = /\b(remix|live|canlı|version|versiyon|edit|instrumental|karaoke|akustik|acoustic|demo|mix|cover|rmx|enstrümantal)\b/i;
const clean = (t: string) => String(t || "").replace(/\s*[\(\[][^)\]]*(remaster|feat|ft\.|with |from |soundtrack|original|radio|bonus|version|deluxe|mono|stereo)[^)\]]*[\)\]]/gi, "").replace(/\s+-\s+(remaster|\d{4} remaster|single version|radio edit).*$/i, "").trim();

async function dz(path: string) {
  for (let i = 0; i < 3; i++) {
    const r = await fetch("https://api.deezer.com" + path);
    if (r.ok) { const j = await r.json(); if (j?.error?.code === 4) { await sleep(1500); continue; } return j; }
    await sleep(800);
  }
  throw new Error("Deezer " + path);
}

Deno.serve(async (req) => {
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: sec } = await sb.from("app_secrets").select("value").eq("name", "fill_images").maybeSingle();
  if (!sec || req.headers.get("x-run-key") !== sec.value) return new Response("yetkisiz", { status: 401 });
  const b: any = await req.json().catch(() => ({}));
  const t0 = Date.now();
  const log: string[] = [];

  // Var olan başlıklar (kategori → başlık → alt bilgi)
  const ex: Record<string, Map<string, string>> = {};
  const load = async (cat: string) => {
    if (ex[cat]) return ex[cat];
    const m = new Map<string, string>();
    for (let f = 0; ; f += 1000) {
      const { data } = await sb.from("works").select("title,subtitle").eq("category", cat).range(f, f + 999);
      for (const w of data || []) m.set(low(w.title), norm(String(w.subtitle || "").split("·")[0]));
      if (!data || data.length < 1000) break;
    }
    return (ex[cat] = m);
  };
  const rows: Record<string, any[]> = {};
  const imgFix: { cat: string; title: string; url: string; src: string }[] = [];
  const done: string[] = [];

  for (const a of b.artists || []) {
    if (Date.now() - t0 > 110000) { log.push("süre doldu, kalan sonraki çağrıda"); break; }
    try {
      const s = await dz(`/search/artist?q=${encodeURIComponent(a.name)}&limit=10`);
      const cands = (s.data || []).filter((x: any) => norm(x.name) === norm(a.name)).sort((x: any, y: any) => (y.nb_fan || 0) - (x.nb_fan || 0));
      const art = cands[0];
      if (!art) { log.push("bulunamadı: " + a.name); done.push(a.name); continue; }
      const top = await dz(`/artist/${art.id}/top?limit=${Math.min(100, (a.limit || 12) * 3)}`);
      const tracks: any[] = (top.data || []).filter((t: any) => !SKIP.test(t.title) && (t.artist?.id === art.id || (t.contributors || []).some((c: any) => c.id === art.id)));
      if (a.tr) {
        const trHits = tracks.slice(0, 15).filter((t: any) => /[çğıöşüÇĞİÖŞÜ]/.test(t.title + " " + (t.album?.title || ""))).length;
        if (trHits < 2) { log.push("türkçe değil, atlandı: " + a.name + " (" + art.name + ")"); done.push(a.name); continue; }
      }
      // Sanatçı kaydı
      if (a.artist_cat) {
        const m = await load(a.artist_cat);
        const pic = art.picture_xl || art.picture_big;
        if (!m.has(low(a.name))) {
          (rows[a.artist_cat] ||= []).push({ title: a.name, subtitle: a.sub || "", description: a.desc || "", image_url: pic || null, image_source: pic ? "Fotoğraf: Deezer" : null });
          m.set(low(a.name), "");
        } else if (pic) imgFix.push({ cat: a.artist_cat, title: a.name, url: pic, src: "Fotoğraf: Deezer" });
      }
      // Şarkılar
      const m = await load(a.song_cat);
      const seenHere = new Set<string>();
      let n = 0;
      for (const t of tracks) {
        if (n >= (a.limit || 12)) break;
        let title = clean(t.title_short || t.title);
        if (!title || title.length > 100) continue;
        const k = norm(title);
        if (!k || seenHere.has(k)) continue;
        seenHere.add(k);
        const prev = m.get(low(title));
        if (prev !== undefined) {
          if (prev === norm(a.name) || prev === "") continue;   // aynı sanatçının şarkısı zaten var
          title = `${title} (${a.name})`;                         // başka sanatçıda aynı ad var
          if (m.has(low(title))) continue;
        }
        const alb = t.album?.title ? clean(t.album.title) : "";
        rows[a.song_cat] ||= [];
        rows[a.song_cat].push({ title: title.slice(0, 120), subtitle: a.name.slice(0, 120), description: alb ? `Albüm: ${alb}`.slice(0, 200) : "", image_url: t.album?.cover_xl || t.album?.cover_big || null, image_source: t.album?.cover_xl ? `Albüm kapağı: ${alb} · Deezer`.slice(0, 200) : null });
        m.set(low(title), norm(a.name));
        n++;
      }
      log.push(`${a.name}: ${n} şarkı`);
      done.push(a.name);
      await sleep(150);
    } catch (e) { log.push("hata: " + a.name + " " + (e as Error).message); }
  }

  const added: Record<string, number> = {};
  for (const [cat, list] of Object.entries(rows)) {
    if (!list.length) continue;
    for (let i = 0; i < list.length; i += 500) {
      const { error } = await sb.from("works").insert(list.slice(i, i + 500).map((x) => ({ ...x, category: cat, live: false })));
      // Toplu ekleme bir çakışmada tümden düşer; o zaman satır satır eklenir, yalnızca çakışan atlanır
      if (error) { for (const x of list.slice(i, i + 500)) { const { error: e2 } = await sb.from("works").insert({ ...x, category: cat, live: false }); if (e2) log.push("eser atlandı: " + x.title); } }
    }
    const { data: tp } = await sb.from("topics").select("id").eq("slug", cat).maybeSingle();
    if (tp) {
      const have = new Set<string>();
      let s = 0;
      for (let f = 0; ; f += 1000) {
        const { data } = await sb.from("candidates").select("title,sort").eq("topic_id", tp.id).range(f, f + 999);
        for (const c of data || []) { have.add(low(c.title)); s = Math.max(s, c.sort || 0); }
        if (!data || data.length < 1000) break;
      }
      const cand = list.filter((x) => !have.has(low(x.title)) && (have.add(low(x.title)), true))
        .map((x) => ({ topic_id: tp.id, title: x.title, subtitle: x.subtitle, description: String(x.description || "").slice(0, 280), image_url: x.image_url, image_source: x.image_source, color: COLORS[++s % 6], sort: s }));
      for (let i = 0; i < cand.length; i += 200) {
        const { error } = await sb.from("candidates").insert(cand.slice(i, i + 200));
        if (error) { for (const c of cand.slice(i, i + 200)) { const { error: e2 } = await sb.from("candidates").insert(c); if (e2) log.push("aday atlandı: " + c.title); } }
      }
    }
    added[cat] = list.length;
  }
  // Görseli olmayan mevcut sanatçılara fotoğraf
  for (const f of imgFix) {
    await sb.from("works").update({ image_url: f.url, image_source: f.src }).eq("category", f.cat).eq("title", f.title).is("image_url", null);
  }
  return new Response(JSON.stringify({ done: done.length, added, log }), { headers: { "Content-Type": "application/json" } });
});
