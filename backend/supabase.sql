-- Run once in the SQL Editor of the new Supabase project.
-- Private tables are accessed by these four RPCs only. Do not expose lesson_private.
begin;

create schema lesson_private;
revoke all on schema lesson_private from public, anon, authenticated;

create table lesson_private.classes (
  id uuid primary key default gen_random_uuid(),
  code_hash bytea not null unique check (octet_length(code_hash) = 32)
);

create table lesson_private.teachers (
  class_id uuid not null references lesson_private.classes on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  primary key (class_id, user_id)
);

create table lesson_private.attempts (
  class_id uuid not null references lesson_private.classes on delete cascade,
  id uuid not null,
  submitted_at timestamptz not null default now(),
  course text not null check (course in ('english', 'chinese')),
  name text not null,
  name_key text not null,
  points integer not null check (points between 0 and 100000),
  report jsonb not null,
  primary key (class_id, id),
  unique (id)
);

create index lesson_attempt_ranking
  on lesson_private.attempts (class_id, name_key, submitted_at desc, id desc);

create table lesson_private.audio (
  class_id uuid not null,
  submission_id uuid not null,
  audio_index integer not null check (audio_index between 0 and 19),
  file_name text not null,
  mime_type text not null,
  data bytea not null,
  primary key (class_id, submission_id, audio_index),
  foreign key (class_id, submission_id) references lesson_private.attempts on delete cascade
);

alter table lesson_private.classes enable row level security;
alter table lesson_private.teachers enable row level security;
alter table lesson_private.attempts enable row level security;
alter table lesson_private.audio enable row level security;
revoke all on all tables in schema lesson_private from public, anon, authenticated;

create function lesson_private.class_for_code(code text)
returns uuid
language plpgsql
stable
set search_path = pg_catalog, pg_temp
as $$
declare found_class uuid;
begin
  if code is not null and length(code) between 16 and 128 then
    select id into found_class from lesson_private.classes
      where code_hash = sha256(convert_to(code, 'UTF8'));
  end if;
  return found_class;
end;
$$;

create function lesson_private.require_teacher()
returns uuid
language plpgsql
stable
set search_path = pg_catalog, pg_temp
as $$
declare teacher_id uuid := auth.uid();
begin
  if not exists (select 1 from lesson_private.teachers where user_id = teacher_id) then
    raise exception 'Teacher access required' using errcode = '42501';
  end if;
  return teacher_id;
end;
$$;

revoke all on all functions in schema lesson_private from public, anon, authenticated;

create function public.submit_lesson(
  p_code text, p_id uuid, p_course text, p_name text, p_points integer,
  p_report jsonb, p_recordings jsonb
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, pg_temp
as $$
declare
  class_key uuid := lesson_private.class_for_code(p_code);
  display_name text;
  recording jsonb;
  metadata text;
  position_index integer;
  file_name text;
  mime text;
  payload text;
  bytes bytea;
  total_size integer := 0;
  inserted integer;
begin
  if class_key is null then return false; end if;

  if p_id is null or p_course is null or p_course not in ('english', 'chinese')
    or p_name is null or length(p_name) > 160 or p_name ~ '[[:cntrl:]]'
    or p_points is null or p_points not between 0 and 100000
    or jsonb_typeof(p_report) is distinct from 'object' or octet_length(p_report::text) > 512 * 1024
    or jsonb_typeof(p_recordings) is distinct from 'array' then
    raise exception 'Invalid lesson submission' using errcode = '22023';
  end if;

  display_name := btrim(regexp_replace(p_name, '[[:space:]]+', ' ', 'g'));
  if length(display_name) not between 1 and 80 or jsonb_array_length(p_recordings) > 20 then
    raise exception 'Invalid name or recording count' using errcode = '22023';
  end if;

  insert into lesson_private.attempts (class_id, id, course, name, name_key, points, report)
    values (class_key, p_id, p_course, display_name, lower(display_name), p_points, p_report)
    on conflict (class_id, id) do nothing;
  get diagnostics inserted = row_count;
  if inserted = 0 then return true; end if;

  for recording in select value from jsonb_array_elements(p_recordings) loop
    metadata := recording->>'index';
    file_name := recording->>'name';
    mime := split_part(lower(recording->>'type'), ';', 1);
    payload := recording->>'data';
    if jsonb_typeof(recording->'index') is distinct from 'number'
      or metadata !~ '^([0-9]|1[0-9])$'
      or file_name is null or length(file_name) not between 1 and 100
      or file_name ~ '[[:cntrl:]/]' or strpos(file_name, chr(92)) > 0
      or mime is null or mime not in (
        'audio/webm', 'video/webm', 'audio/mp4', 'video/mp4', 'audio/ogg', 'audio/mpeg',
        'audio/wav', 'audio/x-wav', 'audio/aac', 'audio/flac'
      )
      or payload is null or length(payload) = 0
      or length(payload) > 4 * ((10 * 1024 * 1024 - total_size + 2) / 3) then
      raise exception 'Invalid recording or attachment limit exceeded' using errcode = '22023';
    end if;
    position_index := metadata::integer;
    bytes := decode(payload, 'base64');
    total_size := total_size + octet_length(bytes);
    if total_size > 10 * 1024 * 1024 or octet_length(bytes) = 0 then
      raise exception 'Attachment limit exceeded' using errcode = '22023';
    end if;
    insert into lesson_private.audio (class_id, submission_id, audio_index, file_name, mime_type, data)
      values (class_key, p_id, position_index, file_name, mime, bytes);
  end loop;
  return true;
end;
$$;

create function public.lesson_ranking(p_code text)
returns table(name text, english integer, chinese integer, total integer)
language plpgsql
stable
security definer
set search_path = pg_catalog, pg_temp
as $$
declare class_key uuid := lesson_private.class_for_code(p_code);
begin
  if class_key is null then
    raise exception 'invalid_class_code' using errcode = '22023';
  end if;
  return query
    with scores as (
      select a.name_key,
        coalesce(max(a.points) filter (where a.course = 'english'), 0) as english_score,
        coalesce(max(a.points) filter (where a.course = 'chinese'), 0) as chinese_score
      from lesson_private.attempts as a
      where a.class_id = class_key
      group by a.name_key
    ), names as (
      select distinct on (a.name_key) a.name_key, a.name
      from lesson_private.attempts as a
      where a.class_id = class_key
      order by a.name_key, a.submitted_at desc, a.id desc
    )
    select names.name, scores.english_score, scores.chinese_score,
      (scores.english_score + scores.chinese_score) as total_score
    from scores join names using (name_key)
    order by total_score desc, names.name, names.name_key;
end;
$$;

create function public.teacher_lesson_reports()
returns table(id uuid, submitted_at timestamptz, course text, name text, points integer, report jsonb, recordings jsonb)
language plpgsql
stable
security definer
set search_path = pg_catalog, pg_temp
as $$
declare teacher_id uuid := lesson_private.require_teacher();
begin
  return query
    select a.id, a.submitted_at, a.course, a.name, a.points, a.report,
      coalesce((
        select jsonb_agg(jsonb_build_object('index', r.audio_index, 'name', r.file_name, 'type', r.mime_type)
          order by r.audio_index)
        from lesson_private.audio as r
        where r.class_id = a.class_id and r.submission_id = a.id
      ), '[]'::jsonb)
    from lesson_private.attempts as a
    join lesson_private.teachers as t on t.class_id = a.class_id and t.user_id = teacher_id
    order by a.submitted_at desc, a.id desc;
end;
$$;

create function public.teacher_lesson_audio(p_id uuid, p_index integer)
returns text
language plpgsql
stable
security definer
set search_path = pg_catalog, pg_temp
as $$
declare
  teacher_id uuid := lesson_private.require_teacher();
  payload text;
begin
  select encode(r.data, 'base64') into payload
  from lesson_private.audio as r
  join lesson_private.teachers as t on t.class_id = r.class_id and t.user_id = teacher_id
  where r.submission_id = p_id and r.audio_index = p_index;
  if payload is null then
    raise exception 'Recording not available' using errcode = '42501';
  end if;
  return replace(payload, chr(10), '');
end;
$$;

revoke all on function public.submit_lesson(text, uuid, text, text, integer, jsonb, jsonb)
  from public, anon, authenticated;
revoke all on function public.lesson_ranking(text) from public, anon, authenticated;
revoke all on function public.teacher_lesson_reports() from public, anon, authenticated;
revoke all on function public.teacher_lesson_audio(uuid, integer) from public, anon, authenticated;
grant execute on function public.submit_lesson(text, uuid, text, text, integer, jsonb, jsonb) to anon;
grant execute on function public.lesson_ranking(text) to anon;
grant execute on function public.teacher_lesson_reports() to authenticated;
grant execute on function public.teacher_lesson_audio(uuid, integer) to authenticated;

commit;

-- After creating the teacher in Authentication > Users, run this separately
-- with a randomly generated class code of at least 16 characters, and the teacher's UUID.
-- Share the original code privately with learners. Do not save it in this repository.
--
-- with new_class as (
--   insert into lesson_private.classes (code_hash)
--     values (sha256(convert_to('<CLASS_CODE>', 'UTF8')))
--     returning id
-- )
-- insert into lesson_private.teachers (class_id, user_id)
--   select id, '<TEACHER_UUID>'::uuid from new_class;
