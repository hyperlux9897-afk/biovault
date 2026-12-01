-- BioVault Supabase schema
-- Paste into Supabase SQL Editor. Uses email/password or magic-link auth.
-- Data is scoped by workspace_id; users join workspaces via workspace_members.

create extension if not exists pgcrypto;

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  lab_code text not null unique,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  workspace_id uuid references public.workspaces(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  role text not null default 'member',
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

create table if not exists public.freezers (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.racks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  freezer_id uuid not null references public.freezers(id) on delete cascade,
  name text not null,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.boxes (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  rack_id uuid not null references public.racks(id) on delete cascade,
  name text not null,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.samples (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  box_id uuid not null references public.boxes(id) on delete cascade,
  coordinate text not null check (coordinate ~ '^[A-I][1-9]$'),
  name text not null,
  type text not null,
  passage_or_concentration text default '',
  volume text default '',
  owner text default '',
  date_stored date,
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (box_id, coordinate)
);

create or replace function public.is_workspace_member(ws uuid)
returns boolean language sql stable as $$
  select exists(select 1 from public.workspace_members m where m.workspace_id = ws and m.user_id = auth.uid());
$$;

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.freezers enable row level security;
alter table public.racks enable row level security;
alter table public.boxes enable row level security;
alter table public.samples enable row level security;

-- Workspaces: members can read; authenticated users can create and join by lab code via RPC/helper.
create policy "workspace read member" on public.workspaces for select using (public.is_workspace_member(id));
create policy "workspace insert auth" on public.workspaces for insert to authenticated with check (created_by = auth.uid());
create policy "workspace update member" on public.workspaces for update using (public.is_workspace_member(id));

create policy "members read own" on public.workspace_members for select using (user_id = auth.uid() or public.is_workspace_member(workspace_id));
create policy "members insert self" on public.workspace_members for insert to authenticated with check (user_id = auth.uid());
create policy "members delete self" on public.workspace_members for delete using (user_id = auth.uid());

create policy "freezers member all" on public.freezers for all using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id));
create policy "racks member all" on public.racks for all using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id));
create policy "boxes member all" on public.boxes for all using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id));
create policy "samples member all" on public.samples for all using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id));

-- Helper to join workspace by lab code
create or replace function public.join_workspace_by_code(code text)
returns uuid language plpgsql security definer as $$
declare ws uuid;
begin
  select id into ws from public.workspaces where lab_code = code;
  if ws is null then raise exception 'Invalid lab code'; end if;
  insert into public.workspace_members(workspace_id, user_id) values (ws, auth.uid()) on conflict do nothing;
  return ws;
end; $$;

grant execute on function public.join_workspace_by_code(text) to authenticated;

-- Realtime
alter publication supabase_realtime add table public.freezers, public.racks, public.boxes, public.samples;
