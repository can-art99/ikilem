insert into public.works (category,title,subtitle,description,quote,quote_label) values
('film','Babam ve Oğlum','Çağan Irmak · 2005','Ege''de bir köy evinde, yıllar sonra gelen baba ile oğul hesaplaşması.',null,null),
('film','Eşkıya','Yavuz Turgul · 1996','35 yıl hapis yatan Baran''ın, değişmiş bir İstanbul''da intikam arayışı.',null,null),
('film','Baba','Francis Ford Coppola · 1972','Corleone ailesinde güç, sadakat ve aile bağının bedeli.',null,null),
('film','Esaretin Bedeli','Frank Darabont · 1994','Shawshank hapishanesinde umudu hiç bırakmayan bir bankacı.',null,null),
('film','Yıldızlararası','Christopher Nolan · 2014','İnsanlığa yeni bir yuva aramak için solucan deliğine giren bir ekip.',null,null),
('film','Başlangıç','Christopher Nolan · 2010','Rüyaların katmanlarına girip zihne fikir yerleştiren bir ekip.',null,null),
('dizi','Behzat Ç.','2010 · Ankara','Ankara''nın dağınık, sert ve vicdanlı başkomiseri.',null,null),
('dizi','Ezel','2009','İhanete uğrayıp yeni bir yüzle geri dönen adamın intikamı.',null,null),
('dizi','Breaking Bad','2008 · AMC','Lise kimya öğretmeninden uyuşturucu baronuna uzanan bir dönüşüm.',null,null),
('dizi','Game of Thrones','2011 · HBO','Westeros''ta Demir Taht için hanedanlar savaşı.',null,null),
('dizi','Leyla ile Mecnun','2011','Absürt mizahıyla kült olmuş bir aşk hikâyesi.',null,null),
('dizi','Avrupa Yakası','2004','Nişantaşı''nda bir apartman ve sakinlerinin hâlleri.',null,null),
('kitap','Kürk Mantolu Madonna','Sabahattin Ali · 1943','Raif Efendi''nin Berlin''de yaşadığı sessiz ve büyük aşk.',null,null),
('kitap','Tutunamayanlar','Oğuz Atay · 1972','Kalıplara sığamayanların hem komik hem hüzünlü romanı.',null,null),
('kitap','Suç ve Ceza','Dostoyevski · 1866','Raskolnikov''un işlediği cinayet ve vicdanıyla savaşı.',null,null),
('kitap','Sefiller','Victor Hugo · 1862','Jean Valjean''ın kendini yeniden kurma çabası.',null,null),
('kitap','İnce Memed','Yaşar Kemal · 1955','Çukurova''da ağaya baş kaldıran genç bir eşkıya.',null,null),
('kitap','Saatleri Ayarlama Enstitüsü','Ahmet Hamdi Tanpınar · 1961','Doğu ile Batı arasında kalmış bir toplumun ironik portresi.',null,null),
('siir','Dünya Kimseye Kalmaz','Yunus Emre',null,'Gelin tanış olalım
İşi kolay kılalım
Sevelim sevilelim
Dünya kimseye kalmaz','Kıta'),
('siir','Dertli Dolap','Yunus Emre',null,'Dolap niçin inilersin
Derdim vardır inilerim
Ben Mevlâ''ya âşık oldum
Anın için inilerim','Kıta'),
('siir','İstiklal Marşı','Mehmet Âkif Ersoy · 1921',null,'Korkma, sönmez bu şafaklarda yüzen al sancak;
Sönmeden yurdumun üstünde tüten en son ocak.','İlk dizeler'),
('siir','Çanakkale Şehitlerine','Mehmet Âkif Ersoy · Safahat',null,'Şu Boğaz harbi nedir? Var mı ki dünyada eşi?
En kesif orduların yükleniyor dördü beşi.','İlk dizeler'),
('sair','Yunus Emre','13.–14. yüzyıl','Anadolu Türkçesiyle tasavvufu halka ulaştıran halk şairi.','Sevelim sevilelim, dünya kimseye kalmaz.','Söz'),
('sair','Mehmet Âkif Ersoy','1873–1936','İstiklal Marşı''nın ve Safahat''ın şairi.',null,null),
('sair','Nazım Hikmet','1902–1963','Serbest ölçünün ve toplumcu şiirin büyük ismi.',null,null),
('sair','Orhan Veli','1914–1950','Garip akımıyla şiiri sokağa ve gündelik dile indiren şair.',null,null),
('sair','Cemal Süreya','1931–1990','İkinci Yeni''nin aşk ve ironi ustası.',null,null),
('sair','Attila İlhan','1925–2005','Şiirde ve romanda melankolik bir İstanbul.',null,null),
('sair','Ahmed Arif','1927–1991','Tek kitabıyla kuşakları etkileyen şair.',null,null),
('sair','Cahit Sıtkı Tarancı','1910–1956','Ölüm korkusu ile yaşama sevinci arasında şiirler.',null,null),
('sarki','Üsküdar''a Gider İken','Anonim · İstanbul türküsü',null,'Kâtip uykudan uyanmış, gözleri mahmur
Kâtip benim, ben kâtibin, el ne karışır','Nakarat'),
('sarki','Çanakkale Türküsü','Anonim · 1915',null,'Çanakkale içinde aynalı çarşı
Anne ben gidiyom düşmana karşı
Of gençliğim eyvah','Kıta ve nakarat'),
('sarki','Yemen Türküsü','Anonim',null,'Havada bulut yok, bu ne dumandır
Mahlede ölü yok, bu ne figandır','Kıta');
insert into public.duels (work_a,work_b,ends_at,featured)
select a.id,b.id,now()+make_interval(hours=>v.h),v.f from (values
('Babam ve Oğlum','Eşkıya',72,true),
('Dünya Kimseye Kalmaz','Dertli Dolap',48,false),
('Üsküdar''a Gider İken','Çanakkale Türküsü',24,false),
('Behzat Ç.','Ezel',48,false),
('Kürk Mantolu Madonna','Tutunamayanlar',72,false),
('Yunus Emre','Nazım Hikmet',48,false),
('İstiklal Marşı','Çanakkale Şehitlerine',96,false),
('Baba','Esaretin Bedeli',36,false)
) v(ta,tb,h,f) join public.works a on a.title=v.ta join public.works b on b.title=v.tb;
