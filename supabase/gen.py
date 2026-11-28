import json, sys
sys.path.insert(0, '.')
from content import W, D, T, PALETTE
J = lambda v: json.dumps(v, ensure_ascii=False)
q = lambda v: 'null' if v is None else "'" + str(v).replace("'", "''") + "'"
# --- JS (önizleme) ---
js = ['', '// ---- İçerik genişletmesi (tools/content.py ile üretildi) ----',
      'window.IKILEM_SEED.palette = ' + J(PALETTE) + ';',
      '(() => { const S = window.IKILEM_SEED, have = new Set(S.works.map(w => w.category + "|" + w.title.toLocaleLowerCase("tr")));',
      '  ' + J([{k: v for k, v in x.items() if v is not None} for x in W]) + '.forEach(w => { if (!have.has(w.category + "|" + w.title.toLocaleLowerCase("tr"))) S.works.push(w); });',
      '  S.live.push(...' + J([[a, b, h, False, c] for c, a, b, h in D]) + ');',
      '  const cand = ' + J({k: [[t, s, [], d] for t, s, d in v] for k, v in T.items()}) + ';',
      '  S.topics.forEach(t => { if (cand[t.slug]) t.candidates = cand[t.slug]; });',
      '})();', '']
open('/home/claude/ikilem-app/seed-data.js', 'a').write('\n'.join(js))
# --- SQL ---
sql = []
sql.append("insert into public.works (category,title,subtitle,description,highlights,quote,quote_label) values\n" +
  ",\n".join('(' + ','.join(q(x[k]) for k in ['category','title','subtitle','description','highlights','quote','quote_label']) + ')' for x in W) + "\non conflict do nothing;")
sql.append("insert into public.duels (work_a,work_b,ends_at) select a.id,b.id,now()+make_interval(hours=>v.h) from (values\n" +
  ",\n".join(f"({q(c)},{q(a)},{q(b)},{h})" for c, a, b, h in D) +
  "\n) v(cat,ta,tb,h) join public.works a on a.category=v.cat and a.title=v.ta join public.works b on b.category=v.cat and b.title=v.tb;")
rows = []
for slug, lst in T.items():
  for i, (t, s, d) in enumerate(lst):
    rows.append(f"({q(slug)},{q(t)},{q(s)},{q(d)},{q(PALETTE[i % len(PALETTE)])},{i})")
sql.append("insert into public.candidates (topic_id,title,subtitle,description,color,sort)\nselect tp.id,v.title,v.sub,v.descr,v.color,v.sort from (values\n" + ",\n".join(rows) +
  "\n) v(slug,title,sub,descr,color,sort) join public.topics tp on tp.slug=v.slug\non conflict (topic_id, lower(title)) do update set subtitle=excluded.subtitle, description=excluded.description, color=excluded.color, sort=excluded.sort;")
open('/home/claude/ikilem-app/supabase/seed-3.sql', 'w').write('\n\n'.join(sql) + '\n')
print(len(W), 'eser', len(D), 'düello', sum(len(v) for v in T.values()), 'aday')
