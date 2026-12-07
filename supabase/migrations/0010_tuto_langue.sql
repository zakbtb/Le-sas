-- Tuto de première connexion et langue choisie par chaque compte.
alter table public.profils add column if not exists langue text not null default 'fr' check (langue in ('fr','en','ar','es','pt','tr')), add column if not exists tuto_vu boolean not null default false;
create or replace function public.mon_reglage(p_langue text default null, p_tuto boolean default null) returns void language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then raise exception 'Connecte-toi.'; end if;
  update public.profils set langue = coalesce(p_langue, langue), tuto_vu = coalesce(p_tuto, tuto_vu) where id = (select auth.uid()) and actif;
end $$;
revoke all on function public.mon_reglage(text, boolean) from public, anon;
grant execute on function public.mon_reglage(text, boolean) to authenticated;
