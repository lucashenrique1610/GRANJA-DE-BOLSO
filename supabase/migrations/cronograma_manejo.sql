alter table public.animais
  add column if not exists arrival_date date,
  add column if not exists creation_system text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'animais_creation_system_check'
      and conrelid = 'public.animais'::regclass
  ) then
    alter table public.animais
      add constraint animais_creation_system_check
      check (creation_system is null or creation_system in ('caipira', 'intensivo', 'pastagem', 'misto'));
  end if;
end;
$$;

create table if not exists public.management_schedule_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  granja_id uuid not null references public.granjas(id) on delete cascade,
  name text not null,
  description text not null default '',
  purpose text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint management_schedule_templates_name_check check (length(btrim(name)) > 0)
);

create table if not exists public.management_schedule_template_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  granja_id uuid not null references public.granjas(id) on delete cascade,
  template_id uuid not null references public.management_schedule_templates(id) on delete cascade,
  title text not null,
  description text not null default '',
  category text not null,
  phase text not null,
  age_days integer not null default 0,
  priority text not null default 'media',
  source text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint management_schedule_template_items_title_check check (length(btrim(title)) > 0),
  constraint management_schedule_template_items_category_check check (
    category in ('alimentacao','agua','vacinacao','sanidade','pesagem','biosseguridade','limpeza','ambiancia','instalacoes','manejo_geral','pre_postura','postura','personalizada')
  ),
  constraint management_schedule_template_items_phase_check check (
    phase in ('recepcao','inicial','crescimento','recria','pre_postura','postura')
  ),
  constraint management_schedule_template_items_priority_check check (
    priority in ('baixa','media','alta','urgente')
  ),
  constraint management_schedule_template_items_age_check check (age_days >= 0)
);

create table if not exists public.scheduled_activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  granja_id uuid not null references public.granjas(id) on delete cascade,
  animal_id uuid not null references public.animais(id) on delete cascade,
  template_id uuid references public.management_schedule_templates(id) on delete set null,
  template_item_id uuid references public.management_schedule_template_items(id) on delete set null,
  title text not null,
  description text not null default '',
  category text not null,
  scheduled_date date not null,
  scheduled_age_days integer not null,
  priority text not null default 'media',
  status text not null default 'pendente',
  completed_at timestamptz,
  notes text not null default '',
  responsible_professional_id uuid references public.profissionais_saude(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint scheduled_activities_title_check check (length(btrim(title)) > 0),
  constraint scheduled_activities_category_check check (
    category in ('alimentacao','agua','vacinacao','sanidade','pesagem','biosseguridade','limpeza','ambiancia','instalacoes','manejo_geral','pre_postura','postura','personalizada')
  ),
  constraint scheduled_activities_priority_check check (
    priority in ('baixa','media','alta','urgente')
  ),
  constraint scheduled_activities_status_check check (
    status in ('pendente','realizada','atrasada','cancelada')
  ),
  constraint scheduled_activities_age_check check (scheduled_age_days >= 0),
  constraint scheduled_activities_completion_check check (
    (status = 'realizada' and completed_at is not null)
    or (status <> 'realizada')
  )
);

create index if not exists idx_schedule_templates_granja on public.management_schedule_templates(granja_id, updated_at desc);
create index if not exists idx_schedule_template_items_template on public.management_schedule_template_items(template_id, age_days);
create index if not exists idx_scheduled_activities_animal_date on public.scheduled_activities(animal_id, scheduled_date);
create index if not exists idx_scheduled_activities_granja_status on public.scheduled_activities(granja_id, status, scheduled_date);

create or replace function public.validate_schedule_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_animal_user_id uuid;
  v_animal_granja_id uuid;
begin
  if new.user_id <> auth.uid() then
    raise exception 'Usuário da atividade não corresponde à sessão atual.' using errcode = '42501';
  end if;

  select user_id, granja_id
  into v_animal_user_id, v_animal_granja_id
  from public.animais
  where id = new.animal_id;

  if v_animal_user_id is null or v_animal_granja_id is null then
    raise exception 'Lote inválido.' using errcode = 'P0002';
  end if;
  if v_animal_user_id <> new.user_id or v_animal_granja_id <> new.granja_id then
    raise exception 'Lote pertence a outro usuário ou granja.' using errcode = '42501';
  end if;

  if new.template_id is not null then
    if not exists (
      select 1
      from public.management_schedule_templates
      where id = new.template_id
        and user_id = new.user_id
        and granja_id = new.granja_id
    ) then
      raise exception 'Modelo pertence a outro usuário ou granja.' using errcode = '42501';
    end if;
  end if;

  if new.template_item_id is not null then
    if not exists (
      select 1
      from public.management_schedule_template_items
      where id = new.template_item_id
        and user_id = new.user_id
        and granja_id = new.granja_id
        and (new.template_id is null or template_id = new.template_id)
    ) then
      raise exception 'Item do modelo pertence a outro usuário, granja ou modelo.' using errcode = '42501';
    end if;
  end if;

  if new.responsible_professional_id is not null then
    if not exists (
      select 1
      from public.profissionais_saude
      where id = new.responsible_professional_id
        and user_id = new.user_id
        and granja_id = new.granja_id
    ) then
      raise exception 'Profissional pertence a outro usuário ou granja.' using errcode = '42501';
    end if;
  end if;

  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_validate_scheduled_activity_owner on public.scheduled_activities;
create trigger trg_validate_scheduled_activity_owner
before insert or update on public.scheduled_activities
for each row execute function public.validate_schedule_owner();

create or replace function public.validate_schedule_template_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_template_user_id uuid;
  v_template_granja_id uuid;
begin
  if new.user_id <> auth.uid() then
    raise exception 'Usuário do modelo não corresponde à sessão atual.' using errcode = '42501';
  end if;

  select user_id, granja_id
  into v_template_user_id, v_template_granja_id
  from public.management_schedule_templates
  where id = new.template_id;

  if v_template_user_id is null
    or v_template_granja_id is null
    or v_template_user_id <> new.user_id
    or v_template_granja_id <> new.granja_id then
    raise exception 'Modelo pertence a outro usuário ou granja.' using errcode = '42501';
  end if;

  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_validate_schedule_template_item_owner on public.management_schedule_template_items;
create trigger trg_validate_schedule_template_item_owner
before insert or update on public.management_schedule_template_items
for each row execute function public.validate_schedule_template_owner();

alter table public.management_schedule_templates enable row level security;
alter table public.management_schedule_template_items enable row level security;
alter table public.scheduled_activities enable row level security;

drop policy if exists management_schedule_templates_owner on public.management_schedule_templates;
create policy management_schedule_templates_owner
on public.management_schedule_templates for all to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists management_schedule_template_items_owner on public.management_schedule_template_items;
create policy management_schedule_template_items_owner
on public.management_schedule_template_items for all to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists scheduled_activities_owner on public.scheduled_activities;
create policy scheduled_activities_owner
on public.scheduled_activities for all to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

grant select, insert, update, delete on public.management_schedule_templates to authenticated;
grant select, insert, update, delete on public.management_schedule_template_items to authenticated;
grant select, insert, update, delete on public.scheduled_activities to authenticated;
