# Handoff Para Integrar `Selo & Protocolo` Ao Supabase

## Projeto
- Nome do site: `Selo & Protocolo`
- URL publicada: `https://selo-e-protocolo.netlify.app`
- Arquivo principal do frontend:
  - `C:\Users\jfcar\Documents\Codex\2026-04-19-files-mentioned-by-the-user-contratosdoc\recibos-requerimentos-site\index.html`
- Logo usada no recibo:
  - `C:\Users\jfcar\Documents\Codex\2026-04-19-files-mentioned-by-the-user-contratosdoc\recibos-requerimentos-site\assets\logo-jf.jpg`

## Objetivo Da Integração
Fazer o site deixar de salvar dados só no navegador e passar a usar Supabase para que:
- os mesmos modelos apareçam em todos os PCs
- o histórico apareça em todos os PCs
- rascunhos e preferências de formatação possam ser sincronizados
- cada usuário tenha sua conta e veja seus próprios dados

## Estado Atual
Hoje o site funciona 100% em frontend puro e usa `localStorage`.

Chaves locais atuais no código:
- `aeStudio.office`
- `aeStudio.styles`
- `aeStudio.receipt`
- `aeStudio.request`
- `aeStudio.templates`
- `aeStudio.history`

Pontos no arquivo onde isso aparece:
- storage keys perto da linha `956`
- `localStorage.getItem` perto da linha `1050`
- `localStorage.setItem` perto da linha `1059`

## Fluxos Existentes No Site
### 1. Recibo
Campos principais:
- `r-name`
- `r-doc`
- `r-city`
- `r-amount`
- `r-discount`
- `r-method`
- `r-service`
- `r-date`
- `r-protocol`
- `r-signer`
- `r-role`
- `r-notes`

### 2. Requerimento
Campos principais:
- `q-destination`
- `q-name`
- `q-doc`
- `q-reference`
- `q-city`
- `q-date`
- `q-subject`
- `q-body`
- `q-signer`
- `q-role`
- `q-notes`

### 3. Configuração institucional
Campos principais:
- `office-name`
- `office-subtitle`
- `office-city`
- `office-state`
- `office-footer`

### 4. Formatação
Campos principais:
- `doc-preset`
- `doc-font`
- `doc-size`
- `doc-line-height`
- `doc-indent`
- `doc-spacing`

### 5. Recursos que salvam dados
- modelos
- histórico
- preferências institucionais
- preferências de formatação
- rascunho de recibo
- rascunho de requerimento

## Estrutura Sugerida No Supabase
### Auth
Usar `supabase.auth` com login por e-mail e senha.

### Tabelas
#### `profiles`
Guardar dados básicos do usuário.

Campos sugeridos:
- `id uuid primary key references auth.users(id) on delete cascade`
- `full_name text`
- `created_at timestamptz default now()`
- `updated_at timestamptz default now()`

#### `document_settings`
Guardar identidade visual e formatação por usuário.

Campos sugeridos:
- `id uuid primary key default gen_random_uuid()`
- `user_id uuid not null references auth.users(id) on delete cascade`
- `office jsonb not null default '{}'::jsonb`
- `styles jsonb not null default '{}'::jsonb`
- `created_at timestamptz default now()`
- `updated_at timestamptz default now()`

Observação:
- `office` pode guardar `name`, `subtitle`, `city`, `state`, `footer`
- `styles` pode guardar `preset`, `font`, `size`, `lineHeight`, `indent`, `spacing`

#### `document_templates`
Guardar modelos de recibo e requerimento.

Campos sugeridos:
- `id uuid primary key default gen_random_uuid()`
- `user_id uuid not null references auth.users(id) on delete cascade`
- `kind text not null check (kind in ('receipt','request'))`
- `name text not null`
- `data jsonb not null default '{}'::jsonb`
- `created_at timestamptz default now()`
- `updated_at timestamptz default now()`

#### `document_history`
Guardar documentos salvos no histórico.

Campos sugeridos:
- `id uuid primary key default gen_random_uuid()`
- `user_id uuid not null references auth.users(id) on delete cascade`
- `kind text not null check (kind in ('receipt','request'))`
- `title text not null`
- `data jsonb not null default '{}'::jsonb`
- `created_at timestamptz default now()`

#### `document_drafts`
Guardar rascunhos atuais do usuário.

Campos sugeridos:
- `id uuid primary key default gen_random_uuid()`
- `user_id uuid not null references auth.users(id) on delete cascade`
- `kind text not null check (kind in ('receipt','request'))`
- `data jsonb not null default '{}'::jsonb`
- `updated_at timestamptz default now()`
- unique `(user_id, kind)`

## SQL Sugerido
```sql
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.document_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  office jsonb not null default '{}'::jsonb,
  styles jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

create table if not exists public.document_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('receipt','request')),
  name text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.document_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('receipt','request')),
  title text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.document_drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('receipt','request')),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  unique (user_id, kind)
);

alter table public.profiles enable row level security;
alter table public.document_settings enable row level security;
alter table public.document_templates enable row level security;
alter table public.document_history enable row level security;
alter table public.document_drafts enable row level security;

create policy "profiles_select_own"
on public.profiles for select
to authenticated
using (auth.uid() = id);

create policy "profiles_insert_own"
on public.profiles for insert
to authenticated
with check (auth.uid() = id);

create policy "profiles_update_own"
on public.profiles for update
to authenticated
using (auth.uid() = id);

create policy "settings_all_own"
on public.document_settings for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "templates_all_own"
on public.document_templates for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "history_all_own"
on public.document_history for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "drafts_all_own"
on public.document_drafts for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
```

## O Que O Claude Deve Fazer No Frontend
### 1. Adicionar cliente Supabase
No `index.html`, incluir o script CDN do Supabase no `<head>`:
```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
```

### 2. Criar configuração
Adicionar algo como:
```js
const SUPABASE_URL = "SUA_URL";
const SUPABASE_ANON_KEY = "SUA_ANON_KEY";
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
```

### 3. Criar autenticação
Adicionar tela ou modal de:
- login
- cadastro
- logout

### 4. Trocar o armazenamento local
Substituir gradualmente:
- `templates` -> `document_templates`
- `history` -> `document_history`
- `office` e `styles` -> `document_settings`
- `receipt` e `request` -> `document_drafts`

### 5. Manter fallback local
Se não estiver logado:
- continuar usando `localStorage`

Se estiver logado:
- usar Supabase
- opcionalmente migrar dados locais para a nuvem na primeira vez

## Funções Do Código Que Precisam Ser Adaptadas
No `index.html`, revisar principalmente:
- `loadState`
- `saveState`
- `fillInputs`
- `handleOfficeChange`
- `updateDraft`
- `saveCurrentTemplate`
- `applyTemplate`
- `deleteTemplate`
- `saveCurrentHistory`
- `loadHistoryItem`
- `deleteHistoryItem`
- `resetCurrentForm`
- `init`

## Comportamento Esperado Depois Da Integração
- usuário faz login
- o site carrega configurações, modelos, histórico e rascunhos do banco
- ao salvar modelo, salva no Supabase
- ao salvar histórico, salva no Supabase
- ao editar cabeçalho/rodapé/formatação, salva no Supabase
- ao abrir em outro PC com a mesma conta, os dados aparecem iguais

## Arquivos Do Projeto
### Necessários
- `C:\Users\jfcar\Documents\Codex\2026-04-19-files-mentioned-by-the-user-contratosdoc\recibos-requerimentos-site\index.html`
- `C:\Users\jfcar\Documents\Codex\2026-04-19-files-mentioned-by-the-user-contratosdoc\recibos-requerimentos-site\assets\logo-jf.jpg`
- `C:\Users\jfcar\Documents\Codex\2026-04-19-files-mentioned-by-the-user-contratosdoc\netlify.toml`

### Não necessários para a integração
- `check.js`

## Observações Importantes
- Hoje o site já está online no Netlify
- O frontend é estático
- Não precisa backend próprio para a primeira versão com Supabase
- A marca d'água do recibo já está pronta no frontend
- O modo de impressão já está separado em janela limpa

## Resultado Final Desejado
Transformar o `Selo & Protocolo` de um app local por navegador em um app com login e banco online, sincronizando:
- modelos
- histórico
- rascunhos
- configuração institucional
- preferências de formatação
