alter table public.kp_sticker_book_settings
  drop constraint kp_sticker_book_settings_cover_key_check,
  add constraint kp_sticker_book_settings_cover_key_check
  check (cover_key = any (array['zodiac_rat'::text, 'zodiac_ox'::text, 'zodiac_tiger'::text, 'clear_rabbit'::text, 'zodiac_dragon'::text, 'zodiac_snake'::text, 'xiaoyin_sparkle'::text, 'xiaoyin_study'::text, 'xiaoyin_reader'::text, 'zodiac_horse'::text, 'peach_goat'::text, 'zodiac_monkey'::text, 'zodiac_rooster'::text, 'zodiac_dog'::text, 'zodiac_pig'::text, 'zodiac_album'::text, 'clear_mint'::text, 'xiaoyin_friends'::text, 'kinako'::text, 'shiba_strawberry'::text, 'shiba_picnic'::text, 'shiba_sky'::text, 'shiba_garden'::text]));
