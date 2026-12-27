-- =============================================================================
-- Incremental SQL migration: Admin Delete Student Account (ID)
-- Run this once in Supabase Dashboard -> SQL Editor (already included in schema.sql)
-- =============================================================================

-- Admin-only: permanently delete a student login and all cascaded records
-- (credentials, gate passes, payments, laundry, requests, complaints, visitor passes)
create or replace function public.admin_delete_student(
    p_admin_token uuid,
    p_student_id text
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

    delete from public.students
     where id = lower(trim(coalesce(p_student_id, '')));

    get diagnostics v_deleted = row_count;
    return v_deleted > 0;
end;
$$;

revoke all on function public.admin_delete_student(uuid, text) from public;
grant execute on function public.admin_delete_student(uuid, text) to anon, authenticated;

-- Immediately refresh Supabase PostgREST API schema cache
notify pgrst, 'reload schema';
