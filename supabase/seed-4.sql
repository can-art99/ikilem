insert into public.works (category,title,subtitle,description) values
('siir','Otuz Beş Yaş','Cahit Sıtkı Tarancı','Ömrün yarısına gelmiş bir insanın geçen zamana bakışı.'),
('siir','Sessiz Gemi','Yahya Kemal Beyatlı','Ölümü limandan sessizce kalkan bir gemiye benzeten şiir.'),
('siir','Kaldırımlar','Necip Fazıl Kısakürek','Gece kaldırımlarında yalnız bir adamın iç dünyası.'),
('siir','Ben Sana Mecburum','Attila İlhan','Aşkı bir zorunluluk gibi anlatan, en çok bilinen aşk şiirlerinden.'),
('siir','İstanbul''u Dinliyorum','Orhan Veli','İstanbul''un seslerini gözleri kapalı dinleyen bir şair.'),
('siir','Ceviz Ağacı','Nazım Hikmet','Şairin kendini Gülhane Parkı''ndaki bir ceviz ağacına benzettiği şiir.'),
('siir','Hasretinden Prangalar Eskittim','Ahmed Arif','Özlemle yazılmış, şairin tek kitabına adını veren şiir.'),
('siir','Üvercinka','Cemal Süreya','İkinci Yeni''nin en bilinen aşk şiirlerinden; şairin ilk kitabına adını verir.'),
('sarki','Gülpembe','Barış Manço','Barış Manço''nun anneannesi için yazdığı hüzünlü şarkı.'),
('sarki','Firuze','Sezen Aksu','Sezen Aksu''nun kuşaklar boyu sevilen şarkılarından.'),
('sarki','Şımarık','Tarkan','Avrupa listelerine de giren, Tarkan''ı dünyaya tanıtan şarkı.'),
('sarki','Everyway That I Can','Sertab Erener','2003''te Eurovision''u kazanan şarkı.'),
('sarki','İstanbul''da Sonbahar','Teoman','Şehrin hüznünü anlatan sevilen rock baladı.'),
('sarki','Bu Akşam','Duman','Duman''ın en çok dinlenen şarkılarından.'),
('sarki','Uzun İnce Bir Yoldayım','Âşık Veysel','Hayatı uzun ince bir yola benzeten ünlü deyiş.'),
('sarki','Hatasız Kul Olmaz','Orhan Gencebay','Arabeskin simge şarkılarından.')
on conflict do nothing;
insert into public.duels (work_a,work_b,ends_at) select a.id,b.id,now()+make_interval(hours=>v.h) from (values
('siir','Otuz Beş Yaş','Sessiz Gemi',72),
('siir','Kaldırımlar','Ben Sana Mecburum',96),
('siir','İstanbul''u Dinliyorum','Ceviz Ağacı',48),
('siir','Hasretinden Prangalar Eskittim','Üvercinka',120),
('sarki','Gülpembe','Firuze',72),
('sarki','Şımarık','Everyway That I Can',48),
('sarki','İstanbul''da Sonbahar','Bu Akşam',96),
('sarki','Uzun İnce Bir Yoldayım','Hatasız Kul Olmaz',120)
) v(cat,ta,tb,h) join public.works a on a.category=v.cat and a.title=v.ta join public.works b on b.category=v.cat and b.title=v.tb;
