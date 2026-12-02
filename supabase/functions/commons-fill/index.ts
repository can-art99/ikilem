// Görseli olmayan eserlere Wikimedia Commons'ta arama yaparak serbest lisanslı fotoğraf bulur.
// Commons'taki bütün dosyalar serbest lisanslıdır; lisans adı ve yazar kaynak olarak yazılır.
// Çağrı: POST /functions/v1/commons-fill?limit=25  başlık: x-run-key   gövde (isteğe bağlı): {"dry":true} → yazmadan listeler
import { createClient } from "npm:@supabase/supabase-js@2";

const UA = "IkilemBot/1.0 (https://can-art99.github.io/ikilem/)";
// Kategoriye göre arama ipucu; "by" = alt bilgideki kişinin (şair, sanatçı) fotoğrafı aranır
const HINT: Record<string, string> = {
  sair: "", yazar: "", sanatci: "", ysanatci: "", siir: "by", sarki: "by",
  yemek: "food", tatli: "dessert", mesrubat: "drink", masa: "board game", brans: "sport",
};
const j = async (u: string) => { const r = await fetch(u, { headers: { "User-Agent": UA, "Api-User-Agent": UA } }); if (!r.ok) throw new Error("HTTP " + r.status); return await r.json(); };
const BAD = /signature|imza|logo|map|harita|flag|coat_of_arms|\.svg|\.pdf|\.webm|\.ogv|\.ogg|\.tif|grave|mezar|stamp|pul|statue|heykel|bust|büst/i;

const nrm = (t: string) => String(t || "").toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/[^a-z0-9]+/g, " ").trim();
// Dosya adı aranan adın bütün kelimelerini içermeli; kişinin evi, müzesi, adını taşıyan bina vb. elenir
const PLACE = /\b(ev|evi|house|muze|muzesi|museum|park|parki|kultur|merkez|center|street|cadde|caddesi|sokak|okul|school|cami|mosque|bina|building|kart|karti|plaque|tabela|lise|universite|mahalle|kutuphane|library|hastane|stadyum|stadium)\b/;
async function commons(q: string, must?: string) {
  const r = await j(`https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=8&gsrsearch=${encodeURIComponent(q)}&prop=imageinfo&iiprop=url|extmetadata|size&iiurlwidth=480`);
  const pages: any[] = Object.values(r.query?.pages || {}).sort((a: any, b: any) => (a.index || 0) - (b.index || 0));
  for (const p of pages) {
    const ii = p.imageinfo?.[0]; if (!ii?.thumburl || BAD.test(p.title) || /\.djvu$/i.test(p.title)) continue;
    const ft = nrm(String(p.title).replace(/^File:/, "").replace(/\.[a-z]+$/i, ""));
    if (must && !nrm(must).split(" ").every((w) => ft.includes(w))) continue;
    if (PLACE.test(ft)) continue;
    if (ii.width < 200 || ii.height < 200) continue;
    const md = ii.extmetadata || {}, lic = String(md.LicenseShortName?.value || "").trim();
    if (!lic || /fair use|non-free/i.test(lic)) continue;
    const by = String(md.Artist?.value || "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().slice(0, 60);
    return { url: ii.thumburl as string, file: p.title as string, src: `Fotoğraf: ${by || "bilinmiyor"} · ${lic} · Wikimedia Commons`.slice(0, 200) };
  }
  return null;
}

Deno.serve(async (req) => {
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: sec } = await sb.from("app_secrets").select("value").eq("name", "fill_images").maybeSingle();
  if (!sec || req.headers.get("x-run-key") !== sec.value) return new Response("yetkisiz", { status: 401 });
  let body: any = {}; try { body = await req.json(); } catch (_) { /* boş */ }
  const limit = Math.min(200, Number(new URL(req.url).searchParams.get("limit")) || 25);
  const cats = Object.keys(HINT);
  // Daha önce Commons'ta denenenler 'commons-yok' ile işaretlenir, tekrar denenmez
  let qy = sb.from("works").select("id,title,subtitle,category").is("image_url", null).in("category", cats);
  // only: yalnızca elle onaylanan başlıklar işlenir (deneme sonucunu gözden geçirdikten sonra)
  qy = Array.isArray(body.only) ? qy.in("title", body.only) : qy.or("image_source.is.null,image_source.neq.commons-yok");
  const { data: ws } = await qy.limit(limit);
  const out: string[] = [];
  for (const w of ws || []) {
    try {
      const h = HINT[w.category];
      const who = String(w.subtitle || "").split("·")[0].replace(/\(.*?\)/g, "").trim();
      const q = h === "by" ? (who && !/^(anonim|halk|geleneksel|\d)/i.test(who) ? who : "") : (w.title + (h ? " " + h : ""));
      // Kişilerde dosya adında tam ad zorunlu; yiyecek ve diğerlerinde elle verilen İngilizce ad (EN) kullanılır
      const en = (body.en || {})[w.title];
      const r = en ? await commons(en, en.split(" ")[0]) : !q ? null : h === "" || h === "by" ? await commons(q, q) : null;
      if (r && !body.dry) await sb.from("works").update({ image_url: r.url, image_source: r.src }).eq("id", w.id);
      if (!r && !body.dry && !body.only) await sb.from("works").update({ image_source: "commons-yok" }).eq("id", w.id);
      out.push((r ? "+ " : "- ") + w.category + " | " + w.title + (r ? " → " + r.file : ""));
    } catch (e) { out.push("! " + w.title + " " + (e as Error).message); }
  }
  // Aynı başlıklı Türkiye adaylarına da kopyala
  if (!body.dry) await sb.rpc("_copy_work_images");
  return new Response(JSON.stringify({ n: (ws || []).length, out: out.filter((x) => !x.startsWith("- ")), miss: out.filter((x) => x.startsWith("- ")).length }), { headers: { "Content-Type": "application/json" } });
});
