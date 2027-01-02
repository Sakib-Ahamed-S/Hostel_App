-- =============================================================================
-- My Poshtell — v1.1.6 Migration (Room Details, Notices, SOS Alerts)
-- =============================================================================
-- Run this once in Supabase SQL Editor (safe to re-run):
--   Dashboard -> SQL Editor -> New query -> Paste -> Run
--
-- Adds:
--   1. sharing_tier, warden_name, warden_phone columns on public.students
--   2. public.manual_roommates table (manual roommates added by admin or student)
--   3. public.notices table (NO demo notices inserted — empty by default!)
--   4. public.sos_alerts table (logs real SOS emergency presses)
--   5. Updated admin_save_student RPC to save sharing_tier/warden_name/warden_phone
--   6. admin_save_notice & admin_delete_notice RPCs
-- =============================================================================

-- 1. Optional room sharing & warden assignment fields on students
alter table public.students
    add column if not exists sharing_tier text not null default '',
    add column if not exists warden_name text not null default '',
    add column if not exists warden_phone text not null default '';

-- 2. Manual roommates (added by admin or by a student in Room Details)
create table if not exists public.manual_roommates (
    id text primary key,
    owner_student_id text not null references public.students (id) on delete cascade,
    tower text not null default '',
    room text not null default '',
    name text not null,
    bed text not null default '',
    phone text not null default '',
    course text not null default '',
    added_by text not null default 'student' check (added_by in ('admin', 'student')),
    created_at timestamptz not null default now()
);

create index if not exists manual_roommates_owner_idx
    on public.manual_roommates (owner_student_id);

alter table public.manual_roommates enable row level security;

drop policy if exists "manual_roommates_anon_all" on public.manual_roommates;
create policy "manual_roommates_anon_all"
    on public.manual_roommates
    for all
    using (true)
    with check (true);

-- 3. Notices (managed by admin; ZERO demo notices by default)
create table if not exists public.notices (
    id text primary key,
    title text not null,
    body text not null,
    category text not null default 'General' check (
        category in ('General', 'Urgent', 'Maintenance', 'Event', 'Mess')
    ),
    pinned boolean not null default false,
    created_at text not null default (to_char(now() at time zone 'Asia/Kolkata', 'YYYY-MM-DD"T"HH24:MI'))
);

alter table public.notices enable row level security;

drop policy if exists "notices_anon_read" on public.notices;
create policy "notices_anon_read"
    on public.notices
    for select
    using (true);

-- Admin RPC: create/update a notice
create or replace function public.admin_save_notice(
    p_admin_token uuid,
    p_notice jsonb
)
returns public.notices
language plpgsql
security definer
set search_path = public
as $$
declare
    v_row public.notices;
begin
    perform public.assert_valid_admin_session(p_admin_token);

    insert into public.notices (id, title, body, category, pinned, created_at)
    values (
        coalesce(nullif(trim(p_notice->>'id'), ''), 'notice-' || (extract(epoch from now()) * 1000)::bigint::text),
        trim(coalesce(p_notice->>'title', '')),
        trim(coalesce(p_notice->>'body', '')),
        coalesce(nullif(p_notice->>'category', ''), 'General'),
        coalesce((p_notice->>'pinned')::boolean, false),
        coalesce(nullif(p_notice->>'createdAt', ''), to_char(now() at time zone 'Asia/Kolkata', 'YYYY-MM-DD"T"HH24:MI'))
    )
    on conflict (id) do update set
        title = excluded.title,
        body = excluded.body,
        category = excluded.category,
        pinned = excluded.pinned
    returning * into v_row;

    return v_row;
end;
$$;

-- Admin RPC: delete a notice
create or replace function public.admin_delete_notice(
    p_admin_token uuid,
    p_notice_id text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
    perform public.assert_valid_admin_session(p_admin_token);
    delete from public.notices where id = p_notice_id;
end;
$$;

grant execute on function public.admin_save_notice(uuid, jsonb) to anon, authenticated;
grant execute on function public.admin_delete_notice(uuid, text) to anon, authenticated;

-- 4. SOS Emergency alerts log
create table if not exists public.sos_alerts (
    id text primary key,
    student_id text not null references public.students (id) on delete cascade,
    student_name text not null,
    tower text not null default '',
    room text not null default '',
    bed text not null default '',
    phone text not null default '',
    location_text text not null default '',
    created_at text not null
);

alter table public.sos_alerts enable row level security;

drop policy if exists "sos_alerts_anon_insert_read" on public.sos_alerts;
create policy "sos_alerts_anon_insert_read"
    on public.sos_alerts
    for all
    using (true)
    with check (true);

-- 5. Update admin_save_student to also persist sharing_tier, warden_name, warden_phone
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
    v_id text;
    v_username text;
    v_row public.students;
begin
    perform public.assert_valid_admin_session(p_admin_token);

    v_id := lower(trim(coalesce(p_student->>'id', p_student->>'username', '')));
    v_username := trim(coalesce(p_student->>'username', ''));

    if v_id = '' or v_username = '' then
        raise exception 'Student id and username are required.' using errcode = '22023';
    end if;

    insert into public.students (
        id, username, name, tower, room, bed, phone, usn, course,
        gender, blood_group, dob, email, aadhaar_number,
        parent_name, parent_mobile, parent_email, local_guardian, emergency_contact,
        address, agreement_start, agreement_end, move_in_date, move_out_date,
        photo_data_url, auto_approve, sharing_tier, warden_name, warden_phone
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
        coalesce((p_student->>'autoApprove')::boolean, false),
        coalesce(p_student->>'sharingTier', ''),
        coalesce(p_student->>'wardenName', ''),
        coalesce(p_student->>'wardenPhone', '')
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
        end,
        sharing_tier = case
            when p_student ? 'sharingTier' then coalesce(p_student->>'sharingTier', '')
            else public.students.sharing_tier
        end,
        warden_name = case
            when p_student ? 'wardenName' then coalesce(p_student->>'wardenName', '')
            else public.students.warden_name
        end,
        warden_phone = case
            when p_student ? 'wardenPhone' then coalesce(p_student->>'wardenPhone', '')
            else public.students.warden_phone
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

-- Enable Realtime for new tables (ignore if already added)
do $$
begin
    begin
        alter publication supabase_realtime add table public.notices;
    exception when duplicate_object then null;
    end;
    begin
        alter publication supabase_realtime add table public.manual_roommates;
    exception when duplicate_object then null;
    end;
    begin
        alter publication supabase_realtime add table public.sos_alerts;
    exception when duplicate_object then null;
    end;
end $$;

notify pgrst, 'reload schema';
