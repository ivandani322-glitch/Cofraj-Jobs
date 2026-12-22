create table profiles(user_id uuid primary key default auth.uid() references auth.users on delete cascade, data jsonb not null default '{}');
create table companies(id bigint generated always as identity primary key,
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 name text not null check (trim(name)<>''), website text default '', country text default '', city text default '',
 email text default '', phone text default '', contact text default '', notes text default '',
 status text not null default 'Neverificată', source text not null default 'Introdusă manual', found_at timestamptz default now());

create function domains(site text, mail text) returns text[] language sql immutable as $$
 select array_remove(array[
  nullif(regexp_replace(lower(coalesce(site,'')),'^\s*(https?://)?(www\.)?([^/?#:\s]*).*$','\3'),''),
  case when split_part(lower(coalesce(mail,'')),'@',2) in ('','gmail.com','yahoo.com','outlook.com','hotmail.com','icloud.com','gmx.de','web.de')
   then null else split_part(lower(mail),'@',2) end], null) $$;

create function no_duplicate() returns trigger language plpgsql as $$ begin
 if exists(select 1 from companies c where c.user_id=new.user_id and c.id is distinct from new.id
  and (domains(c.website,c.email) && domains(new.website,new.email) or (new.email<>'' and lower(c.email)=lower(new.email))))
 then raise exception 'duplicate' using errcode='23505'; end if; return new; end $$;
create trigger companies_dup before insert or update on companies for each row execute function no_duplicate();

alter table profiles enable row level security;
alter table companies enable row level security;
create policy own on profiles to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy own on companies to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('cv','cv',false,5242880,'{application/pdf}');
create policy own_cv on storage.objects to authenticated
 using (bucket_id='cv' and name=auth.uid()::text||'/cv.pdf') with check (bucket_id='cv' and name=auth.uid()::text||'/cv.pdf');
