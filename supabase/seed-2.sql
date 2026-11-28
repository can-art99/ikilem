insert into public.works (category,title,subtitle,description) values
('ydizi','Friends','1994 · NBC','New York''ta altı arkadaşın on yıllık hikâyesi.'),
('ydizi','The Office','2005 · NBC','Bir kâğıt şirketinin ofisinde belgesel tadında komedi.'),
('ydizi','Dark','2017 · Netflix','Küçük bir Alman kasabasında zaman yolculuğu ve aile sırları.'),
('ydizi','Peaky Blinders','2013 · BBC','Savaş sonrası Birmingham''da bir çete ailesinin yükselişi.'),
('oyun','Minecraft','Mojang · 2011','Bloklardan dünyalar kurduğun, sınırsız bir hayatta kalma ve yaratma oyunu.'),
('oyun','GTA V','Rockstar Games · 2013','Los Santos''ta üç suçlunun iç içe geçen hikâyesi.'),
('oyun','The Witcher 3','CD Projekt Red · 2015','Canavar avcısı Geralt''ın evlatlığını aradığı açık dünya macerası.'),
('oyun','Red Dead Redemption 2','Rockstar Games · 2018','Vahşi Batı''nın son günlerinde dağılan bir kanun kaçağı çetesi.'),
('oyun','Counter-Strike','Valve','İki takımın karşı karşıya geldiği efsane takım nişancı oyunu.'),
('oyun','Metin2','Ymir Entertainment · 2004','Türkiye''de kuşakları ekran başına bağlayan çevrim içi rol yapma oyunu.'),
('oyun','Mount & Blade: Warband','TaleWorlds · 2010','Ankara''daki bir stüdyonun yaptığı ortaçağ savaş ve krallık oyunu.'),
('oyun','League of Legends','Riot Games · 2009','Beşer kişilik takımların kapıştığı strateji oyunu.');
insert into public.duels (work_a,work_b,ends_at) select a.id,b.id,now()+make_interval(hours=>v.h) from (values
('Minecraft','GTA V',48),
('The Witcher 3','Red Dead Redemption 2',72),
('Friends','The Office',48),
('Metin2','Counter-Strike',36)
) v(ta,tb,h) join public.works a on a.title=v.ta join public.works b on b.title=v.tb;
insert into public.topics (slug,title,description,kind) values
('ydizi','Türkiye''nin en sevilen yabancı dizisi','Dünyadan, ekrana kilitleyen diziler.','tv'),
('yfilm','Türkiye''nin en sevilen yabancı filmi','Tekrar tekrar izlenen dünya klasikleri.','movie'),
('oyun','Türkiye''nin en sevilen oyunu','Bilgisayar, konsol ve mobil: hangisi daha çok sevildi?','game');
insert into public.candidates (topic_id,title,subtitle,color,sort) select t.id,v.title,v.sub,v.color,v.sort from (values
('ydizi','Breaking Bad','2008','#e0533f',0),
('ydizi','Game of Thrones','2011','#4a63e7',1),
('ydizi','Friends','1994','#e9a23b',2),
('ydizi','The Office','2005','#2a9d8f',3),
('ydizi','Prison Break','2005','#9b5de5',4),
('ydizi','Lost','2004','#d6457f',5),
('ydizi','Dark','2017','#3a9bd9',6),
('ydizi','Peaky Blinders','2013','#8a6a4f',7),
('yfilm','Esaretin Bedeli','Frank Darabont · 1994','#e0533f',0),
('yfilm','Baba','Francis Ford Coppola · 1972','#4a63e7',1),
('yfilm','Yıldızlararası','Christopher Nolan · 2014','#e9a23b',2),
('yfilm','Başlangıç','Christopher Nolan · 2010','#2a9d8f',3),
('yfilm','Forrest Gump','Robert Zemeckis · 1994','#9b5de5',4),
('yfilm','Yüzüklerin Efendisi: Kralın Dönüşü','Peter Jackson · 2003','#d6457f',5),
('yfilm','Kara Şövalye','Christopher Nolan · 2008','#3a9bd9',6),
('yfilm','Matrix','Wachowski kardeşler · 1999','#8a6a4f',7),
('oyun','Counter-Strike','Valve','#e0533f',0),
('oyun','League of Legends','Riot Games · 2009','#4a63e7',1),
('oyun','Minecraft','Mojang · 2011','#e9a23b',2),
('oyun','GTA V','Rockstar Games · 2013','#2a9d8f',3),
('oyun','The Witcher 3','CD Projekt Red · 2015','#9b5de5',4),
('oyun','Red Dead Redemption 2','Rockstar Games · 2018','#d6457f',5),
('oyun','Metin2','Ymir Entertainment · 2004','#3a9bd9',6),
('oyun','Mount & Blade: Warband','TaleWorlds · 2010','#8a6a4f',7)
) v(slug,title,sub,color,sort) join public.topics t on t.slug=v.slug;
update public.topics t set sort=v.s from (values ('dizi',0),('film',1),('ydizi',2),('yfilm',3),('oyun',4),('kitap',5),('sair',6),('sanatci',7),('yemek',8),('tatli',9)) v(slug,s) where t.slug=v.slug;
select (select count(*) from public.works) w,(select count(*) from public.duels where status='active') d,(select count(*) from public.topics) t,(select count(*) from public.candidates) c;