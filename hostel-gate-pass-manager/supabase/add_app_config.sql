-- =============================================================================
-- Incremental SQL migration: Mandatory / Optional App Update Popup (app_config)
-- Run this once in Supabase Dashboard -> SQL Editor (already included in schema.sql)
-- =============================================================================

create table if not exists public.app_config (
    id text primary key default 'android',
    min_version_code integer not null default 1 check (min_version_code >= 1),
    latest_version_code integer not null default 1 check (latest_version_code >= 1),
    latest_version_name text not null default '1.1.4',
    download_url text not null default 'https://github.com/Sakib-Ahamed-S/Hostel_App/releases/latest',
    update_message text not null default 'A new version of My Poshtell is available. Please update to continue.',
    updated_at timestamptz not null default now(),
    constraint app_config_latest_gte_min check (latest_version_code >= min_version_code)
);

drop trigger if exists trg_app_config_updated_at on public.app_config;
create trigger trg_app_config_updated_at
    before update on public.app_config
    for each row execute function public.set_updated_at();

alter table public.app_config enable row level security;

drop policy if exists "app_config_select_all" on public.app_config;
create policy "app_config_select_all"
    on public.app_config for select
    to anon, authenticated
    using (true);

grant select on table public.app_config to anon, authenticated;

-- Admin-only: push mandatory or optional update settings live to all APKs
create or replace function public.admin_update_app_config(
    p_admin_token uuid,
    p_min_version_code integer,
    p_latest_version_code integer,
    p_latest_version_name text,
    p_download_url text,
    p_update_message text
)
returns public.app_config
language plpgsql
security definer
set search_path = public
as $$
declare
    v_row public.app_config;
    v_min integer := greatest(1, coalesce(p_min_version_code, 1));
    v_latest integer := greatest(v_min, coalesce(p_latest_version_code, v_min));
    v_url text := trim(coalesce(p_download_url, ''));
begin
    perform public.assert_valid_admin_session(p_admin_token);

    if v_url = '' or (v_url not like 'https://%' and v_url not like 'http://%') then
        raise exception 'Download URL must start with https:// or http://' using errcode = '22023';
    end if;

    insert into public.app_config (
        id,
        min_version_code,
        latest_version_code,
        latest_version_name,
        download_url,
        update_message
    ) values (
        'android',
        v_min,
        v_latest,
        coalesce(nullif(trim(p_latest_version_name), ''), '1.1.4'),
        v_url,
        coalesce(nullif(trim(p_update_message), ''), 'A new version of My Poshtell is available. Please update to continue.')
    )
    on conflict (id) do update set
        min_version_code = excluded.min_version_code,
        latest_version_code = excluded.latest_version_code,
        latest_version_name = excluded.latest_version_name,
        download_url = excluded.download_url,
        update_message = excluded.update_message
    returning * into v_row;

    return v_row;
end;
$$;

revoke all on function public.admin_update_app_config(uuid, integer, integer, text, text, text) from public;
grant execute on function public.admin_update_app_config(uuid, integer, integer, text, text, text) to anon, authenticated;

-- Enable live Realtime pushes for instant update popups
do $$
begin
    if not exists (
        select 1
          from pg_publication_tables
         where pubname = 'supabase_realtime'
           and schemaname = 'public'
           and tablename = 'app_config'
    ) then
        alter publication supabase_realtime add table public.app_config;
    end if;
end;
$$;

-- Safe default row (min_version_code = 1 prevents accidental lockout)
insert into public.app_config (
    id, min_version_code, latest_version_code, latest_version_name, download_url, update_message
) values (
    'android',
    1,
    6,
    '1.1.4',
    'https://github.com/Sakib-Ahamed-S/Hostel_App/releases/latest',
    'A new version of My Poshtell is available. Please update to get the latest features and fixes.'
)
on conflict (id) do nothing;

notify pgrst, 'reload schema';
