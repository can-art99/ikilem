# İkilem içerik genişletmesi: yeni eserler, düellolar ve Türkiye konularının tam aday listesi.
# Alıntılar yalnızca telif süresi dolmuş şiirlerden.

# (kategori, başlık, alt bilgi, tanıtım, öne çıkanlar | None, alıntı | None, alıntı etiketi | None)
W = []
def w(cat, t, sub, desc, hl=None, q=None, ql=None): W.append(dict(category=cat, title=t, subtitle=sub, description=desc, highlights=hl, quote=q, quote_label=ql))

# --- Şiir (telifi bitmiş) ---
w('siir', 'Su Kasidesi', 'Fuzûlî', 'Divan şiirinin en çok bilinen naat kasidesi; her beyit "su" redifiyle biter.', q='Saçma ey göz eşkden gönlümdeki odlara su\nKim bu denlü dutuşan odlara kılmaz çâre su', ql='İlk beyit')
w('siir', 'Kanuni Mersiyesi', 'Bâkî', 'Kanuni Sultan Süleyman\'ın ölümü üzerine yazılmış, Türk edebiyatının en ünlü ağıtı.', q='Ey pây-bend-i dâmgeh-i kayd-ı nâm u neng', ql='İlk dize')
w('siir', 'Bir Safa Bahşedelim', 'Nedîm', 'Lale Devri İstanbul\'unu ve Sadabad eğlencelerini anlatan şarkı.', q='Bir safa bahşedelim gel şu dil-i nâşâda\nGidelim serv-i revânım yürü Sa\'dâbâd\'a', ql='İlk dizeler')
w('siir', 'Makber', 'Abdülhak Hâmid', 'Şairin eşinin ölümü ardından yazdığı uzun ağıt; Türk şiirinde yenileşmenin simgelerinden.', q='Eyvah! Ne yer ne yâr kaldı\nGönlüm dolu âh u zâr kaldı', ql='İlk dizeler')
w('siir', 'Bir Ben Vardır Bende Benden İçeri', 'Yunus Emre', 'İnsanın içindeki asıl benliği arayan tasavvuf şiiri.', q='Beni bende demen bende değilim\nBir ben vardır bende benden içeri', ql='Kıta')
w('siir', 'Aşk Boyadı Beni Kana', 'Yunus Emre', 'Aşkın insanı nasıl dönüştürdüğünü anlatan ilahi.', q='Ben yürürüm yane yane\nAşk boyadı beni kana', ql='İlk dizeler')

# --- Şair ---
w('sair', 'Fuzûlî', '16. yüzyıl', 'Aşkı ve acıyı en derin işleyen divan şairi.', 'Leylâ vü Mecnûn · Su Kasidesi · Şikâyetnâme', 'Saçma ey göz eşkden gönlümdeki odlara su', 'Dize')
w('sair', 'Bâkî', '1526–1600', '"Sultânü\'ş-şuarâ" yani şairlerin sultanı diye anılan divan şairi.', 'Kanuni Mersiyesi · Divan', 'Ey pây-bend-i dâmgeh-i kayd-ı nâm u neng', 'Dize')
w('sair', 'Nedîm', '18. yüzyıl', 'Lale Devri\'nin neşeli ve yerli sesi; şarkılarıyla tanınır.', 'Divan · Sadabad şarkıları', 'Bir safa bahşedelim gel şu dil-i nâşâda', 'Dize')
w('sair', 'Karacaoğlan', '17. yüzyıl', 'Aşkı ve doğayı yalın bir dille söyleyen halk ozanı.', 'Koşmalar · Semailer · Varsağılar')
w('sair', 'Pir Sultan Abdal', '16. yüzyıl', 'Alevi-Bektaşi geleneğinin başkaldıran ozanı.', 'Deyişler · Nefesler')
w('sair', 'Âşık Veysel', '1894–1973', 'Sazı ve sözüyle Anadolu\'nun bilgeliğini taşıyan halk ozanı.', 'Uzun İnce Bir Yoldayım · Kara Toprak · Dostlar Beni Hatırlasın')
w('sair', 'Yahya Kemal Beyatlı', '1884–1958', 'İstanbul\'u ve eski şiirin musikisini yeni bir sesle yazan şair.', 'Kendi Gök Kubbemiz · Eski Şiirin Rüzgârıyla · Sessiz Gemi')
w('sair', 'Necip Fazıl Kısakürek', '1904–1983', 'Ölüm, korku ve inanç temalarını güçlü bir sesle işleyen şair.', 'Çile · Kaldırımlar · Ben ve Ötesi')
w('sair', 'Sezai Karakoç', '1933–2021', 'İkinci Yeni döneminde mistik ve medeniyetçi çizgisiyle ayrılan şair.', 'Monna Rosa · Körfez · Hızırla Kırk Saat')
w('sair', 'Özdemir Asaf', '1923–1981', 'Kısa, keskin ve düşündüren dizeleriyle tanınan şair.', 'Dünya Kurulalı Beri · Yalnızlık Paylaşılmaz · Bir Kapı Önünde')
w('sair', 'Can Yücel', '1926–1999', 'Argoyu ve mizahı şiire katan, çevirileriyle de ünlü şair.', 'Sevgi Duvarı · Bir Siyasinin Şiirleri')
w('sair', 'Turgut Uyar', '1927–1985', 'İkinci Yeni\'nin kurucu seslerinden.', 'Göğe Bakma Durağı · Dünyanın En Güzel Arabistanı')
w('sair', 'Edip Cansever', '1928–1986', 'Uzun şiirleri ve tiyatromsu anlatımıyla İkinci Yeni şairi.', 'Yerçekimli Karanfil · Masa da Masaymış Ha · Ben Ruhi Bey Nasılım')

# --- Yazar ---
w('yazar', 'Sabahattin Ali', '1907–1948', 'Yalnızlığı ve aşkı sade bir dille anlatan romancı ve öykücü.', 'Kürk Mantolu Madonna · İçimizdeki Şeytan · Kuyucaklı Yusuf')
w('yazar', 'Oğuz Atay', '1934–1977', 'Türk romanında modernizmin öncüsü; ironisiyle tanınır.', 'Tutunamayanlar · Tehlikeli Oyunlar · Bir Bilim Adamının Romanı')
w('yazar', 'Yaşar Kemal', '1923–2015', 'Çukurova\'yı ve Anadolu insanını destansı bir dille anlatan yazar.', 'İnce Memed · Yer Demir Gök Bakır · Ağrıdağı Efsanesi')
w('yazar', 'Orhan Pamuk', '1952–', '2006\'da Nobel Edebiyat Ödülü\'nü alan romancı.', 'Benim Adım Kırmızı · Kar · Masumiyet Müzesi')
w('yazar', 'Ahmet Hamdi Tanpınar', '1901–1962', 'Zaman, hafıza ve Doğu-Batı arasında kalmışlığı işleyen yazar.', 'Huzur · Saatleri Ayarlama Enstitüsü · Beş Şehir')
w('yazar', 'Halide Edib Adıvar', '1884–1964', 'Kurtuluş Savaşı\'na da katılmış romancı ve düşünür.', 'Sinekli Bakkal · Ateşten Gömlek · Mor Salkımlı Ev')
w('yazar', 'Reşat Nuri Güntekin', '1889–1956', 'Anadolu\'yu ve aile ilişkilerini anlatan sevilen romancı.', 'Çalıkuşu · Yaprak Dökümü · Acımak')
w('yazar', 'Sait Faik Abasıyanık', '1906–1954', 'İstanbul\'un küçük insanlarını anlatan öykü ustası.', 'Semaver · Alemdağ\'da Var Bir Yılan · Son Kuşlar')
w('yazar', 'Orhan Kemal', '1914–1970', 'İşçilerin ve yoksulların hayatını gerçekçi bir dille yazan romancı.', 'Bereketli Topraklar Üzerinde · Murtaza · Cemile')
w('yazar', 'Aziz Nesin', '1915–1995', 'Türk mizah edebiyatının en üretken ismi.', 'Zübük · Şimdiki Çocuklar Harika · Yaşar Ne Yaşar Ne Yaşamaz')
w('yazar', 'Elif Şafak', '1971–', 'Kitapları dünyada çok sayıda dile çevrilen romancı.', 'Aşk · Baba ve Piç · İskender')
w('yazar', 'Ahmet Ümit', '1960–', 'Polisiye ile tarihi ustaca birleştiren romancı.', 'Patasana · Beyoğlu Rapsodisi · İstanbul Hatırası')
w('yazar', 'Dostoyevski', '1821–1881', 'İnsan ruhunun karanlık köşelerini işleyen Rus romancı.', 'Suç ve Ceza · Karamazov Kardeşler · Budala')
w('yazar', 'Tolstoy', '1828–1910', 'Destansı romanlarıyla dünya edebiyatının devlerinden.', 'Savaş ve Barış · Anna Karenina · İvan İlyiç\'in Ölümü')

# --- Kitap ---
for t, s, d in [
  ('Kuyucaklı Yusuf', 'Sabahattin Ali · 1937', 'Kasabada büyüyen Yusuf ile Muazzez\'in trajik aşkı.'),
  ('İçimizdeki Şeytan', 'Sabahattin Ali · 1940', 'Kendi zaaflarını "içimizdeki şeytan"a yükleyen Ömer\'in hikâyesi.'),
  ('Çalıkuşu', 'Reşat Nuri Güntekin · 1922', 'Anadolu\'da öğretmenlik yapan Feride\'nin hayatı.'),
  ('Yaprak Dökümü', 'Reşat Nuri Güntekin · 1930', 'Değişen değerler karşısında dağılan bir İstanbul ailesi.'),
  ('Huzur', 'Ahmet Hamdi Tanpınar · 1949', 'İstanbul\'da Mümtaz ile Nuran\'ın aşkı ve iç huzursuzluğu.'),
  ('Sinekli Bakkal', 'Halide Edib Adıvar · 1936', 'Bir İstanbul mahallesinde Rabia\'nın büyüme hikâyesi.'),
  ('Benim Adım Kırmızı', 'Orhan Pamuk · 1998', 'Osmanlı nakkaşları arasında geçen bir cinayet romanı.'),
  ('Kar', 'Orhan Pamuk · 2002', 'Kars\'ta karla kapanan günlerde geçen siyasi bir roman.'),
  ('1984', 'George Orwell · 1949', 'Her şeyi gözetleyen bir rejimde bireyin direnişi.'),
  ('Hayvan Çiftliği', 'George Orwell · 1945', 'Hayvanların ayaklandığı bir çiftlik üzerinden iktidar eleştirisi.'),
  ('Küçük Prens', 'Antoine de Saint-Exupéry · 1943', 'Bir pilotla küçük bir prensin dostluğu ve yetişkin dünyasına bakış.'),
  ('Simyacı', 'Paulo Coelho · 1988', 'Hazinesinin peşine düşen genç bir çobanın yolculuğu.'),
  ('Karamazov Kardeşler', 'Dostoyevski · 1880', 'Bir baba ve oğulları üzerinden inanç, ahlak ve suç.'),
  ('Savaş ve Barış', 'Tolstoy · 1869', 'Napolyon savaşları döneminde Rus aristokrat aileleri.'),
  ('Dönüşüm', 'Franz Kafka · 1915', 'Bir sabah böceğe dönüşen Gregor Samsa\'nın hikâyesi.'),
]: w('kitap', t, s, d)

# --- Yerli film ---
for t, s, d in [
  ('Hababam Sınıfı', 'Ertem Eğilmez · 1975', 'Yaramaz öğrencilerle Mahmut Hoca\'nın unutulmaz kapışması.'),
  ('Süt Kardeşler', 'Ertem Eğilmez · 1976', 'Osmanlı döneminde geçen, Kemal Sunal\'lı bir komedi klasiği.'),
  ('Tosun Paşa', 'Kartal Tibet · 1976', 'İki ailenin bitmeyen kavgasını anlatan Yeşilçam komedisi.'),
  ('Selvi Boylum Al Yazmalım', 'Atıf Yılmaz · 1977', 'Aşkın ve sadakatin ne olduğunu sorgulayan bir klasik.'),
  ('Vizontele', 'Yılmaz Erdoğan · 2001', 'Hakkari\'ye televizyonun gelişini anlatan hüzünlü bir komedi.'),
  ('G.O.R.A.', 'Ömer Faruk Sorak · 2004', 'Uzaylılar tarafından kaçırılan Arif\'in bilim kurgu komedisi.'),
  ('Organize İşler', 'Yılmaz Erdoğan · 2005', 'İstanbul\'da küçük dolandırıcıların başına gelenler.'),
  ('Masumiyet', 'Zeki Demirkubuz · 1997', 'Hapisten çıkan bir adamın karanlık bir aşk hikâyesine tanıklığı.'),
  ('Bir Zamanlar Anadolu\'da', 'Nuri Bilge Ceylan · 2011', 'Bir cesedi arayan ekibin bozkırda geçen uzun gecesi.'),
  ('Kış Uykusu', 'Nuri Bilge Ceylan · 2014', 'Kapadokya\'da bir otel sahibinin ilişkileriyle hesaplaşması.'),
  ('Kelebeğin Rüyası', 'Yılmaz Erdoğan · 2013', 'Zonguldak\'ta genç iki şairin hayat ve şiir mücadelesi.'),
  ('Ayla', 'Can Ulkay · 2017', 'Kore Savaşı\'nda bir Türk askeri ile küçük bir kızın gerçek hikâyesi.'),
  ('Müslüm', 'Ketche, Can Ulkay · 2018', 'Müslüm Gürses\'in hayatını anlatan biyografi filmi.'),
  ('Mustang', 'Deniz Gamze Ergüven · 2015', 'Bir Karadeniz köyünde özgürlük arayan beş kız kardeş.'),
]: w('film', t, s, d)

# --- Yabancı film ---
for t, s, d in [
  ('Forrest Gump', 'Robert Zemeckis · 1994', 'Saf kalpli Forrest\'ın Amerikan tarihine tanıklık ettiği hayatı.'),
  ('Titanik', 'James Cameron · 1997', 'Batan geminin gölgesinde bir aşk hikâyesi.'),
  ('Matrix', 'Wachowski kardeşler · 1999', 'Gerçekliğin bir simülasyon olduğunu keşfeden Neo.'),
  ('Dövüş Kulübü', 'David Fincher · 1999', 'Uykusuz bir adamın gizli bir dövüş kulübüyle değişen hayatı.'),
  ('Kara Şövalye', 'Christopher Nolan · 2008', 'Batman\'in Joker karşısındaki en zorlu sınavı.'),
  ('Joker', 'Todd Phillips · 2019', 'Arthur Fleck\'in Joker\'e dönüşümü.'),
  ('Parazit', 'Bong Joon-ho · 2019', 'Yoksul bir ailenin zengin bir eve sızma planı; En İyi Film Oscar\'ı aldı.'),
  ('Pulp Fiction', 'Quentin Tarantino · 1994', 'İç içe geçen suç hikâyeleriyle bir kült film.'),
  ('Yüzüklerin Efendisi: Kralın Dönüşü', 'Peter Jackson · 2003', 'Orta Dünya\'nın kaderini belirleyen son savaş.'),
  ('Dune: Çöl Gezegeni Bölüm İki', 'Denis Villeneuve · 2024', 'Paul Atreides\'in Arrakis\'te Fremenlerle yükselişi.'),
  ('Oppenheimer', 'Christopher Nolan · 2023', 'Atom bombasının mimarı J. Robert Oppenheimer\'ın hikâyesi.'),
  ('Barbie', 'Greta Gerwig · 2023', 'Barbieland\'den gerçek dünyaya düşen Barbie\'nin kendini arayışı.'),
  ('Avatar', 'James Cameron · 2009', 'Pandora gezegeninde Na\'vi halkıyla insanların çatışması.'),
]: w('yfilm', t, s, d)

# --- Yerli dizi ---
for t, s, d in [
  ('Kurtlar Vadisi', '2003', 'Polat Alemdar\'ın yeraltı dünyasına sızma hikâyesi.'),
  ('Muhteşem Yüzyıl', '2011', 'Kanuni Sultan Süleyman ve Hürrem\'in saray hayatı.'),
  ('Aşk-ı Memnu', '2008', 'Halit Ziya\'nın romanından uyarlanan yasak aşk hikâyesi.'),
  ('Yaprak Dökümü', '2006', 'Reşat Nuri\'nin romanından uyarlanan aile dramı.'),
  ('Çukur', '2017', 'İstanbul\'da bir mahalleyi yöneten Koçovalı ailesinin hikâyesi.'),
  ('Bir Zamanlar Çukurova', '2018', '1970\'lerde Çukurova\'da toprak, güç ve aşk mücadelesi.'),
  ('Kuruluş Osman', '2019', 'Osman Bey\'in Osmanlı Devleti\'ni kuruş hikâyesi.'),
  ('Yalı Çapkını', '2022', 'Antep\'ten İstanbul\'a uzanan bir aile ve aşk dramı.'),
  ('Kızılcık Şerbeti', '2022', 'Farklı yaşam tarzlarına sahip iki ailenin evlilikle kesişen yolu.'),
  ('Yargı', '2021', 'Bir savcı ile bir avukatın aynı davada kesişen hayatları.'),
  ('Şahsiyet', '2018', 'Alzheimer teşhisi konan emekli bir adliye memurunun sırrı.'),
  ('Masumlar Apartmanı', '2020', 'Temizlik takıntılı bir ailenin ve komşularının dramı.'),
  ('Kuzey Güney', '2011', 'Birbirine hiç benzemeyen iki kardeşin hikâyesi.'),
  ('Gibi', '2021', 'İlkkan ve Yusuf\'un absürt gündelik hayatı.'),
]: w('dizi', t, s, d)

# --- Yabancı dizi ---
for t, s, d in [
  ('Prison Break', '2005', 'Haksız yere idama mahkûm abisini kurtarmak için hapse giren Michael.'),
  ('Lost', '2004', 'Uçak kazasından sonra gizemli bir adada mahsur kalanlar.'),
  ('Stranger Things', '2016 · Netflix', '1980\'lerde küçük bir kasabada kaybolan bir çocuk ve doğaüstü olaylar.'),
  ('Wednesday', '2022 · Netflix', 'Addams ailesinin kızı Wednesday\'in okulda çözdüğü gizemler.'),
  ('Squid Game', '2021 · Netflix', 'Borç batağındaki insanların ölümcül çocuk oyunlarında yarışması.'),
  ('La Casa de Papel', '2017', 'Profesör ve ekibinin İspanya Kraliyet Darphanesi soygunu.'),
  ('The Last of Us', '2023 · HBO', 'Salgın sonrası dünyada Joel ile Ellie\'nin yolculuğu.'),
  ('House of the Dragon', '2022 · HBO', 'Game of Thrones\'tan iki yüz yıl önce Targaryen hanedanının iç savaşı.'),
  ('Succession', '2018 · HBO', 'Bir medya imparatorluğunun varisleri arasındaki güç savaşı.'),
  ('The Sopranos', '1999 · HBO', 'Terapiye giden bir mafya babasının çifte hayatı.'),
  ('Chernobyl', '2019 · HBO', '1986 Çernobil nükleer felaketini anlatan mini dizi.'),
  ('True Detective', '2014 · HBO', 'Yıllara yayılan karanlık bir cinayet soruşturması.'),
  ('Better Call Saul', '2015 · AMC', 'Avukat Jimmy McGill\'in Saul Goodman\'a dönüşümü.'),
]: w('ydizi', t, s, d)

# --- Oyun ---
for t, s, d in [
  ('Valorant', 'Riot Games · 2020', 'Özel yetenekli ajanlarla oynanan takım nişancı oyunu.'),
  ('Fortnite', 'Epic Games · 2017', 'Yüz oyuncunun son kalan olmak için yarıştığı battle royale.'),
  ('PUBG Mobile', 'Tencent · 2018', 'Mobilde en çok oynanan battle royale oyunlarından.'),
  ('Elden Ring', 'FromSoftware · 2022', 'Zorluğuyla ünlü, açık dünya aksiyon rol yapma oyunu.'),
  ("Baldur's Gate 3", 'Larian Studios · 2023', 'Seçimlerin hikâyeyi değiştirdiği zengin bir rol yapma oyunu.'),
  ('Cyberpunk 2077', 'CD Projekt Red · 2020', 'Night City\'de geçen bilim kurgu rol yapma oyunu.'),
  ('God of War Ragnarök', 'Santa Monica Studio · 2022', 'Kratos ve oğlu Atreus\'un İskandinav mitolojisindeki yolculuğu.'),
  ('EA Sports FC 25', 'EA Sports · 2024', 'FIFA serisinin devamı olan futbol oyunu.'),
  ('Football Manager 2024', 'Sports Interactive · 2023', 'Bir futbol kulübünü yönettiğin menajerlik oyunu.'),
  ('Clash of Clans', 'Supercell · 2012', 'Köyünü kurup klanınla savaştığın mobil strateji oyunu.'),
  ('Brawl Stars', 'Supercell · 2018', 'Kısa ve hızlı maçlardan oluşan mobil aksiyon oyunu.'),
  ('Age of Empires II', 'Ensemble Studios · 1999', 'Ortaçağ uygarlıklarını yönettiğin gerçek zamanlı strateji klasiği.'),
  ('Half-Life 2', 'Valve · 2004', 'Gordon Freeman\'ın City 17\'deki direnişi; FPS türünün kilometre taşı.'),
]: w('oyun', t, s, d)

# Yeni düellolar: (kategori, A, B, saat)
D = [
 ('siir', 'Su Kasidesi', 'Kanuni Mersiyesi', 72), ('siir', 'Bir Safa Bahşedelim', 'Makber', 96), ('siir', 'Bir Ben Vardır Bende Benden İçeri', 'Aşk Boyadı Beni Kana', 48),
 ('sair', 'Fuzûlî', 'Bâkî', 72), ('sair', 'Karacaoğlan', 'Pir Sultan Abdal', 48), ('sair', 'Necip Fazıl Kısakürek', 'Sezai Karakoç', 96),
 ('sair', 'Özdemir Asaf', 'Can Yücel', 48), ('sair', 'Turgut Uyar', 'Edip Cansever', 120), ('sair', 'Âşık Veysel', 'Yahya Kemal Beyatlı', 72),
 ('yazar', 'Sabahattin Ali', 'Oğuz Atay', 72), ('yazar', 'Yaşar Kemal', 'Orhan Pamuk', 48), ('yazar', 'Ahmet Hamdi Tanpınar', 'Halide Edib Adıvar', 96),
 ('yazar', 'Sait Faik Abasıyanık', 'Orhan Kemal', 72), ('yazar', 'Dostoyevski', 'Tolstoy', 48), ('yazar', 'Aziz Nesin', 'Ahmet Ümit', 120), ('yazar', 'Reşat Nuri Güntekin', 'Elif Şafak', 96),
 ('kitap', 'İçimizdeki Şeytan', 'Kuyucaklı Yusuf', 72), ('kitap', 'Çalıkuşu', 'Yaprak Dökümü', 48), ('kitap', '1984', 'Hayvan Çiftliği', 96),
 ('kitap', 'Küçük Prens', 'Simyacı', 48), ('kitap', 'Benim Adım Kırmızı', 'Kar', 120), ('kitap', 'Karamazov Kardeşler', 'Savaş ve Barış', 72), ('kitap', 'Huzur', 'Sinekli Bakkal', 96),
 ('film', 'Tosun Paşa', 'Süt Kardeşler', 48), ('film', 'Vizontele', 'G.O.R.A.', 72), ('film', 'Kış Uykusu', "Bir Zamanlar Anadolu'da", 96),
 ('film', 'Ayla', 'Müslüm', 48), ('film', 'Organize İşler', 'Kelebeğin Rüyası', 72), ('film', 'Hababam Sınıfı', 'Selvi Boylum Al Yazmalım', 120),
 ('yfilm', 'Oppenheimer', 'Barbie', 48), ('yfilm', 'Forrest Gump', 'Titanik', 72), ('yfilm', 'Matrix', 'Dövüş Kulübü', 96),
 ('yfilm', 'Kara Şövalye', 'Joker', 48), ('yfilm', 'Parazit', 'Pulp Fiction', 120), ('yfilm', 'Yüzüklerin Efendisi: Kralın Dönüşü', 'Dune: Çöl Gezegeni Bölüm İki', 72),
 ('dizi', 'Çukur', 'Kurtlar Vadisi', 48), ('dizi', 'Yalı Çapkını', 'Kızılcık Şerbeti', 72), ('dizi', 'Yargı', 'Şahsiyet', 96),
 ('dizi', 'Aşk-ı Memnu', 'Yaprak Dökümü', 48), ('dizi', 'Kuruluş Osman', 'Muhteşem Yüzyıl', 120), ('dizi', 'Masumlar Apartmanı', 'Kuzey Güney', 72),
 ('ydizi', 'Stranger Things', 'Wednesday', 48), ('ydizi', 'Squid Game', 'La Casa de Papel', 72), ('ydizi', 'The Last of Us', 'House of the Dragon', 96),
 ('ydizi', 'Succession', 'The Sopranos', 120), ('ydizi', 'Chernobyl', 'True Detective', 72), ('ydizi', 'Prison Break', 'Lost', 48),
 ('oyun', 'League of Legends', 'Valorant', 48), ('oyun', 'Fortnite', 'PUBG Mobile', 72), ('oyun', 'Elden Ring', "Baldur's Gate 3", 96),
 ('oyun', 'Cyberpunk 2077', 'God of War Ragnarök', 72), ('oyun', 'Clash of Clans', 'Brawl Stars', 48), ('oyun', 'Age of Empires II', 'Half-Life 2', 120), ('oyun', 'EA Sports FC 25', 'Football Manager 2024', 96),
]

# Türkiye konuları: tam aday listeleri (başlık, alt bilgi, kısa tanıtım)
T = {
 'dizi': [
  ('Behzat Ç.', '2010', "Ankara'nın sert ama vicdanlı başkomiseri."), ('Ezel', '2009', 'İhanete uğrayıp yeni bir yüzle dönen adamın intikamı.'),
  ('Leyla ile Mecnun', '2011', 'Absürt mizahıyla kült olmuş bir aşk hikâyesi.'), ('Avrupa Yakası', '2004', "Nişantaşı'nda bir apartman ve sakinleri."),
  ('Kurtlar Vadisi', '2003', "Polat Alemdar'ın yeraltı dünyasına sızması."), ('Muhteşem Yüzyıl', '2011', 'Kanuni ve Hürrem üzerinden saray hayatı.'),
  ('Aşk-ı Memnu', '2008', "Halit Ziya'dan uyarlanan yasak aşk."), ('Gibi', '2021', "İlkkan ve Yusuf'un absürt gündelik hayatı."),
  ('Yaprak Dökümü', '2006', 'Değişen değerler karşısında dağılan bir aile.'), ('Bir Zamanlar Çukurova', '2018', "1970'lerde Çukurova'da toprak ve güç mücadelesi."),
  ('Çukur', '2017', 'Bir mahalleyi yöneten Koçovalı ailesi.'), ('Kuruluş Osman', '2019', "Osman Bey'in devleti kuruş hikâyesi."),
  ('Yalı Çapkını', '2022', "Antep'ten İstanbul'a bir aile ve aşk dramı."), ('Kızılcık Şerbeti', '2022', 'Farklı yaşam tarzlarındaki iki ailenin evlilikle kesişmesi.'),
  ('Yargı', '2021', 'Bir savcı ile bir avukatın aynı davada kesişen hayatları.'), ('Şahsiyet', '2018', 'Alzheimer teşhisi konan emekli bir memurun sırrı.'),
  ('Masumlar Apartmanı', '2020', 'Temizlik takıntılı bir aile ve komşuları.'), ('Kuzey Güney', '2011', 'Birbirine hiç benzemeyen iki kardeş.'),
 ],
 'film': [
  ('Babam ve Oğlum', 'Çağan Irmak · 2005', 'Ege\'de bir baba ile oğulun geç kalmış hesaplaşması.'), ('Eşkıya', 'Yavuz Turgul · 1996', "35 yıl sonra hapisten çıkan Baran'ın İstanbul'u."),
  ('Hababam Sınıfı', 'Ertem Eğilmez · 1975', 'Yaramaz öğrenciler ve Mahmut Hoca.'), ('Vizontele', 'Yılmaz Erdoğan · 2001', "Hakkari'ye televizyonun gelişi."),
  ('G.O.R.A.', 'Ömer Faruk Sorak · 2004', 'Uzaylılarca kaçırılan Arif\'in bilim kurgu komedisi.'), ('Selvi Boylum Al Yazmalım', 'Atıf Yılmaz · 1977', 'Aşkın ve sadakatin anlamını soran bir klasik.'),
  ('Kış Uykusu', 'Nuri Bilge Ceylan · 2014', "Kapadokya'da bir otel sahibinin hesaplaşması; Altın Palmiye aldı."), ('Ahlat Ağacı', 'Nuri Bilge Ceylan · 2018', 'Yazar olmak isteyen bir gencin köyüne dönüşü.'),
  ("Bir Zamanlar Anadolu'da", 'Nuri Bilge Ceylan · 2011', 'Bozkırda bir ceset arayışının uzun gecesi.'), ('Mustang', 'Deniz Gamze Ergüven · 2015', 'Özgürlük arayan beş kız kardeş.'),
  ('Ayla', 'Can Ulkay · 2017', 'Kore Savaşı\'nda bir asker ile küçük bir kızın gerçek hikâyesi.'), ('Müslüm', 'Ketche, Can Ulkay · 2018', 'Müslüm Gürses\'in hayatı.'),
  ('Kelebeğin Rüyası', 'Yılmaz Erdoğan · 2013', "Zonguldak'ta iki genç şairin hikâyesi."), ('Organize İşler', 'Yılmaz Erdoğan · 2005', 'Küçük dolandırıcıların büyük işleri.'),
  ('Tosun Paşa', 'Kartal Tibet · 1976', 'İki ailenin bitmeyen kavgası.'), ('Süt Kardeşler', 'Ertem Eğilmez · 1976', "Kemal Sunal'lı bir komedi klasiği."),
  ('Masumiyet', 'Zeki Demirkubuz · 1997', 'Hapisten çıkan bir adamın tanık olduğu karanlık aşk.'),
 ],
 'ydizi': [
  ('Breaking Bad', '2008 · AMC', 'Kimya öğretmeninden uyuşturucu baronuna.'), ('Game of Thrones', '2011 · HBO', 'Demir Taht için hanedanlar savaşı.'),
  ('Friends', '1994 · NBC', "New York'ta altı arkadaş."), ('The Office', '2005 · NBC', 'Bir ofiste belgesel tadında komedi.'),
  ('Prison Break', '2005', 'Abisini kurtarmak için hapse giren Michael.'), ('Lost', '2004', 'Gizemli bir adada mahsur kalanlar.'),
  ('Dark', '2017 · Netflix', 'Bir Alman kasabasında zaman yolculuğu.'), ('Peaky Blinders', '2013 · BBC', "Birmingham'da bir çete ailesi."),
  ('Stranger Things', '2016 · Netflix', "1980'lerde bir kasabada doğaüstü olaylar."), ('Wednesday', '2022 · Netflix', "Wednesday Addams'ın okul gizemleri."),
  ('Squid Game', '2021 · Netflix', 'Ölümcül çocuk oyunlarında hayatta kalma yarışı.'), ('La Casa de Papel', '2017', 'Profesör ve ekibinin büyük soygunu.'),
  ('The Last of Us', '2023 · HBO', "Salgın sonrası dünyada Joel ve Ellie."), ('House of the Dragon', '2022 · HBO', 'Targaryen hanedanının iç savaşı.'),
  ('Succession', '2018 · HBO', 'Bir medya imparatorluğunun varisleri.'), ('The Sopranos', '1999 · HBO', 'Terapiye giden bir mafya babası.'),
  ('Chernobyl', '2019 · HBO', '1986 nükleer felaketinin hikâyesi.'), ('True Detective', '2014 · HBO', 'Yıllara yayılan karanlık bir soruşturma.'),
  ('Better Call Saul', '2015 · AMC', "Jimmy McGill'in Saul Goodman'a dönüşümü."),
 ],
 'yfilm': [
  ('Esaretin Bedeli', 'Frank Darabont · 1994', 'Hapiste umudu bırakmayan bir bankacı.'), ('Baba', 'Francis Ford Coppola · 1972', 'Corleone ailesinde güç ve sadakat.'),
  ('Yıldızlararası', 'Christopher Nolan · 2014', 'İnsanlık için yeni bir yuva arayışı.'), ('Başlangıç', 'Christopher Nolan · 2010', 'Rüyaların içine fikir yerleştiren bir ekip.'),
  ('Forrest Gump', 'Robert Zemeckis · 1994', "Saf kalpli Forrest'ın olağanüstü hayatı."), ('Yüzüklerin Efendisi: Kralın Dönüşü', 'Peter Jackson · 2003', "Orta Dünya'nın son savaşı."),
  ('Kara Şövalye', 'Christopher Nolan · 2008', "Batman'in Joker'le sınavı."), ('Matrix', 'Wachowski kardeşler · 1999', 'Gerçekliğin bir simülasyon olduğunu keşfeden Neo.'),
  ('Oppenheimer', 'Christopher Nolan · 2023', 'Atom bombasının mimarının hikâyesi.'), ('Dune: Çöl Gezegeni Bölüm İki', 'Denis Villeneuve · 2024', "Paul Atreides'in Arrakis'te yükselişi."),
  ('Parazit', 'Bong Joon-ho · 2019', 'Yoksul bir ailenin zengin bir eve sızması.'), ('Joker', 'Todd Phillips · 2019', "Arthur Fleck'in Joker'e dönüşümü."),
  ('Titanik', 'James Cameron · 1997', 'Batan geminin gölgesinde bir aşk.'), ('Avatar', 'James Cameron · 2009', "Pandora'da insanlarla Na'vi'lerin çatışması."),
  ('Pulp Fiction', 'Quentin Tarantino · 1994', 'İç içe geçen suç hikâyeleri.'), ('Dövüş Kulübü', 'David Fincher · 1999', 'Gizli bir dövüş kulübüyle değişen bir hayat.'),
  ('Barbie', 'Greta Gerwig · 2023', "Barbieland'den gerçek dünyaya düşen Barbie."),
 ],
 'oyun': [
  ('Counter-Strike', 'Valve', 'İki takımın kapıştığı efsane nişancı oyunu.'), ('League of Legends', 'Riot Games · 2009', 'Beşer kişilik takımların strateji savaşı.'),
  ('Minecraft', 'Mojang · 2011', 'Bloklardan dünyalar kurduğun yaratıcılık oyunu.'), ('GTA V', 'Rockstar Games · 2013', "Los Santos'ta üç suçlunun hikâyesi."),
  ('The Witcher 3', 'CD Projekt Red · 2015', "Geralt'ın açık dünya macerası."), ('Red Dead Redemption 2', 'Rockstar Games · 2018', "Vahşi Batı'nın son günlerinde bir çete."),
  ('Metin2', 'Ymir Entertainment · 2004', "Türkiye'de kuşakların çevrim içi rol yapma oyunu."), ('Mount & Blade: Warband', 'TaleWorlds · 2010', "Ankara'daki bir stüdyonun ortaçağ savaş oyunu."),
  ('Valorant', 'Riot Games · 2020', 'Yetenekli ajanlarla takım nişancı oyunu.'), ('Fortnite', 'Epic Games · 2017', 'Yüz oyunculu battle royale.'),
  ('PUBG Mobile', 'Tencent · 2018', 'Mobilin en popüler battle royale oyunlarından.'), ('Elden Ring', 'FromSoftware · 2022', 'Zorluğuyla ünlü açık dünya rol yapma oyunu.'),
  ("Baldur's Gate 3", 'Larian Studios · 2023', 'Seçimlerin hikâyeyi değiştirdiği rol yapma oyunu.'), ('Cyberpunk 2077', 'CD Projekt Red · 2020', "Night City'de bilim kurgu macerası."),
  ('God of War Ragnarök', 'Santa Monica Studio · 2022', 'Kratos ve Atreus\'un İskandinav yolculuğu.'), ('EA Sports FC 25', 'EA Sports · 2024', 'FIFA serisinin devamı olan futbol oyunu.'),
  ('Football Manager 2024', 'Sports Interactive · 2023', 'Kulüp yönettiğin menajerlik oyunu.'), ('Clash of Clans', 'Supercell · 2012', 'Köyünü kurup klanınla savaştığın strateji.'),
  ('Brawl Stars', 'Supercell · 2018', 'Kısa ve hızlı maçlı mobil aksiyon.'), ('Age of Empires II', 'Ensemble Studios · 1999', 'Ortaçağ uygarlıklarıyla strateji klasiği.'),
 ],
 'kitap': [
  ('Kürk Mantolu Madonna', 'Sabahattin Ali · 1943', "Raif Efendi'nin Berlin'deki sessiz aşkı."), ('Tutunamayanlar', 'Oğuz Atay · 1972', 'Kalıplara sığamayanların romanı.'),
  ('İnce Memed', 'Yaşar Kemal · 1955', "Çukurova'da ağaya baş kaldıran bir eşkıya."), ('Saatleri Ayarlama Enstitüsü', 'Ahmet Hamdi Tanpınar · 1961', 'Doğu-Batı arasında kalmışlığın ironik portresi.'),
  ('Çalıkuşu', 'Reşat Nuri Güntekin · 1922', "Anadolu'da öğretmenlik yapan Feride."), ('Huzur', 'Ahmet Hamdi Tanpınar · 1949', "İstanbul'da bir aşk ve iç huzursuzluk."),
  ('Masumiyet Müzesi', 'Orhan Pamuk · 2008', "Kemal'in Füsun'a duyduğu takıntılı aşk."), ('Sinekli Bakkal', 'Halide Edib Adıvar · 1936', "Bir İstanbul mahallesinde Rabia'nın hikâyesi."),
  ('Kuyucaklı Yusuf', 'Sabahattin Ali · 1937', 'Yusuf ile Muazzez\'in trajik aşkı.'), ('İçimizdeki Şeytan', 'Sabahattin Ali · 1940', 'Zaaflarını şeytana yükleyen Ömer.'),
  ('Yaprak Dökümü', 'Reşat Nuri Güntekin · 1930', 'Dağılan bir İstanbul ailesi.'), ('Benim Adım Kırmızı', 'Orhan Pamuk · 1998', 'Osmanlı nakkaşları arasında bir cinayet.'),
  ('Kar', 'Orhan Pamuk · 2002', "Karla kapanan Kars'ta siyasi bir roman."), ('Ateşten Gömlek', 'Halide Edib Adıvar · 1922', 'Kurtuluş Savaşı\'nı anlatan ilk romanlardan.'),
  ('Bereketli Topraklar Üzerinde', 'Orhan Kemal · 1954', "Çukurova'ya iş aramaya giden üç köylü."), ('Yer Demir Gök Bakır', 'Yaşar Kemal · 1963', 'Borç ve korku altında ezilen bir köy.'),
  ('Mai ve Siyah', 'Halit Ziya Uşaklıgil · 1897', 'Şair olmak isteyen Ahmet Cemil\'in hayal kırıklıkları.'), ('Aşk-ı Memnu', 'Halit Ziya Uşaklıgil · 1900', 'Bir yalıda geçen yasak aşk.'),
 ],
 'sair': [
  ('Nazım Hikmet', '1902–1963', 'Serbest ölçünün ve toplumcu şiirin büyük ismi.'), ('Orhan Veli', '1914–1950', 'Garip akımıyla şiiri sokağa indiren şair.'),
  ('Cemal Süreya', '1931–1990', "İkinci Yeni'nin aşk ve ironi ustası."), ('Attila İlhan', '1925–2005', 'Melankolik bir İstanbul şairi.'),
  ('Ahmed Arif', '1927–1991', 'Tek kitabıyla kuşakları etkileyen şair.'), ('Yunus Emre', '13.–14. yüzyıl', 'Anadolu Türkçesiyle tasavvufu halka ulaştıran halk şairi.'),
  ('Necip Fazıl Kısakürek', '1904–1983', 'Ölüm, korku ve inanç şairi.'), ('Can Yücel', '1926–1999', 'Argoyu ve mizahı şiire katan şair.'),
  ('Fuzûlî', '16. yüzyıl', 'Aşkı ve acıyı en derin işleyen divan şairi.'), ('Bâkî', '1526–1600', 'Şairlerin sultanı diye anılan divan şairi.'),
  ('Nedîm', '18. yüzyıl', "Lale Devri'nin neşeli sesi."), ('Karacaoğlan', '17. yüzyıl', 'Aşkı ve doğayı yalın söyleyen halk ozanı.'),
  ('Pir Sultan Abdal', '16. yüzyıl', 'Başkaldırının ozanı.'), ('Âşık Veysel', '1894–1973', "Anadolu'nun bilge ozanı."),
  ('Yahya Kemal Beyatlı', '1884–1958', "İstanbul'u eski şiirin musikisiyle yazan şair."), ('Sezai Karakoç', '1933–2021', 'Mistik ve medeniyetçi çizgide İkinci Yeni şairi.'),
  ('Özdemir Asaf', '1923–1981', 'Kısa ve keskin dizelerin şairi.'), ('Turgut Uyar', '1927–1985', "İkinci Yeni'nin kurucu seslerinden."),
  ('Edip Cansever', '1928–1986', 'Uzun şiirlerin İkinci Yeni şairi.'), ('Mehmet Âkif Ersoy', '1873–1936', "İstiklal Marşı'nın ve Safahat'ın şairi."),
 ],
 'sanatci': [
  ('Barış Manço', 'Rock, Anadolu pop', 'Şarkıları ve televizyon programıyla kuşakların sevgilisi.'), ('Cem Karaca', 'Anadolu rock', 'Anadolu rock\'ın güçlü sesi.'),
  ('Sezen Aksu', 'Pop', 'Türk pop müziğinin "minik serçe"si.'), ('Tarkan', 'Pop', 'Dünyada da tanınan Türk pop yıldızı.'),
  ('Zeki Müren', 'Sanat müziği', 'Türk sanat müziğinin "Sanat Güneşi".'), ('Müslüm Gürses', 'Arabesk', 'Arabeskin en sevilen seslerinden.'),
  ('Neşet Ertaş', 'Türkü, bozlak', 'Bozlakların ve bağlamanın ustası.'), ('Ajda Pekkan', 'Pop', 'Türk popunun "Süperstar"ı.'),
  ('Orhan Gencebay', 'Arabesk', 'Arabeskin öncüsü ve bağlama virtüözü.'), ('Ferdi Tayfur', 'Arabesk', 'Şarkıları ve filmleriyle arabeskin efsane ismi.'),
  ('İbrahim Tatlıses', 'Türkü, arabesk', '"İmparator" lakaplı güçlü ses.'), ('Sertab Erener', 'Pop', "2003'te Eurovision'u kazanan şarkıcı."),
  ('Teoman', 'Rock', 'Hüzünlü şarkılarıyla Türk rock\'ının sevilen ismi.'), ('Duman', 'Rock', "İstanbul'un en sevilen rock gruplarından."),
  ('maNga', 'Rock', "2010 Eurovision'da ikinci olan rock grubu."), ('MFÖ', 'Pop', 'Mazhar, Fuat ve Özkan\'dan oluşan efsane grup.'),
  ('Erkin Koray', 'Anadolu rock', "Türkiye'de rock müziğin öncülerinden."), ('Selda Bağcan', 'Türkü, protest', 'Türküleri ve protest şarkılarıyla tanınan sanatçı.'),
  ('Kenan Doğulu', 'Pop', 'Dans pop şarkılarıyla tanınan şarkıcı.'), ('Mabel Matiz', 'Pop', 'Yeni kuşak Türk popunun özgün seslerinden.'),
 ],
 'yemek': [
  ('İskender', 'Bursa', 'Pide üstünde döner, domates sosu ve tereyağı.'), ('Mantı', 'Kayseri', 'Yoğurtlu, kıymalı küçük hamur bohçaları.'),
  ('Lahmacun', 'Güneydoğu', 'İnce hamur üzerinde kıymalı harç.'), ('Karnıyarık', 'Ev yemeği', 'Kıymayla doldurulmuş kızarmış patlıcan.'),
  ('Adana Kebap', 'Adana', 'Zırhla çekilmiş acılı kıymadan şiş kebap.'), ('Hünkâr Beğendi', 'Osmanlı mutfağı', 'Patlıcan beğendi üzerinde et yahnisi.'),
  ('İçli Köfte', 'Güneydoğu', 'Bulgur kabuğunun içinde baharatlı kıyma.'), ('Kuru Fasulye', 'Ev yemeği', 'Pilavın vazgeçilmez eşi.'),
  ('Etli Ekmek', 'Konya', 'Upuzun ince hamur üzerinde kıyma.'), ('Pide', 'Karadeniz', 'Kayık biçimli hamur; kıymalı, kaşarlı, yumurtalı.'),
  ('Döner', 'Her yerde', 'Dikey şişte pişen et; dürüm, ekmek arası, porsiyon.'), ('Çiğ Köfte', 'Şanlıurfa', 'İsotlu, bulgurlu ve bol yoğrulmuş köfte.'),
  ('Hamsi Tava', 'Karadeniz', 'Mısır unuyla kızartılmış hamsi.'), ('Testi Kebabı', 'Kapadokya', 'Toprak testide pişirilip masada kırılan kebap.'),
  ('Tantuni', 'Mersin', 'Sacda pişen ince doğranmış et dürümü.'), ('Kokoreç', 'Sokak lezzeti', 'Kömürde pişen baharatlı kokoreç.'),
  ('Midye Dolma', 'İzmir, sokak lezzeti', 'Baharatlı pilavla doldurulmuş midye.'), ('Menemen', 'Kahvaltı', 'Domates, biber ve yumurta.'),
  ('Ali Nazik', 'Gaziantep', 'Közlenmiş patlıcanlı yoğurt üzerinde et.'), ('Kumpir', 'İstanbul', 'Fırın patatesin içine sınırsız malzeme.'),
 ],
 'tatli': [
  ('Baklava', 'Gaziantep', 'İnce yufka katları, fıstık ve şerbet.'), ('Künefe', 'Hatay', 'Peynirli tel kadayıf, sıcak servis.'),
  ('Sütlaç', 'Sütlü tatlı', 'Fırında üstü kızarmış pirinç muhallebisi.'), ('Kazandibi', 'Sütlü tatlı', 'Dibi yakılmış tavuk göğsü.'),
  ('Tavuk Göğsü', 'Sütlü tatlı', 'İçinde tavuk göğsü teli olan saray tatlısı.'), ('Revani', 'Şerbetli', 'İrmikli, şerbetli yumuşak kek.'),
  ('Aşure', 'Geleneksel', 'Bereketin ve paylaşmanın tatlısı.'), ('Lokma', 'Şerbetli', 'Kızarmış hamur topları, şerbetle.'),
  ('Trileçe', 'Balkan kökenli', 'Üç sütlü, karamelli kek.'), ('Tel Kadayıf', 'Şerbetli', 'Cevizli ya da fıstıklı kıtır kadayıf.'),
  ('Şöbiyet', 'Gaziantep', 'Kaymaklı, fıstıklı üçgen baklava.'), ('Katmer', 'Gaziantep', 'Kaymak ve fıstıklı ince hamur; kahvaltıda yenir.'),
  ('Kemalpaşa', 'Bursa', 'Peynirli hamur topları, şerbetli.'), ('Höşmerim', 'Balıkesir', 'Peynirden yapılan sıcak tatlı.'),
  ('Güllaç', 'Ramazan tatlısı', 'Sütle ıslatılmış ince yapraklar ve gül suyu.'), ('Maraş Dondurması', 'Kahramanmaraş', 'Salepli, sakızlı, uzayan dondurma.'),
  ('Profiterol', 'Pastane klasiği', 'Krema dolu toplar ve çikolata sosu.'), ('Supangle', 'Pastane klasiği', 'Yoğun çikolatalı puding.'),
 ],
}
PALETTE = ['#e0533f', '#4a63e7', '#e9a23b', '#2a9d8f', '#9b5de5', '#d6457f', '#3a9bd9', '#8a6a4f',
           '#5fa83c', '#f07c2a', '#2f4858', '#c0392b', '#16a085', '#b5179e', '#7f8c8d', '#d4a017',
           '#3d5a80', '#ee6c4d', '#6a994e', '#a663cc']
