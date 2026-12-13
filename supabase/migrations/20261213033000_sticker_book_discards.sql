-- A book-only removal must preserve award claims, reward batches and trade history.
create table public.kp_sticker_book_discards (
  user_id uuid not null references auth.users(id) on delete cascade,
  user_sticker_id uuid not null references public.kp_user_stickers(id) on delete cascade,
  primary key (user_id, user_sticker_id)
);
alter table public.kp_sticker_book_discards enable row level security;
revoke all on table public.kp_sticker_book_discards from public, anon, authenticated;
grant select, insert on table public.kp_sticker_book_discards to authenticated;
create policy kp_book_discard_read on public.kp_sticker_book_discards
  for select to authenticated using (user_id = (select auth.uid()));
create policy kp_book_discard_insert on public.kp_sticker_book_discards
  for insert to authenticated with check (
    user_id = (select auth.uid()) and exists (
      select 1 from public.kp_user_stickers as s
      where s.id = user_sticker_id and s.user_id = (select auth.uid())
    )
  );

create function public.kp_discard_book_sticker(p_sticker_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare owner_id uuid := auth.uid();
begin
  if owner_id is null or not exists (
    select 1 from public.kp_user_stickers as s where s.id = p_sticker_id and s.user_id = owner_id
  ) then
    raise exception 'Sticker not found' using errcode = '42501';
  end if;
  insert into public.kp_sticker_book_discards (user_id, user_sticker_id)
    values (owner_id, p_sticker_id) on conflict do nothing;
  delete from public.kp_sticker_book_items
    where user_id = owner_id and user_sticker_id = p_sticker_id;
end;
$$;
revoke all on function public.kp_discard_book_sticker(uuid) from public, anon, authenticated;
grant execute on function public.kp_discard_book_sticker(uuid) to authenticated;
