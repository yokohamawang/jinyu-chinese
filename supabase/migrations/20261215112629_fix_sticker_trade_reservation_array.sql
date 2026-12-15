CREATE OR REPLACE FUNCTION public.kp_create_sticker_trade(p_friend uuid, p_offer_ids uuid[], p_want_ids uuid[])
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare v_id uuid; v_count integer;
begin
  if auth.uid() is null then raise exception 'sign_in_required'; end if;
  update public.kp_sticker_trades set status='expired' where status='pending' and expires_at<now() and auth.uid() in (from_user,to_user);
  update public.kp_user_stickers set locked_trade_id=null where locked_trade_id in (select id from public.kp_sticker_trades where status='expired');
  if not public.kp_are_friends(p_friend) then raise exception 'friendship_required'; end if;
  if coalesce(cardinality(p_offer_ids),0)=0 or coalesce(cardinality(p_want_ids),0)=0 then raise exception 'both_sides_required'; end if;
  if cardinality(p_offer_ids)>10 or cardinality(p_want_ids)>10 then raise exception 'trade_limit'; end if;
  perform 1 from public.kp_user_stickers where id=any(p_offer_ids) and user_id=auth.uid() and not is_favorite and locked_trade_id is null for update;
  get diagnostics v_count=row_count;
  if v_count<>cardinality(p_offer_ids) then raise exception 'offered_sticker_unavailable'; end if;
  perform 1 from public.kp_user_stickers where id=any(p_want_ids) and user_id=p_friend and not is_favorite and locked_trade_id is null for update;
  get diagnostics v_count=row_count;
  if v_count<>cardinality(p_want_ids) then raise exception 'requested_sticker_unavailable'; end if;
  insert into public.kp_sticker_trades(from_user,to_user) values(auth.uid(),p_friend) returning id into v_id;
  insert into public.kp_sticker_trade_items(trade_id,sticker_instance_id,offered_by)
   select v_id,id,auth.uid() from public.kp_user_stickers where id=any(p_offer_ids)
   union all select v_id,id,p_friend from public.kp_user_stickers where id=any(p_want_ids);
  update public.kp_user_stickers set locked_trade_id=v_id where id=any(p_offer_ids || p_want_ids);
  return v_id;
end $function$;
