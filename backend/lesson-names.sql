-- Apply after supabase.sql. Old reports stay intact; each browser claims its name when it next joins or submits.
begin;

create table if not exists lesson_private.name_claims (
  class_id uuid not null references lesson_private.classes on delete cascade,
  name_key text not null check (length(name_key) between 1 and 80),
  device_hash bytea not null check (octet_length(device_hash) = 32),
  primary key (class_id, name_key)
);

alter table lesson_private.name_claims enable row level security;
revoke all on lesson_private.name_claims from public, anon, authenticated;

create or replace function lesson_private.normalized_lesson_name(raw_name text)
returns text
language sql
immutable
set search_path = pg_catalog, pg_temp
as $$
  select btrim(regexp_replace(normalize(raw_name, NFC), '[[:space:]]+', ' ', 'g'));
$$;
revoke all on function lesson_private.normalized_lesson_name(text) from public, anon, authenticated;

create or replace function public.claim_lesson_name(p_code text, p_name text, p_device text)
returns text
language plpgsql
security definer
set search_path = pg_catalog, pg_temp
as $$
declare
  class_key uuid := lesson_private.class_for_code(p_code);
  display_name text;
begin
  if class_key is null then
    return 'invalid_class_code';
  end if;

  if p_name is null or length(p_name) > 160 or p_name ~ '[[:cntrl:]]'
    or p_device is null or p_device !~ '^[0-9a-f]{64}$' then
    return 'invalid_name';
  end if;

  display_name := lesson_private.normalized_lesson_name(p_name);
  if length(display_name) not between 1 and 80 then
    return 'invalid_name';
  end if;

  -- The primary key arbitrates concurrent claims. Another device can never replace an owner.
  insert into lesson_private.name_claims as current_claim (class_id, name_key, device_hash)
    values (class_key, lower(display_name), sha256(convert_to(p_device, 'UTF8')))
    on conflict (class_id, name_key) do update set device_hash = excluded.device_hash
      where current_claim.device_hash = excluded.device_hash;

  return case when found then 'claimed' else 'taken' end;
end;
$$;

create or replace function public.submit_lesson_bound(
  p_code text, p_id uuid, p_course text, p_name text, p_points integer,
  p_report jsonb, p_recordings jsonb, p_device text
)
returns text
language plpgsql
security definer
set search_path = pg_catalog, pg_temp
as $$
declare
  claim_result text := public.claim_lesson_name(p_code, p_name, p_device);
begin
  if claim_result <> 'claimed' then
    return claim_result;
  end if;

  if public.submit_lesson(
    p_code, p_id, p_course, lesson_private.normalized_lesson_name(p_name),
    p_points, p_report, p_recordings
  ) then
    return 'saved';
  end if;

  return 'invalid_class_code';
end;
$$;

revoke all on function public.claim_lesson_name(text, text, text)
  from public, anon, authenticated;
revoke all on function public.submit_lesson_bound(text, uuid, text, text, integer, jsonb, jsonb, text)
  from public, anon, authenticated;
grant execute on function public.claim_lesson_name(text, text, text) to anon;
grant execute on function public.submit_lesson_bound(text, uuid, text, text, integer, jsonb, jsonb, text) to anon;

-- Apply this revocation once the lessons call submit_lesson_bound.
revoke all on function public.submit_lesson(text, uuid, text, text, integer, jsonb, jsonb)
  from public, anon, authenticated;
notify pgrst, 'reload schema';

commit;
