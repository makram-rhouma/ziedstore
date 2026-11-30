-- =====================================================================
-- Zied Store — migration 6 : gestion des comptes admin depuis l'admin
-- (les e-mails sont dans auth.users, non exposé à l'API)
-- =====================================================================

-- Liste des comptes (admin uniquement)
create or replace function public.admin_comptes()
returns table (id uuid, email text, full_name text, role text, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Accès refusé'; end if;
  return query
    select u.id, u.email::text, p.full_name, p.role, u.created_at
      from auth.users u join public.profiles p on p.id = u.id
     order by (p.role = 'admin') desc, u.created_at desc
     limit 500;
end $$;
grant execute on function public.admin_comptes() to authenticated;

-- Donner / retirer le rôle admin par e-mail (on ne peut pas se retirer soi-même)
create or replace function public.admin_definir_role(p_email text, p_role text)
returns void language plpgsql security definer set search_path = public as $$
declare v uuid;
begin
  if not public.is_admin() then raise exception 'Accès refusé'; end if;
  if p_role not in ('admin','customer') then raise exception 'Rôle invalide'; end if;
  select id into v from auth.users where lower(email) = lower(trim(p_email));
  if v is null then raise exception 'Aucun compte avec cet e-mail : la personne doit d''abord s''inscrire.'; end if;
  if v = auth.uid() and p_role <> 'admin' then raise exception 'Vous ne pouvez pas retirer vos propres droits.'; end if;
  update public.profiles set role = p_role where id = v;
end $$;
grant execute on function public.admin_definir_role(text, text) to authenticated;
