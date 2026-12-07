-- Le jeu : ce que rapporte une tâche, qui l'a cochée. Prévisionnel plus réaliste.
alter table public.taches add column if not exists gain numeric, add column if not exists fait_par uuid references public.profils(id) on delete set null;
alter table public.previsions add column if not exists impots numeric not null default 0, add column if not exists fixe numeric not null default 0,
  add column if not exists mode text not null default 'part' check (mode in ('part','paliers')), add column if not exists mois numeric not null default 0;

create or replace function prive.coche_tache() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.fait and (tg_op = 'INSERT' or not old.fait) then new.fait_par := coalesce((select auth.uid()), new.fait_par);
  elsif not new.fait then new.fait_par := null;
  elsif tg_op = 'UPDATE' then new.fait_par := old.fait_par;
  end if;
  return new;
end $$;
drop trigger if exists a_coche_tache on public.taches;
create trigger a_coche_tache before insert or update on public.taches for each row execute function prive.coche_tache();

create or replace function prive.garde_tache() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is not null and not prive.tout(prive.page_tache(old.espace, old.type), 2)
     and (to_jsonb(new) - 'fait' - 'fait_le' - 'fait_par' - 'modifie_par' - 'modifie_le') <> (to_jsonb(old) - 'fait' - 'fait_le' - 'fait_par' - 'modifie_par' - 'modifie_le') then
    raise exception 'Tu peux seulement cocher cette tâche.';
  end if;
  return new;
end $$;
