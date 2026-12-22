-- =============================================================================
-- Incremental SQL migration: Per-student Auto-Approve Gate Passes
-- Run this once in Supabase Dashboard -> SQL Editor (already included in schema.sql)
-- =============================================================================

alter table public.students
    add column if not exists auto_approve boolean not null default false;

-- Admin-only: enable or disable automatic gate pass approval for a student
create or replace function public.admin_set_student_auto_approve(
    p_admin_token uuid,
    p_student_id text,
    p_auto_approve boolean
)
returns public.students
language plpgsql
security definer
set search_path = public
as $$
declare
    v_row public.students;
begin
    perform public.assert_valid_admin_session(p_admin_token);

    update public.students
       set auto_approve = coalesce(p_auto_approve, false)
     where id = lower(trim(coalesce(p_student_id, '')))
    returning * into v_row;

    if not found then
        raise exception 'Student account not found.' using errcode = 'P0002';
    end if;

    return v_row;
end;
$$;

-- Update admin_save_student so creating a login can set auto_approve immediately
-- (and password resets preserve the existing auto_approve value when omitted)
create or replace function public.admin_save_student(
    p_admin_token uuid,
    p_student jsonb,
    p_password text default null
)
returns public.students
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
    v_username text;
    v_id text;
    v_exists boolean;
    v_row public.students;
begin
    perform public.assert_valid_admin_session(p_admin_token);

    v_username := trim(coalesce(p_student->>'username', ''));
    v_id := lower(trim(coalesce(nullif(p_student->>'id', ''), v_username)));

    if v_id = '' or v_username = '' then
        raise exception 'Username is required.' using errcode = '22023';
    end if;

    select exists (select 1 from public.students where id = v_id) into v_exists;

    if not v_exists and (p_password is null or length(p_password) < 4) then
        raise exception 'Use a password at least 4 characters long.' using errcode = '22023';
    end if;

    if p_password is not null and p_password <> '' and length(p_password) < 4 then
        raise exception 'Use a password at least 4 characters long.' using errcode = '22023';
    end if;

    insert into public.students (
        id, username, name, tower, room, bed, phone, usn, course,
        gender, blood_group, dob, email, aadhaar_number,
        parent_name, parent_mobile, parent_email, local_guardian,
        emergency_contact, address, agreement_start, agreement_end,
        move_in_date, move_out_date, photo_data_url, auto_approve
    ) values (
        v_id,
        v_username,
        coalesce(p_student->>'name', ''),
        coalesce(p_student->>'tower', ''),
        coalesce(p_student->>'room', ''),
        coalesce(p_student->>'bed', ''),
        coalesce(p_student->>'phone', ''),
        coalesce(p_student->>'usn', ''),
        coalesce(p_student->>'course', ''),
        coalesce(p_student->>'gender', ''),
        coalesce(p_student->>'bloodGroup', ''),
        coalesce(p_student->>'dob', ''),
        coalesce(p_student->>'email', ''),
        coalesce(p_student->>'aadhaarNumber', ''),
        coalesce(p_student->>'parentName', ''),
        coalesce(p_student->>'parentMobile', ''),
        coalesce(p_student->>'parentEmail', ''),
        coalesce(p_student->>'localGuardian', ''),
        coalesce(p_student->>'emergencyContact', ''),
        coalesce(p_student->>'address', ''),
        coalesce(p_student->>'agreementStart', ''),
        coalesce(p_student->>'agreementEnd', ''),
        coalesce(p_student->>'moveInDate', ''),
        coalesce(p_student->>'moveOutDate', ''),
        coalesce(p_student->>'photoDataUrl', ''),
        coalesce((p_student->>'autoApprove')::boolean, false)
    )
    on conflict (id) do update set
        username = excluded.username,
        name = excluded.name,
        tower = excluded.tower,
        room = excluded.room,
        bed = excluded.bed,
        phone = excluded.phone,
        usn = excluded.usn,
        course = excluded.course,
        gender = excluded.gender,
        blood_group = excluded.blood_group,
        dob = excluded.dob,
        email = excluded.email,
        aadhaar_number = excluded.aadhaar_number,
        parent_name = excluded.parent_name,
        parent_mobile = excluded.parent_mobile,
        parent_email = excluded.parent_email,
        local_guardian = excluded.local_guardian,
        emergency_contact = excluded.emergency_contact,
        address = excluded.address,
        agreement_start = excluded.agreement_start,
        agreement_end = excluded.agreement_end,
        move_in_date = excluded.move_in_date,
        move_out_date = excluded.move_out_date,
        photo_data_url = excluded.photo_data_url,
        auto_approve = case
            when p_student ? 'autoApprove' then coalesce((p_student->>'autoApprove')::boolean, false)
            else public.students.auto_approve
        end
    returning * into v_row;

    if p_password is not null and p_password <> '' then
        insert into public.student_credentials (student_id, username, password_hash)
        values (v_id, v_username, crypt(p_password, gen_salt('bf')))
        on conflict (student_id) do update set
            username = excluded.username,
            password_hash = excluded.password_hash;
    else
        update public.student_credentials
           set username = v_username
         where student_id = v_id;
    end if;

    return v_row;
end;
$$;

revoke all on function public.admin_set_student_auto_approve(uuid, text, boolean) from public;
grant execute on function public.admin_set_student_auto_approve(uuid, text, boolean) to anon, authenticated;

revoke all on function public.admin_save_student(uuid, jsonb, text) from public;
grant execute on function public.admin_save_student(uuid, jsonb, text) to anon, authenticated;

-- Immediately refresh Supabase PostgREST API schema cache
notify pgrst, 'reload schema';
