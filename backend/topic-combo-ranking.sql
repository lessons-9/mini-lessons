-- Apply after topic-ranking.sql. Archived teacher reports keep their original scores.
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
      select a.id, a.name_key, a.name, a.submitted_at, a.course, a.report
      from lesson_private.attempts as a
      where a.class_id = class_key
    ), reported_topics as (
      select a.name_key, a.course, allowed.topic_id,
        case when a.report ->> 'scoring' = 'topic-combo' then
          case when jsonb_typeof(item -> 'points') = 'number'
                 and item ->> 'points' ~ '^(0|[1-9][0-9]{0,4}|100000)$'
            then (item ->> 'points')::integer end
        else old_evidence.points end as points
      from class_attempts as a
      cross join lateral jsonb_array_elements(
        case when jsonb_typeof(a.report -> 'topics') = 'array'
          then a.report -> 'topics' else '[]'::jsonb end
      ) as topic(item)
      join allowed_topics as allowed
        on allowed.course = a.course and allowed.topic_id = item ->> 'id'
      left join lateral (
        -- Earlier submissions show the answers but not a reliable topic combo.
        -- Use only the minimum points that the recorded answers justify.
        select sum(entry_scores.points)::integer as points
        from (
          select entry ->> 'index', max(case
            when first_run.answers -> 0 -> 'correct' = 'true'::jsonb
              and first_run.answers -> 0 -> 'hinted' = 'false'::jsonb
              and entry -> 'hintUsed' = 'false'::jsonb then 2
            when first_run.correct then 1
            else 0
          end) as points
          from jsonb_array_elements(
            case when jsonb_typeof(item -> 'entries') = 'array'
              then item -> 'entries' else '[]'::jsonb end
          ) as entries(entry)
          cross join lateral (
            select jsonb_agg(answer order by ordinal) as answers,
              bool_or(answer -> 'correct' = 'true'::jsonb) as correct
            from jsonb_array_elements(
              case when jsonb_typeof(entry -> 'answers') = 'array'
                then entry -> 'answers' else '[]'::jsonb end
            ) with ordinality as logged(answer, ordinal)
            where jsonb_typeof(answer) = 'object'
              and answer -> 'retry' is distinct from 'true'::jsonb
          ) as first_run
          where entry -> 'spoken' = 'false'::jsonb
            and jsonb_typeof(entry -> 'index') = 'number'
            and entry ->> 'index' ~ '^[1-9][0-9]{0,2}$'
          group by entry ->> 'index'
        ) as entry_scores
      ) as old_evidence on a.report ->> 'scoring' is distinct from 'topic-combo'
    ), topic_scores as (
      select r.name_key, r.course, r.topic_id, max(r.points) as points
      from reported_topics as r
      where r.points is not null
      group by r.name_key, r.course, r.topic_id
    ), scores as (
      select t.name_key,
        coalesce(sum(t.points) filter (where t.course = 'english'), 0)::integer as english_score,
        coalesce(sum(t.points) filter (where t.course = 'chinese'), 0)::integer as chinese_score
      from topic_scores as t
      group by t.name_key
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
