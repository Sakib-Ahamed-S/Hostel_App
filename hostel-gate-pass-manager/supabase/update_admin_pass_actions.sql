-- =============================================================================
-- Incremental SQL migration: Admin Gate Pass Approve / Cancel / Delete RPCs
-- Run this once in Supabase Dashboard -> SQL Editor (already included in schema.sql)
-- =============================================================================

-- Admin-only: approve, reject, or cancel a gate pass
create or replace function public.admin_update_pass_status(
    p_admin_token uuid,
    p_pass_id text,
    p_status text,
    p_approved_at text default null
)
returns public.gate_passes
language plpgsql
security definer
set search_path = public
as $$
declare
    v_row public.gate_passes;
begin
    perform public.assert_valid_admin_session(p_admin_token);

    if p_status not in ('Pending', 'Approved', 'Rejected', 'Cancelled') then
        raise exception 'Invalid gate pass status: %', p_status using errcode = '22023';
    end if;

    update public.gate_passes
       set status = p_status,
           approved_at = case
               when p_status = 'Approved' then coalesce(nullif(p_approved_at, ''), approved_at, to_char(now(), 'YYYY-MM-DD"T"HH24:MI'))
               else approved_at
           end
     where id = p_pass_id
    returning * into v_row;

    if not found then
        raise exception 'Gate pass not found.' using errcode = 'P0002';
    end if;

    return v_row;
end;
$$;

-- Admin-only: permanently delete / remove a gate pass
create or replace function public.admin_delete_pass(
    p_admin_token uuid,
    p_pass_id text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
    v_deleted integer;
begin
    perform public.assert_valid_admin_session(p_admin_token);

    delete from public.gate_passes where id = p_pass_id;
    get diagnostics v_deleted = row_count;
    return v_deleted > 0;
end;
$$;

revoke all on function public.admin_update_pass_status(uuid, text, text, text) from public;
grant execute on function public.admin_update_pass_status(uuid, text, text, text) to anon, authenticated;

revoke all on function public.admin_delete_pass(uuid, text) from public;
grant execute on function public.admin_delete_pass(uuid, text) to anon, authenticated;

-- Immediately refresh Supabase PostgREST API schema cache
notify pgrst, 'reload schema';
