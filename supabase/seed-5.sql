insert into public.works (category,title,subtitle,description,highlights) values
('sanatci','Barış Manço','1943–1999','Anadolu rock''ın öncüsü; "7''den 77''ye" programıyla da kuşakların sevgilisi.','Gülpembe · Dönence · Domates Biber Patlıcan'),
('sanatci','Cem Karaca','1945–2004','Güçlü sesi ve toplumcu şarkılarıyla Anadolu rock''ın efsanesi.','Resimdeki Gözyaşları · Tamirci Çırağı · Bu Son Olsun'),
('sanatci','Sezen Aksu','1954–','Türk pop müziğinin "minik serçe"si; yüzlerce şarkının söz ve bestecisi.','Firuze · Gülümse · Hadi Bakalım'),
('sanatci','Ajda Pekkan','1946–','Altı on yılı aşan kariyeriyle Türk popunun "Süperstar"ı.','Bambaşka Biri · Yakar Geçerim · Petrol'),
('sanatci','Tarkan','1972–','Şarkıları Avrupa listelerine de giren Türk pop yıldızı.','Şımarık · Kuzu Kuzu · Dudu'),
('sanatci','Sertab Erener','1964–','2003''te Eurovision''u Türkiye''ye ilk kez kazandıran şarkıcı.','Everyway That I Can · Aşk · Lâl'),
('sanatci','Müslüm Gürses','1953–2013','Arabeskin en sevilen seslerinden; hayatı filme de çekildi.','Nilüfer · Paramparça · Affet'),
('sanatci','Orhan Gencebay','1944–','Arabeskin öncüsü, bağlama virtüözü ve besteci.','Hatasız Kul Olmaz · Batsın Bu Dünya · Bir Teselli Ver'),
('sanatci','Neşet Ertaş','1938–2012','Bozlakların ve bağlamanın ustası; "bozkırın tezenesi".','Gönül Dağı · Neredesin Sen · Zahidem'),
('sanatci','Zeki Müren','1931–1996','Türk sanat müziğinin "Sanat Güneşi"; sesi ve sahnesiyle bir dönemin simgesi.',null),
('sanatci','Teoman','1967–','Hüzünlü şarkılarıyla Türk rock''ının sevilen ismi.','İstanbul''da Sonbahar · Papatya · Paramparça'),
('sanatci','Duman','Rock grubu · 1999–','İstanbul''un en sevilen rock gruplarından.','Bu Akşam · Senden Daha Güzel · Haberin Yok Ölüyorum'),
('sanatci','maNga','Rock grubu','2010 Eurovision''da ikinci olan, rock ile elektronik müziği harmanlayan grup.','Bir Kadın Çizeceksin · We Could Be the Same · Dünyanın Sonuna Doğmuşum')
on conflict do nothing;
insert into public.duels (work_a,work_b,ends_at) select a.id,b.id,now()+make_interval(hours=>v.h) from (values
('Barış Manço','Cem Karaca',72),
('Sezen Aksu','Ajda Pekkan',96),
('Tarkan','Sertab Erener',48),
('Müslüm Gürses','Orhan Gencebay',72),
('Neşet Ertaş','Zeki Müren',120),
('Teoman','Duman',96)
) v(ta,tb,h) join public.works a on a.category='sanatci' and a.title=v.ta join public.works b on b.category='sanatci' and b.title=v.tb;
