-- Guests can send a short video; the same bucket now accepts clips up to 50 MB.
alter table public.messages add column video_path text;

update storage.buckets
set file_size_limit = 52428800,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/heic',
                               'video/mp4', 'video/webm', 'video/quicktime']
where id = 'photos';
