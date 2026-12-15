CREATE OR REPLACE FUNCTION public.kp_reply_sticker_trade(p_trade_id uuid, p_accept boolean)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare v_trade public.kp_sticker_trades%rowtype; v_count integer;
begin
  if auth.uid() is null then raise exception 'sign_in_required'; end if;
  select * into v_trade from public.kp_sticker_trades where id=p_trade_id for update;
  if not found or auth.uid() not in (v_trade.from_user,v_trade.to_user) then raise exception 'not_found'; end if;
  if v_trade.status<>'pending' then raise exception 'trade_not_pending'; end if;
  if v_trade.expires_at<now() then
    update public.kp_sticker_trades set status='expired' where id=p_trade_id;
    update public.kp_user_stickers set locked_trade_id=null where locked_trade_id=p_trade_id;
    return 'expired';
  end if;
  if not p_accept then
    update public.kp_sticker_trades set status='declined' where id=p_trade_id;
    update public.kp_user_stickers set locked_trade_id=null where locked_trade_id=p_trade_id;
    return 'declined';
  end if;
  if auth.uid()<>v_trade.to_user then raise exception 'recipient_only'; end if;
  perform 1 from public.kp_user_stickers where locked_trade_id=p_trade_id for update;
  get diagnostics v_count=row_count;
  if v_count<2 then raise exception 'trade_items_changed'; end if;
  -- Remove the previous owner's album placements only when an approved swap completes.
  delete from public.kp_sticker_book_items b
    using public.kp_user_stickers s
    where s.locked_trade_id=p_trade_id and b.user_sticker_id=s.id and b.user_id=s.user_id;
  update public.kp_user_stickers s set user_id=case when s.user_id=v_trade.from_user then v_trade.to_user else v_trade.from_user end,source_key='trade',locked_trade_id=null
    where s.locked_trade_id=p_trade_id;
  update public.kp_sticker_trades set status='completed',completed_at=now() where id=p_trade_id;
  return 'completed';
end $function$;
