// TMDB'den film ve dizi içe aktarır: en yüksek puanlılar, popülerler, seriler (koleksiyonlar) ve stüdyolar.
// Türkçe ad, yönetmen/kanal, yıl, afiş ve kısa açıklama ile works (havuz) ve Türkiye adaylarına ekler.
// Çağrı: POST /functions/v1/tmdb-import  başlık: x-run-key   gövde: { movie_pages, movie_popular, tv_pages, tv_popular, collections, companies, max }
import { createClient } from "npm:@supabase/supabase-js@2";

const COLORS = ["#e0533f", "#4a63e7", "#e9a23b", "#2a9d8f", "#9b59b6", "#d35d8a"];
const low = (t: string) => String(t || "").toLocaleLowerCase("tr").replace(/\s+/g, " ").trim();

// Açıklamayı 1-2 cümleye indir (en fazla ~180 karakter)
function shortDesc(t: string) {
  const s = String(t || "").replace(/\s+/g, " ").trim();
  if (!s) return "";
  const parts = s.split(/(?<=[.!?…])\s+/);
  let out = "";
  for (const p of parts) {
    if (!out) out = p;
    else if (out.length < 70 && (out + " " + p).length <= 180) out += " " + p;
    else break;
  }
  return out.length > 200 ? out.slice(0, 196).replace(/\s+\S*$/, "") + "…" : out;
}

Deno.serve(async (req) => {
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: sec } = await sb.from("app_secrets").select("value").eq("name", "fill_images").maybeSingle();
  if (!sec || req.headers.get("x-run-key") !== sec.value) return new Response("yetkisiz", { status: 401 });
  const { data: k } = await sb.from("app_secrets").select("value").eq("name", "key_tmdb").maybeSingle();
  const tk = k?.value || Deno.env.get("TMDB_KEY");
  if (!tk) return new Response("TMDB anahtarı yok", { status: 400 });
  const v4 = tk.length > 40;
  const b: any = await req.json().catch(() => ({}));
  const get = async (path: string, params: Record<string, any> = {}, lang = "tr-TR") => {
    const u = new URL("https://api.themoviedb.org/3" + path);
    u.searchParams.set("language", lang);
    for (const [kk, vv] of Object.entries(params)) u.searchParams.set(kk, String(vv));
    if (!v4) u.searchParams.set("api_key", tk);
    const r = await fetch(u, { headers: v4 ? { Authorization: "Bearer " + tk } : {} });
    if (!r.ok) throw new Error("TMDB " + r.status + " " + path);
    return await r.json();
  };
  const log: string[] = [];
  const movies = new Map<number, any>(), tvs = new Map<number, any>();
  const minMovie = b.min_movie_votes ?? 1500, minTv = b.min_tv_votes ?? 800;
  const addM = (m: any, min: number) => { if (m && !m.adult && m.release_date && (m.vote_count || 0) >= min && !movies.has(m.id)) movies.set(m.id, m); };
  const addT = (t: any, min: number) => { if (t && t.first_air_date && (t.vote_count || 0) >= min && !tvs.has(t.id)) tvs.set(t.id, t); };

  for (const p of b.movie_pages || []) (await get("/movie/top_rated", { page: p })).results.forEach((m: any) => addM(m, minMovie));
  for (const p of b.movie_popular || []) (await get("/movie/popular", { page: p })).results.forEach((m: any) => addM(m, minMovie));
  for (const p of b.tv_pages || []) (await get("/tv/top_rated", { page: p })).results.forEach((t: any) => addT(t, minTv));
  for (const p of b.tv_popular || []) (await get("/tv/popular", { page: p })).results.forEach((t: any) => addT(t, minTv));
  // Keşfet: { type: "movie"|"tv", params: {...}, pages, min_votes } → örn. Türkçe yapımlar (with_original_language: "tr")
  for (const dq of b.discover || []) {
    try {
      let n = 0;
      for (let p = 1; p <= (dq.pages || 3); p++) {
        const r = await get(`/discover/${dq.type === "tv" ? "tv" : "movie"}`, { ...(dq.params || {}), page: p });
        for (const x of r.results || []) { const before = movies.size + tvs.size; dq.type === "tv" ? addT(x, dq.min_votes ?? 50) : addM(x, dq.min_votes ?? 50); if (movies.size + tvs.size > before) n++; }
        if (p >= (r.total_pages || 1)) break;
      }
      log.push(`keşfet ${dq.type}: ${n}`);
    } catch (e) { log.push("keşfet hata: " + (e as Error).message); }
  }
  // Seriler: adıyla aranır, ilk sonuç alınır; tüm filmleri (çıkmış olanlar) eklenir
  for (const name of b.collections || []) {
    try {
      const s = (await get("/search/collection", { query: name })).results?.[0];
      if (!s) { log.push("seri yok: " + name); continue; }
      const c = await get(`/collection/${s.id}`);
      const today = new Date().toISOString().slice(0, 10);
      let n = 0;
      for (const m of c.parts || []) if (m.release_date && m.release_date <= today) { addM({ ...m, vote_count: Math.max(m.vote_count || 0, 0) }, b.min_collection_votes ?? 200); n++; }
      log.push(`seri: ${name} → ${c.name} (${n})`);
    } catch (e) { log.push("seri hata: " + name + " " + (e as Error).message); }
  }
  // Stüdyolar: { name, pages } → şirket adıyla aranır, popülerliğe göre filmleri
  for (const co of b.companies || []) {
    try {
      const s = (await get("/search/company", { query: co.name })).results?.find((x: any) => low(x.name) === low(co.name)) || null;
      if (!s) { log.push("stüdyo yok: " + co.name); continue; }
      let n = 0;
      for (let p = 1; p <= (co.pages || 2); p++) {
        const r = await get("/discover/movie", { with_companies: s.id, sort_by: "vote_count.desc", page: p });
        for (const m of r.results || []) { const before = movies.size; addM(m, co.min_votes ?? 1000); if (movies.size > before) n++; }
      }
      log.push(`stüdyo: ${co.name} (#${s.id}) → ${n}`);
    } catch (e) { log.push("stüdyo hata: " + co.name + " " + (e as Error).message); }
  }

  // Var olanlar: başlık ve afiş dosyasına göre (aynı film farklı adla iki kez girmesin)
  const ex: Record<string, Set<string>> = {};
  const posters = new Set<string>();
  for (const cat of ["film", "yfilm", "dizi", "ydizi"]) {
    ex[cat] = new Set();
    let from = 0;
    while (true) {
      const { data } = await sb.from("works").select("title,image_url").eq("category", cat).range(from, from + 999);
      for (const w of data || []) { ex[cat].add(low(w.title)); const m = String(w.image_url || "").match(/\/([A-Za-z0-9]+\.(?:jpg|png))$/); if (m) posters.add(m[1]); }
      if (!data || data.length < 1000) break; from += 1000;
    }
  }
  const seen = (cat: string, titles: string[], poster: string | null) =>
    titles.some((t) => t && ex[cat].has(low(t))) || (poster && posters.has(poster.replace(/^\//, "")));

  const max = Math.min(Number(b.max) || 120, 200);
  const rows: Record<string, any[]> = { film: [], yfilm: [], dizi: [], ydizi: [] };
  let used = 0;
  for (const m of movies.values()) {
    if (used >= max) break;
    const cat = m.original_language === "tr" ? "film" : "yfilm";
    const title = (m.title || m.original_title || "").trim();
    if (!title || seen(cat, [title, m.original_title], m.poster_path)) continue;
    used++;
    try {
      const d = await get(`/movie/${m.id}`, { append_to_response: "credits" });
      const dirs = (d.credits?.crew || []).filter((c: any) => c.job === "Director").map((c: any) => c.name).slice(0, 2);
      const yr = String(d.release_date || m.release_date).slice(0, 4);
      const sub = ((dirs.length ? dirs.join(" ve ") + " · " : "") + yr).slice(0, 120);
      const desc = shortDesc(d.overview) || (d.genres || []).map((g: any) => g.name).join(", ");
      rows[cat].push({ title: title.slice(0, 120), subtitle: sub, description: desc.slice(0, 280), image_url: d.poster_path ? "https://image.tmdb.org/t/p/w342" + d.poster_path : null, image_source: d.poster_path ? "Görsel: TMDB" : null });
      ex[cat].add(low(title)); if (d.poster_path) posters.add(d.poster_path.replace(/^\//, ""));
    } catch (e) { log.push("film hata: " + title + " " + (e as Error).message); }
  }
  for (const t of tvs.values()) {
    if (used >= max) break;
    const cat = t.original_language === "tr" ? "dizi" : "ydizi";
    const title = (t.name || t.original_name || "").trim();
    if (!title || seen(cat, [title, t.original_name], t.poster_path)) continue;
    used++;
    try {
      const d = await get(`/tv/${t.id}`);
      const yr = String(d.first_air_date || t.first_air_date).slice(0, 4);
      const net = d.networks?.[0]?.name;
      const sub = (cat === "dizi" ? yr : yr + (net ? " · " + net : "")).slice(0, 120);
      const desc = shortDesc(d.overview) || (d.genres || []).map((g: any) => g.name).join(", ");
      rows[cat].push({ title: title.slice(0, 120), subtitle: sub, description: desc.slice(0, 280), image_url: d.poster_path ? "https://image.tmdb.org/t/p/w342" + d.poster_path : null, image_source: d.poster_path ? "Görsel: TMDB" : null });
      ex[cat].add(low(title)); if (d.poster_path) posters.add(d.poster_path.replace(/^\//, ""));
    } catch (e) { log.push("dizi hata: " + title + " " + (e as Error).message); }
  }

  const added: Record<string, number> = {};
  for (const [cat, list] of Object.entries(rows)) {
    if (!list.length) continue;
    const { error: we } = await sb.from("works").insert(list.map((x) => ({ ...x, category: cat, live: false })));
    if (we) { log.push("works hata " + cat + ": " + we.message); continue; }
    const { data: tp } = await sb.from("topics").select("id").eq("slug", cat).maybeSingle();
    if (tp) {
      const { data: mx } = await sb.from("candidates").select("sort").eq("topic_id", tp.id).order("sort", { ascending: false }).limit(1);
      let s = (mx?.[0]?.sort || 0) + 1;
      const have = new Set<string>();
      for (let from = 0; ; from += 1000) {
        const { data } = await sb.from("candidates").select("title").eq("topic_id", tp.id).range(from, from + 999);
        for (const c of data || []) have.add(low(c.title));
        if (!data || data.length < 1000) break;
      }
      const cand = list.filter((x) => !have.has(low(x.title)) && (have.add(low(x.title)), true))
        .map((x) => ({ topic_id: tp.id, title: x.title, subtitle: x.subtitle, description: x.description.slice(0, 280), image_url: x.image_url, image_source: x.image_source, color: COLORS[s % 6], sort: s++ }));
      for (const c of cand) { const { error: ce } = await sb.from("candidates").insert(c); if (ce) log.push("aday atlandı: " + c.title); }
    }
    added[cat] = list.length;
  }
  return new Response(JSON.stringify({ found: { movies: movies.size, tv: tvs.size }, processed: used, added, more: used >= max, log }), { headers: { "Content-Type": "application/json" } });
});
