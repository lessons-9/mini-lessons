-- Apply after topic-combo-ranking.sql. Overrides affect the class leaderboard only.
begin;

create table if not exists lesson_private.ranking_overrides (
  class_id uuid not null references lesson_private.classes on delete cascade,
  name_key text not null check (length(name_key) between 1 and 80),
  display_name text not null check (length(display_name) between 1 and 80),
  english integer not null check (english between 0 and 100000),
  chinese integer not null check (chinese between 0 and 100000),
  primary key (class_id, name_key)
);

alter table lesson_private.ranking_overrides add column if not exists hidden boolean not null default false;
alter table lesson_private.ranking_overrides enable row level security;
revoke all on lesson_private.ranking_overrides from public, anon, authenticated;

do $$
begin
  if to_regprocedure('lesson_private.lesson_ranking_calculated(text)') is null then
    alter function public.lesson_ranking(text) set schema lesson_private;
    alter function lesson_private.lesson_ranking(text) rename to lesson_ranking_calculated;
  end if;
end;
$$;
revoke all on function lesson_private.lesson_ranking_calculated(text) from public, anon, authenticated;

create or replace function public.lesson_ranking(p_code text)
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
    with overrides as (
      select o.name_key, o.display_name, o.english, o.chinese, o.hidden
      from lesson_private.ranking_overrides as o
      where o.class_id = class_key
    ), standings as (
      select r.name, r.english, r.chinese, r.total
      from lesson_private.lesson_ranking_calculated(p_code) as r
      where not exists (select 1 from overrides as o where o.name_key = lower(r.name))
      union all
      select o.display_name, o.english, o.chinese, o.english + o.chinese
      from overrides as o
      where not o.hidden
    )
    select s.name, s.english, s.chinese, s.total
    from standings as s
    order by s.total desc, s.name, lower(s.name);
end;
$$;

revoke all on function public.lesson_ranking(text) from public, anon, authenticated;
grant execute on function public.lesson_ranking(text) to anon;
notify pgrst, 'reload schema';

commit;
