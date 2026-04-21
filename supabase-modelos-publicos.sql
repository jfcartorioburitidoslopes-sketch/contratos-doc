create table if not exists public.modelos_publicos (
  id text primary key,
  nome text not null,
  tipo_base text not null default 'cv',
  titulo text not null default '',
  subtitulo text not null default '',
  corpo_extra text not null default '',
  clausulas jsonb not null default '[]'::jsonb,
  valores_padrao jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users(id) on delete set null,
  author_name text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.modelos_publicos enable row level security;

grant select on public.modelos_publicos to anon, authenticated;
grant insert, update, delete on public.modelos_publicos to authenticated;

drop policy if exists "modelos_publicos_select_all" on public.modelos_publicos;
create policy "modelos_publicos_select_all"
on public.modelos_publicos
for select
using (true);

drop policy if exists "modelos_publicos_insert_own" on public.modelos_publicos;
create policy "modelos_publicos_insert_own"
on public.modelos_publicos
for insert
to authenticated
with check (auth.uid() = created_by);

drop policy if exists "modelos_publicos_update_own" on public.modelos_publicos;
create policy "modelos_publicos_update_own"
on public.modelos_publicos
for update
to authenticated
using (auth.uid() = created_by)
with check (auth.uid() = created_by);

drop policy if exists "modelos_publicos_delete_own" on public.modelos_publicos;
create policy "modelos_publicos_delete_own"
on public.modelos_publicos
for delete
to authenticated
using (auth.uid() = created_by);
