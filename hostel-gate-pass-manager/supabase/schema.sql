-- =============================================================================
-- My Poshtell — Hostel Gate Pass Manager (Supabase PostgreSQL Schema)
-- =============================================================================
-- Run this entire script once in your Supabase project:
--   Dashboard -> SQL Editor -> New query -> Paste -> Run
--
-- It is idempotent (safe to re-run without wiping existing data).
--
-- What this script creates:
--   1. Operational tables (all 7 app tables):
--        - public.students            (profile & KYC fields, NO password column)
--        - public.gate_passes         (gate pass requests, approvals, scan logs)
--        - public.payments            (hostel & mess fee transactions)
--        - public.laundry_requests    (laundry usage & requests)
--        - public.simple_requests     (room change & move-out requests)
--        - public.complaints          (maintenance & hostel complaints)
--        - public.visitor_passes      (visitor pass requests & approvals)
--   2. Private credential & session tables (RLS deny-all, zero public access):
--        - public.student_credentials (bcrypt password hashes via pgcrypto)
--        - public.admin_accounts      (bcrypt admin password hashes)
--        - public.admin_sessions      (short-lived admin session tokens)
--   3. SECURITY DEFINER RPC functions for secure auth & mutations:
--        - verify_admin_login / admin_logout
--        - verify_student_login / student_username_exists
--        - admin_save_student (create login or reset password, requires admin token)
--        - update_student_profile (student profile/photo edit, never touches password)
--        - change_student_password (verifies old password with bcrypt before updating)
--        - admin_save_payment (create/edit fee transaction, requires admin token)
--   4. Row Level Security (RLS) policies + Realtime publication + demo seed data
--
-- SECURITY NOTE:
--   Passwords are NEVER stored in plaintext and NEVER returned to the browser.
--   Because this app uses admin-issued username/password logins (not Supabase
--   Auth auth.users), the frontend connects with VITE_SUPABASE_ANON_KEY.
--   Private auth tables are completely blocked from direct client access.
--   Operational table policies allow anon read/write so the static app works
--   directly from GitHub Pages or an APK. For strict per-student isolation in
--   high-security production deployments, migrate sign-in to Supabase Auth and
--   replace the anon policies below with auth.uid()-scoped policies.
-- =============================================================================

create extension if not exists pgcrypto with schema extensions;

-- -----------------------------------------------------------------------------
-- Helper trigger: keep updated_at current on every UPDATE
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

-- =============================================================================
-- 1. OPERATIONAL TABLES
-- =============================================================================

-- Students (profile & stay details only — password hashes live in student_credentials)
create table if not exists public.students (
    id text primary key,
    username text not null,
    name text not null default '',
    tower text not null default '',
    room text not null default '',
    bed text not null default '',
    phone text not null default '',
    usn text not null default '',
    course text not null default '',
    gender text not null default '',
    blood_group text not null default '',
    dob text not null default '',
    email text not null default '',
    aadhaar_number text not null default '',
    parent_name text not null default '',
    parent_mobile text not null default '',
    parent_email text not null default '',
    local_guardian text not null default '',
    emergency_contact text not null default '',
    address text not null default '',
    agreement_start text not null default '',
    agreement_end text not null default '',
    move_in_date text not null default '',
    move_out_date text not null default '',
    photo_data_url text not null default '',
    auto_approve boolean not null default false,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create unique index if not exists students_username_lower_uidx
    on public.students (lower(trim(username)));

drop trigger if exists trg_students_updated_at on public.students;
create trigger trg_students_updated_at
    before update on public.students
    for each row execute function public.set_updated_at();

-- Gate passes (datetime fields kept as local ISO text e.g. '2026-12-17T15:50'
-- so displayed dates/times never shift across browser timezones)
create table if not exists public.gate_passes (
    id text primary key,
    student_id text not null references public.students (id) on delete cascade,
    student_name text not null,
    tower text not null default '',
    room text not null default '',
    type text not null check (
        type in (
            'Day Out Pass',
            'Overnight Pass',
            'Vacation Leave Pass',
            'Medical Pass',
            'Academic Pass',
            'Regular Commuter Pass'
        )
    ),
    destination text not null default '',
    reason text not null default '',
    emergency_contact text not null default '',
    out_at text not null,
    return_at text not null,
    status text not null default 'Pending' check (
        status in ('Pending', 'Approved', 'Rejected', 'Cancelled')
    ),
    created_at text not null,
    approved_at text,
    checked_out_at text,
    checked_in_at text,
    updated_at timestamptz not null default now(),
    constraint gate_passes_return_after_out check (return_at > out_at)
);

create index if not exists gate_passes_student_id_idx on public.gate_passes (student_id);
create index if not exists gate_passes_created_at_idx on public.gate_passes (created_at desc);
create index if not exists gate_passes_status_idx on public.gate_passes (status);

drop trigger if exists trg_gate_passes_updated_at on public.gate_passes;
create trigger trg_gate_passes_updated_at
    before update on public.gate_passes
    for each row execute function public.set_updated_at();

-- Payments / fee transactions (managed by admin panel)
create table if not exists public.payments (
    id text primary key,
    student_id text not null references public.students (id) on delete cascade,
    category text not null check (category in ('Hostel Fee', 'Mess Fee')),
    label text not null,
    amount numeric(12, 2) not null check (amount > 0),
    status text not null check (status in ('Confirmed', 'Pending')),
    date text not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists payments_student_id_idx on public.payments (student_id);
create index if not exists payments_date_idx on public.payments (date desc);

drop trigger if exists trg_payments_updated_at on public.payments;
create trigger trg_payments_updated_at
    before update on public.payments
    for each row execute function public.set_updated_at();

-- Laundry requests
create table if not exists public.laundry_requests (
    id text primary key,
    student_id text not null references public.students (id) on delete cascade,
    items text not null,
    bag_count integer not null default 1 check (bag_count between 1 and 5),
    requested_at text not null,
    status text not null default 'Requested' check (
        status in ('Requested', 'In Progress', 'Ready', 'Collected')
    ),
    updated_at timestamptz not null default now()
);

create index if not exists laundry_requests_student_id_idx on public.laundry_requests (student_id);
create index if not exists laundry_requests_requested_at_idx on public.laundry_requests (requested_at desc);

drop trigger if exists trg_laundry_requests_updated_at on public.laundry_requests;
create trigger trg_laundry_requests_updated_at
    before update on public.laundry_requests
    for each row execute function public.set_updated_at();

-- Room change / move-out simple requests
create table if not exists public.simple_requests (
    id text primary key,
    student_id text not null references public.students (id) on delete cascade,
    kind text not null check (kind in ('Room Change', 'Move-Out')),
    details text not null,
    created_at text not null,
    status text not null default 'Submitted' check (status in ('Submitted', 'Reviewed')),
    updated_at timestamptz not null default now()
);

create index if not exists simple_requests_student_id_idx on public.simple_requests (student_id);
create index if not exists simple_requests_created_at_idx on public.simple_requests (created_at desc);

drop trigger if exists trg_simple_requests_updated_at on public.simple_requests;
create trigger trg_simple_requests_updated_at
    before update on public.simple_requests
    for each row execute function public.set_updated_at();

-- Complaints
create table if not exists public.complaints (
    id text primary key,
    ref text not null,
    student_id text not null references public.students (id) on delete cascade,
    tower text not null default '',
    room text not null default '',
    bed text not null default '',
    category text not null check (
        category in (
            'Housekeeping',
            'Electrical',
            'Plumbing',
            'Internet / Wi-Fi',
            'Access / Security',
            'Other'
        )
    ),
    description text not null,
    status text not null default 'Open' check (status in ('Open', 'In Progress', 'Resolved')),
    created_at text not null,
    updated_at timestamptz not null default now()
);

create index if not exists complaints_student_id_idx on public.complaints (student_id);
create index if not exists complaints_created_at_idx on public.complaints (created_at desc);

drop trigger if exists trg_complaints_updated_at on public.complaints;
create trigger trg_complaints_updated_at
    before update on public.complaints
    for each row execute function public.set_updated_at();

-- Visitor passes
create table if not exists public.visitor_passes (
    id text primary key,
    student_id text not null references public.students (id) on delete cascade,
    visitor_name text not null,
    relationship text not null check (
        relationship in (
            'Father',
            'Mother',
            'Brother',
            'Sister',
            'Uncle',
            'Aunt',
            'Guardian',
            'Friend',
            'Other'
        )
    ),
    visitor_mobile text not null,
    id_proof_type text not null check (
        id_proof_type in ('Aadhaar', 'Driving License', 'Voter ID', 'Passport', 'Other')
    ),
    id_proof_number text not null default '',
    out_at text not null,
    visitor_count integer not null default 1 check (visitor_count between 1 and 6),
    purpose text not null default '',
    photo_data_url text not null default '',
    status text not null default 'Pending Warden' check (
        status in ('Pending Warden', 'Pending GM', 'Approved', 'Rejected')
    ),
    created_at text not null,
    updated_at timestamptz not null default now()
);

create index if not exists visitor_passes_student_id_idx on public.visitor_passes (student_id);
create index if not exists visitor_passes_created_at_idx on public.visitor_passes (created_at desc);

drop trigger if exists trg_visitor_passes_updated_at on public.visitor_passes;
create trigger trg_visitor_passes_updated_at
    before update on public.visitor_passes
    for each row execute function public.set_updated_at();

-- =============================================================================
-- 2. PRIVATE AUTH & SESSION TABLES (DENY ALL DIRECT CLIENT ACCESS)
-- =============================================================================

create table if not exists public.student_credentials (
    student_id text primary key references public.students (id) on delete cascade,
    username text not null,
    password_hash text not null,
    updated_at timestamptz not null default now()
);

create unique index if not exists student_credentials_username_lower_uidx
    on public.student_credentials (lower(trim(username)));

drop trigger if exists trg_student_credentials_updated_at on public.student_credentials;
create trigger trg_student_credentials_updated_at
    before update on public.student_credentials
    for each row execute function public.set_updated_at();

create table if not exists public.admin_accounts (
    id text primary key,
    username text not null,
    password_hash text not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create unique index if not exists admin_accounts_username_lower_uidx
    on public.admin_accounts (lower(trim(username)));

drop trigger if exists trg_admin_accounts_updated_at on public.admin_accounts;
create trigger trg_admin_accounts_updated_at
    before update on public.admin_accounts
    for each row execute function public.set_updated_at();

create table if not exists public.admin_sessions (
    token uuid primary key default gen_random_uuid(),
    admin_id text not null references public.admin_accounts (id) on delete cascade,
    created_at timestamptz not null default now(),
    expires_at timestamptz not null default (now() + interval '12 hours')
);

create index if not exists admin_sessions_expires_at_idx on public.admin_sessions (expires_at);

-- Lock down private tables completely from client roles
alter table public.student_credentials enable row level security;
alter table public.admin_accounts enable row level security;
alter table public.admin_sessions enable row level security;

revoke all on table public.student_credentials from public, anon, authenticated;
revoke all on table public.admin_accounts from public, anon, authenticated;
revoke all on table public.admin_sessions from public, anon, authenticated;

-- =============================================================================
-- 3. SECURE RPC FUNCTIONS (bcrypt via pgcrypto, SECURITY DEFINER)
-- =============================================================================

-- Verify admin credentials and issue a 12-hour server-side session token
create or replace function public.verify_admin_login(
    p_username text,
    p_password text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
    v_admin_id text;
    v_token uuid;
begin
    -- Prune expired sessions opportunistically
    delete from public.admin_sessions where expires_at <= now();

    select a.id
      into v_admin_id
      from public.admin_accounts a
     where lower(trim(a.username)) = lower(trim(coalesce(p_username, '')))
       and a.password_hash = crypt(coalesce(p_password, ''), a.password_hash)
     limit 1;

    if v_admin_id is null then
        return jsonb_build_object('ok', false, 'token', null);
    end if;

    insert into public.admin_sessions (admin_id, expires_at)
    values (v_admin_id, now() + interval '12 hours')
    returning token into v_token;

    return jsonb_build_object('ok', true, 'token', v_token);
end;
$$;

-- Invalidate an admin session token on sign-out
create or replace function public.admin_logout(p_admin_token uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
    if p_admin_token is not null then
        delete from public.admin_sessions where token = p_admin_token;
    end if;
end;
$$;

-- Verify student login against bcrypt hash; returns profile row (never password)
create or replace function public.verify_student_login(
    p_username text,
    p_password text
)
returns setof public.students
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
    return query
    select s.*
      from public.student_credentials sc
      join public.students s on s.id = sc.student_id
     where lower(trim(sc.username)) = lower(trim(coalesce(p_username, '')))
       and sc.password_hash = crypt(coalesce(p_password, ''), sc.password_hash)
     limit 1;
end;
$$;

-- Case-insensitive username availability check
create or replace function public.student_username_exists(p_username text)
returns boolean
language sql
security definer
set search_path = public
as $$
    select exists (
        select 1
          from public.students s
         where lower(trim(s.username)) = lower(trim(coalesce(p_username, '')))
    );
$$;

-- Internal helper: assert admin session token is valid and not expired
create or replace function public.assert_valid_admin_session(p_admin_token uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
    if p_admin_token is null or not exists (
        select 1
          from public.admin_sessions s
         where s.token = p_admin_token
           and s.expires_at > now()
    ) then
        raise exception 'Admin session is missing or expired. Please sign in to the admin panel again.'
            using errcode = '42501';
    end if;
end;
$$;

revoke all on function public.assert_valid_admin_session(uuid) from public, anon, authenticated;

-- Admin-only: create a student login or reset a student's password atomically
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

-- Student profile self-update (never modifies credentials/passwords or username/id)
create or replace function public.update_student_profile(p_student jsonb)
returns public.students
language plpgsql
security definer
set search_path = public
as $$
declare
    v_id text;
    v_row public.students;
begin
    v_id := lower(trim(coalesce(p_student->>'id', '')));
    if v_id = '' then
        raise exception 'Student ID is required.' using errcode = '22023';
    end if;

    update public.students set
        name              = case when p_student ? 'name'             then coalesce(p_student->>'name', '')             else name end,
        phone             = case when p_student ? 'phone'            then coalesce(p_student->>'phone', '')            else phone end,
        gender            = case when p_student ? 'gender'           then coalesce(p_student->>'gender', '')           else gender end,
        blood_group       = case when p_student ? 'bloodGroup'       then coalesce(p_student->>'bloodGroup', '')       else blood_group end,
        dob               = case when p_student ? 'dob'              then coalesce(p_student->>'dob', '')              else dob end,
        email             = case when p_student ? 'email'            then coalesce(p_student->>'email', '')            else email end,
        aadhaar_number    = case when p_student ? 'aadhaarNumber'    then coalesce(p_student->>'aadhaarNumber', '')    else aadhaar_number end,
        parent_name       = case when p_student ? 'parentName'       then coalesce(p_student->>'parentName', '')       else parent_name end,
        parent_mobile     = case when p_student ? 'parentMobile'     then coalesce(p_student->>'parentMobile', '')     else parent_mobile end,
        parent_email      = case when p_student ? 'parentEmail'      then coalesce(p_student->>'parentEmail', '')      else parent_email end,
        local_guardian    = case when p_student ? 'localGuardian'    then coalesce(p_student->>'localGuardian', '')    else local_guardian end,
        emergency_contact = case when p_student ? 'emergencyContact' then coalesce(p_student->>'emergencyContact', '') else emergency_contact end,
        address           = case when p_student ? 'address'          then coalesce(p_student->>'address', '')          else address end,
        photo_data_url    = case when p_student ? 'photoDataUrl'     then coalesce(p_student->>'photoDataUrl', '')     else photo_data_url end
     where id = v_id
    returning * into v_row;

    if not found then
        raise exception 'Student account not found.' using errcode = 'P0002';
    end if;

    return v_row;
end;
$$;

-- Student self-service password change (verifies current password via bcrypt)
create or replace function public.change_student_password(
    p_student_id text,
    p_old_password text,
    p_new_password text
)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
    v_updated integer;
begin
    if p_new_password is null or length(p_new_password) < 4 then
        raise exception 'Choose a new password at least 4 characters long.' using errcode = '22023';
    end if;

    update public.student_credentials
       set password_hash = crypt(p_new_password, gen_salt('bf'))
     where student_id = lower(trim(coalesce(p_student_id, '')))
       and password_hash = crypt(coalesce(p_old_password, ''), password_hash);

    get diagnostics v_updated = row_count;
    return v_updated > 0;
end;
$$;

-- Admin-only: create or update a fee payment transaction
create or replace function public.admin_save_payment(
    p_admin_token uuid,
    p_payment jsonb
)
returns public.payments
language plpgsql
security definer
set search_path = public
as $$
declare
    v_row public.payments;
begin
    perform public.assert_valid_admin_session(p_admin_token);

    insert into public.payments (
        id, student_id, category, label, amount, status, date
    ) values (
        coalesce(nullif(p_payment->>'id', ''), 'pay-' || (extract(epoch from now()) * 1000)::bigint::text),
        lower(trim(coalesce(p_payment->>'studentId', ''))),
        p_payment->>'category',
        trim(coalesce(p_payment->>'label', '')),
        (p_payment->>'amount')::numeric(12, 2),
        p_payment->>'status',
        coalesce(p_payment->>'date', current_date::text)
    )
    on conflict (id) do update set
        student_id = excluded.student_id,
        category = excluded.category,
        label = excluded.label,
        amount = excluded.amount,
        status = excluded.status,
        date = excluded.date
    returning * into v_row;

    return v_row;
end;
$$;

-- Restrict RPC execution strictly to the functions the frontend needs
revoke all on function public.verify_admin_login(text, text) from public;
grant execute on function public.verify_admin_login(text, text) to anon, authenticated;

revoke all on function public.admin_logout(uuid) from public;
grant execute on function public.admin_logout(uuid) to anon, authenticated;

revoke all on function public.verify_student_login(text, text) from public;
grant execute on function public.verify_student_login(text, text) to anon, authenticated;

revoke all on function public.student_username_exists(text) from public;
grant execute on function public.student_username_exists(text) to anon, authenticated;

revoke all on function public.admin_save_student(uuid, jsonb, text) from public;
grant execute on function public.admin_save_student(uuid, jsonb, text) to anon, authenticated;

revoke all on function public.update_student_profile(jsonb) from public;
grant execute on function public.update_student_profile(jsonb) to anon, authenticated;

revoke all on function public.change_student_password(text, text, text) from public;
grant execute on function public.change_student_password(text, text, text) to anon, authenticated;

revoke all on function public.admin_save_payment(uuid, jsonb) from public;
grant execute on function public.admin_save_payment(uuid, jsonb) to anon, authenticated;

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

revoke all on function public.admin_set_student_auto_approve(uuid, text, boolean) from public;
grant execute on function public.admin_set_student_auto_approve(uuid, text, boolean) to anon, authenticated;

-- Admin-only: permanently delete a student login and all cascaded records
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

-- =============================================================================
-- 4. ROW LEVEL SECURITY (RLS) ON OPERATIONAL TABLES
-- =============================================================================

alter table public.students enable row level security;
alter table public.gate_passes enable row level security;
alter table public.payments enable row level security;
alter table public.laundry_requests enable row level security;
alter table public.simple_requests enable row level security;
alter table public.complaints enable row level security;
alter table public.visitor_passes enable row level security;

-- students: read-only via PostgREST; writes go strictly through RPCs above
drop policy if exists "students_select_all" on public.students;
create policy "students_select_all"
    on public.students for select
    to anon, authenticated
    using (true);

-- payments: read-only via PostgREST; writes go strictly through admin_save_payment RPC
drop policy if exists "payments_select_all" on public.payments;
create policy "payments_select_all"
    on public.payments for select
    to anon, authenticated
    using (true);

-- gate_passes: full read/create/update sync across devices
drop policy if exists "gate_passes_select_all" on public.gate_passes;
create policy "gate_passes_select_all"
    on public.gate_passes for select
    to anon, authenticated
    using (true);

drop policy if exists "gate_passes_insert_all" on public.gate_passes;
create policy "gate_passes_insert_all"
    on public.gate_passes for insert
    to anon, authenticated
    with check (true);

drop policy if exists "gate_passes_update_all" on public.gate_passes;
create policy "gate_passes_update_all"
    on public.gate_passes for update
    to anon, authenticated
    using (true)
    with check (true);

-- laundry_requests
drop policy if exists "laundry_requests_select_all" on public.laundry_requests;
create policy "laundry_requests_select_all"
    on public.laundry_requests for select
    to anon, authenticated
    using (true);

drop policy if exists "laundry_requests_insert_all" on public.laundry_requests;
create policy "laundry_requests_insert_all"
    on public.laundry_requests for insert
    to anon, authenticated
    with check (true);

drop policy if exists "laundry_requests_update_all" on public.laundry_requests;
create policy "laundry_requests_update_all"
    on public.laundry_requests for update
    to anon, authenticated
    using (true)
    with check (true);

-- simple_requests
drop policy if exists "simple_requests_select_all" on public.simple_requests;
create policy "simple_requests_select_all"
    on public.simple_requests for select
    to anon, authenticated
    using (true);

drop policy if exists "simple_requests_insert_all" on public.simple_requests;
create policy "simple_requests_insert_all"
    on public.simple_requests for insert
    to anon, authenticated
    with check (true);

drop policy if exists "simple_requests_update_all" on public.simple_requests;
create policy "simple_requests_update_all"
    on public.simple_requests for update
    to anon, authenticated
    using (true)
    with check (true);

-- complaints
drop policy if exists "complaints_select_all" on public.complaints;
create policy "complaints_select_all"
    on public.complaints for select
    to anon, authenticated
    using (true);

drop policy if exists "complaints_insert_all" on public.complaints;
create policy "complaints_insert_all"
    on public.complaints for insert
    to anon, authenticated
    with check (true);

drop policy if exists "complaints_update_all" on public.complaints;
create policy "complaints_update_all"
    on public.complaints for update
    to anon, authenticated
    using (true)
    with check (true);

-- visitor_passes
drop policy if exists "visitor_passes_select_all" on public.visitor_passes;
create policy "visitor_passes_select_all"
    on public.visitor_passes for select
    to anon, authenticated
    using (true);

drop policy if exists "visitor_passes_insert_all" on public.visitor_passes;
create policy "visitor_passes_insert_all"
    on public.visitor_passes for insert
    to anon, authenticated
    with check (true);

drop policy if exists "visitor_passes_update_all" on public.visitor_passes;
create policy "visitor_passes_update_all"
    on public.visitor_passes for update
    to anon, authenticated
    using (true)
    with check (true);

-- Explicit table grants
grant select on table public.students, public.payments to anon, authenticated;
grant select, insert, update on table
    public.gate_passes,
    public.laundry_requests,
    public.simple_requests,
    public.complaints,
    public.visitor_passes
to anon, authenticated;

-- =============================================================================
-- 5. SUPABASE REALTIME PUBLICATION (live cross-device updates)
-- =============================================================================

do $$
declare
    v_tbl text;
begin
    foreach v_tbl in array array[
        'students',
        'gate_passes',
        'payments',
        'laundry_requests',
        'simple_requests',
        'complaints',
        'visitor_passes'
    ] loop
        if not exists (
            select 1
              from pg_publication_tables
             where pubname = 'supabase_realtime'
               and schemaname = 'public'
               and tablename = v_tbl
        ) then
            execute format('alter publication supabase_realtime add table public.%I', v_tbl);
        end if;
    end loop;
end;
$$;

-- =============================================================================
-- 6. SEED DATA (matches original app defaults; safe to re-run)
-- =============================================================================

-- Default admin login: SOE-HOSTEL / Rockers@1975
-- IMPORTANT: change this password in Supabase SQL Editor after first deploy:
--   update public.admin_accounts
--      set password_hash = extensions.crypt('YOUR_STRONG_PASSWORD', extensions.gen_salt('bf'))
--    where id = 'admin-primary';
insert into public.admin_accounts (id, username, password_hash)
values ('admin-primary', 'SOE-HOSTEL', extensions.crypt('Rockers@1975', extensions.gen_salt('bf')))
on conflict (id) do nothing;

-- Demo student login: demo / demo123 (Arjun Mehta)
insert into public.students (
    id, username, name, tower, room, bed, phone, usn, course,
    gender, blood_group, dob, email, parent_name, parent_mobile,
    parent_email, emergency_contact, address, agreement_start,
    agreement_end, move_in_date
) values (
    'demo',
    'demo',
    'Arjun Mehta',
    'Tower - 2',
    '214',
    'Bed B',
    '98765 43210',
    '1DS22CS045',
    'B.Tech - Computer Science & Engineering',
    'Male',
    'A+',
    '2005-03-14',
    'arjun.mehta@gmail.com',
    'Rakesh Mehta',
    '98111 22333',
    'rakesh.mehta@gmail.com',
    '98766 54321',
    'No. 14, 2nd Cross, Indira Nagar, Bengaluru, Karnataka 560038',
    '2026-08-01',
    '2027-07-31',
    '2026-08-03'
)
on conflict (id) do nothing;

insert into public.student_credentials (student_id, username, password_hash)
values ('demo', 'demo', extensions.crypt('demo123', extensions.gen_salt('bf')))
on conflict (student_id) do nothing;

insert into public.payments (id, student_id, category, label, amount, status, date)
values
    ('pay-1', 'demo', 'Hostel Fee', 'Hostel Fee Payment', 90000, 'Confirmed', '2026-09-02'),
    ('pay-2', 'demo', 'Hostel Fee', 'Hostel Fee Payment', 29000, 'Confirmed', '2026-09-02'),
    ('pay-3', 'demo', 'Mess Fee',   'Mess Fee Payment',   60000, 'Confirmed', '2026-09-02'),
    ('pay-4', 'demo', 'Mess Fee',   'Mess Fee Payment',   34500, 'Confirmed', '2026-09-02')
on conflict (id) do nothing;

-- Immediately refresh Supabase PostgREST API schema cache
notify pgrst, 'reload schema';

-- =============================================================================
-- 7. APP UPDATE CONFIG (mandatory / optional Android APK update popup)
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
        id, min_version_code, latest_version_code, latest_version_name, download_url, update_message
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
