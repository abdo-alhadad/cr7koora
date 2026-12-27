TRUNCATE slots, bookings, pitches, venues, areas RESTART IDENTITY CASCADE;

INSERT INTO areas (slug, name) VALUES
  ('damietta', 'دمياط'),
  ('new', 'دمياط الجديدة'),
  ('ras-elbar', 'رأس البر'),
  ('ezbet-elborg', 'عزبة البرج'),
  ('zarqa', 'الزرقا'),
  ('faraskour', 'فارسكور'),
  ('kafr-saad', 'كفر سعد'),
  ('kafr-elbatikh', 'كفر البطيخ'),
  ('mit-abu-ghalib', 'ميت أبو غالب'),
  ('rawda', 'الروضة'),
  ('shuara', 'الشعراء'),
  ('sanania', 'السنانية'),
  ('shatta', 'شطا');

INSERT INTO venues (area_id, slug, name, address, image, rating, reviews, kind, opens_at, closes_at)
SELECT a.id, v.slug, v.name, v.address, v.image, v.rating, v.reviews, v.kind, v.opens_at, v.closes_at
FROM (VALUES
  ('damietta', 'damietta-nile', 'ملاعب النيل', 'كورنيش النيل، وسط البلد، دمياط', '/img/koora-night.webp', 4.8, 164, 'خارجي', '2 م', '1 ص'),
  ('new', 'newdamietta-arena', 'دلتا أرينا', 'المنطقة السابعة، دمياط الجديدة', '/img/koora-grass.webp', 4.9, 212, 'خارجي', '2 م', '1 ص'),
  ('ras-elbar', 'raselbar-sea', 'ملاعب رأس البر', 'كورنيش رأس البر، ناحية اللسان', '/img/koora-corniche.webp', 4.6, 98, 'خارجي', '3 م', '12 ص'),
  ('ezbet-elborg', 'ezbet-elborg', 'ملاعب البرج', 'ناحية ميناء الصيد، عزبة البرج', '/img/koora-town.webp', 4.5, 71, 'خارجي', '3 م', '12 ص'),
  ('zarqa', 'zarqa-pitches', 'ملاعب الزرقا', 'ناحية كوبري الزرقا، الزرقا', '/img/koora-action.webp', 4.7, 133, 'خارجي', '3 م', '12 ص'),
  ('faraskour', 'faraskour-pitches', 'ملاعب فارسكور', 'ناحية كوبري فارسكور، فارسكور', '/img/koora-night.webp', 4.4, 59, 'خارجي', '4 م', '11 م'),
  ('kafr-saad', 'kafrsaad-pitches', 'ملاعب كفر سعد', 'وسط كفر سعد، دمياط', '/img/koora-grass.webp', 4.6, 87, 'خارجي', '3 م', '12 ص'),
  ('kafr-elbatikh', 'kafrelbatikh-pitches', 'ملاعب كفر البطيخ', 'وسط كفر البطيخ، دمياط', '/img/koora-town.webp', 4.5, 64, 'خارجي', '4 م', '11 م'),
  ('mit-abu-ghalib', 'mitabughalib-pitches', 'ملاعب ميت أبو غالب', 'وسط ميت أبو غالب، دمياط', '/img/koora-action.webp', 4.4, 48, 'خارجي', '4 م', '11 م'),
  ('rawda', 'rawda-pitches', 'ملاعب الروضة', 'وسط الروضة، دمياط', '/img/koora-corniche.webp', 4.5, 52, 'خارجي', '3 م', '12 ص'),
  ('shuara', 'shuara-pitches', 'ملاعب الشعراء', 'وسط الشعراء، دمياط', '/img/koora-grass.webp', 4.3, 39, 'خارجي', '4 م', '11 م'),
  ('sanania', 'sanania-pitches', 'ملاعب السنانية', 'وسط السنانية، دمياط', '/img/koora-night.webp', 4.6, 77, 'خارجي', '3 م', '12 ص'),
  ('shatta', 'shatta-pitches', 'ملاعب شطا', 'وسط شطا، دمياط', '/img/koora-town.webp', 4.4, 45, 'خارجي', '4 م', '11 م')
) AS v(area_slug, slug, name, address, image, rating, reviews, kind, opens_at, closes_at)
JOIN areas a ON a.slug = v.area_slug;

INSERT INTO pitches (venue_id, name, format)
SELECT v.id, p.name, p.format
FROM (VALUES
  ('damietta-nile', 'ملعب النجوم', '5x5'),
  ('damietta-nile', 'الملعب الكبير', '7x7'),
  ('newdamietta-arena', 'ملعب دلتا', '5x5'),
  ('newdamietta-arena', 'ملعب الأكاديمية', '7x7'),
  ('raselbar-sea', 'ملعب اللسان', '5x5'),
  ('raselbar-sea', 'ملعب السلام', '7x7'),
  ('ezbet-elborg', 'ملعب البرج', '5x5'),
  ('ezbet-elborg', 'ملعب الأصيل', '7x7'),
  ('zarqa-pitches', 'ملعب الزرقا', '5x5'),
  ('zarqa-pitches', 'ملعب الفرسان', '7x7'),
  ('faraskour-pitches', 'ملعب الفارس', '5x5'),
  ('faraskour-pitches', 'ملعب الميدان', '7x7'),
  ('kafrsaad-pitches', 'ملعب الشباب', '5x5'),
  ('kafrsaad-pitches', 'ملعب السلام', '7x7'),
  ('kafrelbatikh-pitches', 'ملعب البطيخ', '5x5'),
  ('kafrelbatikh-pitches', 'ملعب الأمل', '7x7'),
  ('mitabughalib-pitches', 'ملعب ميت أبو غالب', '5x5'),
  ('mitabughalib-pitches', 'ملعب النجوم', '7x7'),
  ('rawda-pitches', 'ملعب الروضة', '5x5'),
  ('rawda-pitches', 'ملعب الفرسان', '7x7'),
  ('shuara-pitches', 'ملعب الشعراء', '5x5'),
  ('shuara-pitches', 'ملعب الميدان', '7x7'),
  ('sanania-pitches', 'ملعب السنانية', '5x5'),
  ('sanania-pitches', 'ملعب الأصيل', '7x7'),
  ('shatta-pitches', 'ملعب شطا', '5x5'),
  ('shatta-pitches', 'ملعب النخيل', '7x7')
) AS p(venue_slug, name, format)
JOIN venues v ON v.slug = p.venue_slug;

INSERT INTO slots (pitch_id, slot_date, hour, price)
SELECT p.id, d.day::date, h.hour, 200
FROM pitches p
CROSS JOIN generate_series(CURRENT_DATE, CURRENT_DATE + 6, interval '1 day') AS d(day)
CROSS JOIN generate_series(14, 23) AS h(hour);

-- No demo bookings here on purpose: seed data used to insert three fake bookings
-- (CR7-DEMO1/2/3) and link slots to them with hard-coded OFFSETs that pointed at the
-- wrong pitch and date, so the site showed booked hours as free and free hours as
-- booked. Bookings are only created through the API now (POST /api/bookings), which
-- locks the exact slots for the pitch, date and hours and links them in one
-- transaction. If you need sample rows, create them through the API instead.
