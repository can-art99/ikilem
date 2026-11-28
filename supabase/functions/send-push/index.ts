// Bildirim gönderici: push_due() ile gönderilecekleri bulur, kullanıcının tüm cihazlarına yollar.
// Çağrı: POST /functions/v1/send-push?daily=1  başlık: x-run-key (public.app_secrets 'push_run')
// Test: gövde {"test_user": "<uuid>"} ile o kullanıcıya deneme bildirimi gönderir.
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

Deno.serve(async (req) => {
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: secs } = await sb.from("app_secrets").select("name,value").in("name", ["push_run", "vapid_public", "vapid_private"]);
  const S: Record<string, string> = Object.fromEntries((secs || []).map((x: any) => [x.name, x.value]));
  if (!S.push_run || req.headers.get("x-run-key") !== S.push_run) return new Response("yetkisiz", { status: 401 });
  webpush.setVapidDetails("https://can-art99.github.io/ikilem/", S.vapid_public, S.vapid_private);

  let body: any = {}; try { body = await req.json(); } catch (_) { /* boş gövde */ }
  const daily = new URL(req.url).searchParams.get("daily") === "1";
  let rows: any[] = [];
  if (body.test_user) rows = [{ user_id: body.test_user, kind: "test", ref: 0, title: "İkilem bildirimleri açık", body: "Düello sonuçları ve günün düellosu buraya gelecek.", url: "./#profil" }];
  else { const { data, error } = await sb.rpc("push_due", { p_daily: daily }); if (error) return new Response(error.message, { status: 500 }); rows = (data || []).slice(0, 500); }

  const uids = [...new Set(rows.map((r) => r.user_id))];
  const { data: subs } = uids.length ? await sb.from("push_subs").select("id,user_id,endpoint,p256dh,auth").in("user_id", uids) : { data: [] };
  let sent = 0, dead = 0;
  for (const r of rows) {
    const mine = (subs || []).filter((s: any) => s.user_id === r.user_id);
    for (const s of mine) {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          JSON.stringify({ title: r.title, body: r.body, url: r.url, tag: r.kind + "-" + r.ref }), { TTL: 60 * 60 * 12 });
        sent++;
      } catch (e: any) {
        if (e?.statusCode === 404 || e?.statusCode === 410) { await sb.from("push_subs").delete().eq("id", s.id); dead++; }
      }
    }
    if (r.kind !== "test") await sb.from("push_log").upsert({ user_id: r.user_id, kind: r.kind, ref: r.ref }, { onConflict: "user_id,kind,ref", ignoreDuplicates: true });
  }
  return new Response(JSON.stringify({ due: rows.length, sent, dead }), { headers: { "Content-Type": "application/json" } });
});
