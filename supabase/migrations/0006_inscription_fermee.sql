-- Pas d'inscription libre : un compte ne peut naître que si le patron vient de l'annoncer (ticket valable 5 minutes).
create table prive.invitations (email text primary key, quand timestamptz not null default now());
create function public.sas_inviter(e text) returns void language sql security definer set search_path = '' as $$
  insert into prive.invitations (email) values (lower(e)) on conflict (email) do update set quand = now()
$$;
revoke all on function public.sas_inviter(text) from public, anon, authenticated;
grant execute on function public.sas_inviter(text) to service_role;
create function prive.refuse_inscription() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from prive.invitations where email = lower(new.email) and quand > now() - interval '5 minutes') then
    raise exception 'Inscription fermée : seul le patron crée les comptes.';
  end if;
  delete from prive.invitations where email = lower(new.email);
  return new;
end $$;
create trigger sas_pas_d_inscription before insert on auth.users for each row execute function prive.refuse_inscription();
grant usage on schema prive to service_role;
