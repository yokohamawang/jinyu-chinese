-- The existing RLS UPDATE policy still limits writes to the greeting recipient.
grant update (read_at) on table public.kp_greeting_cards to authenticated;
