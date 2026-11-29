// Yabancı filmlerin uluslararası (İngilizce) adını TMDB'den bulur ve works.orig_title'a yazar.
// Türkçe adla aynıysa boş metin yazılır (gösterilmez, bir daha da denenmez).
// Çağrı: POST /functions/v1/film-titles?limit=60  başlık: x-run-key
import { createClient } from "npm:@supabase/supabase-js@2";

const norm = (t: string) => String(t || "").toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

Deno.serve(async (req) => {
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: sec } = await sb.from("app_secrets").select("value").eq("name", "fill_images").maybeSingle();
  if (!sec || req.headers.get("x-run-key") !== sec.value) return new Response("yetkisiz", { status: 401 });
  const { data: k } = await sb.from("app_secrets").select("value").eq("name", "key_tmdb").maybeSingle();
  const tk = k?.value || Deno.env.get("TMDB_KEY"); if (!tk) return new Response("TMDB anahtarı yok", { status: 500 });
  const v4 = tk.length > 40;
  const get = async (u: string) => { const r = await fetch(u + (v4 ? "" : "&api_key=" + encodeURIComponent(tk)), { headers: v4 ? { Authorization: "Bearer " + tk } : {} }); if (!r.ok) throw new Error("TMDB " + r.status); return await r.json(); };
  const limit = Math.min(100, Number(new URL(req.url).searchParams.get("limit")) || 60);
  const { data: ws } = await sb.from("works").select("id,title,subtitle").eq("category", "yfilm").is("orig_title", null).limit(limit);
  const out: string[] = [];
  for (const w of ws || []) {
    try {
      const yr = Number((String(w.subtitle || "").match(/(19|20)\d\d/) || [])[0]) || 0;
      // Türkçe adla ara (TMDB çevirileri), Türkçe adı ve yılı tutanı seç; sonra İngilizce adını al
      const base = `https://api.themoviedb.org/3/search/movie?language=tr-TR&query=${encodeURIComponent(w.title)}`;
      let r = await get(base + (yr ? "&year=" + yr : ""));
      if (yr && !(r.results || []).length) r = await get(base);
      const res: any[] = r.results || [];
      const y = (x: any) => Number(String(x.release_date || "").slice(0, 4));
      const same = (x: any) => norm(x.title) === norm(w.title) || norm(x.original_title) === norm(w.title);
      const hit = res.find((x) => same(x) && (!yr || Math.abs(y(x) - yr) <= 1)) || res.find((x) => yr && y(x) === yr) || res.find((x) => yr && Math.abs(y(x) - yr) <= 1) || (!yr ? res[0] : null);
      const det = hit ? await get(`https://api.themoviedb.org/3/movie/${hit.id}?language=en-US`) : null;
      let en = det ? String(det.title || "") : "";
      if (en && norm(en) === norm(w.title)) en = "";
      await sb.from("works").update({ orig_title: en }).eq("id", w.id);
      out.push((hit ? "+ " : "- ") + w.title + (en ? " → " + en : ""));
    } catch (e) { out.push("! " + w.title + " " + (e as Error).message); }
  }
  return new Response(JSON.stringify({ n: (ws || []).length, out }), { headers: { "Content-Type": "application/json" } });
});
