-- Kartlarda "Öne çıkan eserleri" alanı ve uzun görsel atıfları (zaten uygulandı)
alter table public.works add column highlights text check (char_length(highlights) <= 300);
alter table public.works drop constraint works_image_source_check;
alter table public.works add constraint works_image_source_check check (char_length(image_source) <= 200);
alter table public.candidates drop constraint candidates_image_source_check;
alter table public.candidates add constraint candidates_image_source_check check (char_length(image_source) <= 200);
