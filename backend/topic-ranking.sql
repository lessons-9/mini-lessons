-- Apply after backend/supabase.sql. Keep teacher reports and their history intact.
begin;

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
    with allowed_topics(course, topic_id) as (
      values
        ('english', 'basics'), ('english', 'spelling'), ('english', 'long-words'),
        ('english', 'good-bad'), ('english', 'appearance'), ('english', 'review'),
        ('english', 'audio'),
        ('chinese', 'basics'), ('chinese', 'locations'), ('chinese', 'everyday'),
        ('chinese', 'actions'), ('chinese', 'weekdays'), ('chinese', 'time'),
        ('chinese', 'cafe'), ('chinese', 'flags'), ('chinese', 'review'), ('chinese', 'audio')
    ), class_attempts as (
      select a.id, a.name_key, a.name, a.submitted_at, a.course, a.points, a.report
      from lesson_private.attempts as a
      where a.class_id = class_key
    ), reported_topics as (
      select a.id, a.name_key, a.course, allowed.topic_id,
        case when jsonb_typeof(item -> 'points') = 'number'
             and item ->> 'points' ~ '^(0|[1-9][0-9]{0,4}|100000)$'
          then (item ->> 'points')::integer end as points
      from class_attempts as a
      cross join lateral jsonb_array_elements(
        case when jsonb_typeof(a.report -> 'topics') = 'array'
          then a.report -> 'topics' else '[]'::jsonb end
      ) as topic(item)
      join allowed_topics as allowed
        on allowed.course = a.course and allowed.topic_id = item ->> 'id'
    ), topic_scores as (
      select r.name_key, r.course, r.topic_id, max(r.points) as points
      from reported_topics as r
      where r.points is not null
      group by r.name_key, r.course, r.topic_id
    ), course_scores as (
      select t.name_key, t.course, sum(t.points)::integer as points
      from topic_scores as t
      group by t.name_key, t.course
    ), legacy_scores as (
      -- Earlier reports contain a course total only. Keep it as a floor until
      -- topic totals catch up, never add it to the same learner's topic scores.
      select a.name_key, a.course, max(a.points) as points
      from class_attempts as a
      where not exists (select from reported_topics as r where r.id = a.id and r.points is not null)
      group by a.name_key, a.course
    ), scores as (
      select combined.name_key,
        coalesce(max(combined.points) filter (where combined.course = 'english'), 0) as english_score,
        coalesce(max(combined.points) filter (where combined.course = 'chinese'), 0) as chinese_score
      from (
        select * from course_scores
        union all
        select * from legacy_scores
      ) as combined
      group by combined.name_key
    ), names as (
      select distinct on (a.name_key) a.name_key, a.name
      from class_attempts as a
      order by a.name_key, a.submitted_at desc, a.id desc
    )
    select names.name, scores.english_score, scores.chinese_score,
      (scores.english_score + scores.chinese_score) as total_score
    from scores join names using (name_key)
    order by total_score desc, names.name, names.name_key;
end;
$$;

revoke all on function public.lesson_ranking(text) from public, anon, authenticated;
grant execute on function public.lesson_ranking(text) to anon;

commit;
