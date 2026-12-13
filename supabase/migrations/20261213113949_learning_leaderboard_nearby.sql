-- Add the signed-in learner's nearest ten places on each side.
-- Preserve the original ranking, pseudonyms, caller binding, and grants.
CREATE OR REPLACE FUNCTION public.kp_site_learning_leaderboard()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
with totals as (
 select u.id as user_id, case when u.id=auth.uid() or coalesce(p.leaderboard_visible,true) then coalesce(nullif(btrim(p.nickname),''),'学習者-'||left(md5(u.id::text),8)) else '学習者-'||left(md5(u.id::text),8) end as nickname,
 count(distinct (c.course_id,c.unit_id)) filter(where c.user_id is not null) as completed_units
 from auth.users u left join public.kp_social_profiles p on p.user_id=u.id
 left join public.course_progress c on c.user_id=u.id and c.status='completed'
 where auth.uid() is not null and u.last_sign_in_at is not null and not coalesce(u.is_anonymous,false)
 group by u.id,p.nickname,p.leaderboard_visible
), ranked as (
 select row_number() over(order by completed_units desc,user_id) as place,nickname,completed_units,user_id=auth.uid() as is_self from totals
)
select jsonb_build_object('joined',true,'rows',coalesce((select jsonb_agg(to_jsonb(r) order by place) from ranked r where place<=20),'[]'::jsonb),'self',(select to_jsonb(r) from ranked r where is_self),'nearby',coalesce((select jsonb_agg(to_jsonb(r) order by r.place) from ranked r cross join (select place from ranked where is_self) me where r.place between me.place-10 and me.place+10),'[]'::jsonb));
$function$;
