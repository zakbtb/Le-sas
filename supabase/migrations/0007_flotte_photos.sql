-- Photo et plaque de chaque véhicule. Les photos vont dans un rangement privé.
alter table public.vehicules add column if not exists photo text not null default '', add column if not exists plaque text not null default '';
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('flotte','flotte',false,3145728,array['image/jpeg','image/png','image/webp']) on conflict (id) do nothing;
create policy "flotte voir" on storage.objects for select to authenticated using (bucket_id='flotte' and (select prive.acces('location-flotte',1)));
create policy "flotte ajouter" on storage.objects for insert to authenticated with check (bucket_id='flotte' and (select prive.tout('location-flotte',2)));
create policy "flotte modifier" on storage.objects for update to authenticated using (bucket_id='flotte' and (select prive.tout('location-flotte',2))) with check (bucket_id='flotte' and (select prive.tout('location-flotte',2)));
create policy "flotte supprimer" on storage.objects for delete to authenticated using (bucket_id='flotte' and (select prive.tout('location-flotte',2)));
