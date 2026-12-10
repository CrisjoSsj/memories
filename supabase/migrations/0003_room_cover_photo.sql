-- The host can upload a photo of the honoree; it replaces the occasion photo everywhere.
alter table public.rooms add column cover_path text;
