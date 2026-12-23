-- Sample fleet. Mirrors src/data/vehicles.ts. Safe to run again: existing vehicles are left alone.
-- The settings row is created by the migration; popular routes are page content in src/data/routes.ts.

INSERT INTO public.vehicles
  (id, slug, name, type, category, description, description_si, passenger_capacity, luggage_bags, features,
   images, badge, transmission, year, base_rate_per_day, rate_per_km, driver_allowance_per_day,
   fuel_efficiency_km_per_l, sort_order)
VALUES
  ('11111111-1111-4111-8111-000000000001', 'toyota-kdh-high-roof', 'Toyota KDH High Roof', 'foreign', 'foreign',
   'Stand-up headroom, reclining seats and rear air conditioning. The usual choice for groups touring the whole island.',
   'හිටගෙන යා හැකි උස වහලයක්, පිටුපසට නැමිය හැකි ආසන සහ පසුපස වායුසමනය. මුළු දිවයිනේම සංචාරය කරන කණ්ඩායම් වැඩිපුරම තෝරාගන්නා වාහනය.',
   9, 8, '["ac","reclining","wifi","usb","mic","reverse_camera"]',
   ARRAY['https://images.unsplash.com/photo-1787028331201-75a0abb8ab0e?auto=format&fit=crop&q=75&w=1200',
         'https://images.unsplash.com/photo-1578405827843-dba01140f07c?auto=format&fit=crop&q=75&w=1200'],
   'most_popular', 'automatic', 2018, 24000, 160, 3500, 9, 1),
  ('11111111-1111-4111-8111-000000000002', 'toyota-kdh-flat-roof', 'Toyota KDH Flat Roof', 'local', 'local',
   'A comfortable family van that is easy to park in town and steady on hill-country bends.',
   'නගරයේ පහසුවෙන් නවතා තැබිය හැකි, කඳුකර වංගුවලත් ස්ථාවරව ධාවනය වන සුවපහසු පවුලේ වෑන් රථයක්.',
   8, 5, '["ac","bluetooth","usb","reverse_camera"]',
   ARRAY['https://images.unsplash.com/photo-1578405827843-dba01140f07c?auto=format&fit=crop&q=75&w=1200',
         'https://images.unsplash.com/photo-1678747172256-b37b7ac99cfc?auto=format&fit=crop&q=75&w=1200'],
   'best_value', 'automatic', 2016, 19000, 135, 3000, 10, 2),
  ('11111111-1111-4111-8111-000000000003', 'nissan-caravan', 'Nissan Caravan', 'airport', 'airport',
   'A roomy van with a deep boot. Good for airport runs with a lot of bags, and for family functions.',
   'විශාල බඩු ඉඩක් සහිත ඉඩකඩ ඇති වෑන් රථයක්. ගමන් මලු වැඩි ගුවන්තොටුපළ ගමන්වලට සහ පවුලේ උත්සවවලට ඉතා සුදුසුයි.',
   10, 7, '["ac","bluetooth","tv","reverse_camera"]',
   ARRAY['https://images.unsplash.com/photo-1714773550445-e4c3d6d80196?auto=format&fit=crop&q=75&w=1200'],
   NULL, 'manual', 2014, 17500, 125, 3000, 9.5, 3),
  ('11111111-1111-4111-8111-000000000004', 'toyota-kdh-vip', 'Toyota KDH Super GL VIP', 'vip', 'vip',
   'Six captain seats, privacy curtains and a cool box. Made for executives, weddings and unhurried private tours.',
   'සුඛෝපභෝගී ආසන හයක්, පෞද්ගලිකත්වය සඳහා තිර සහ සිසිලන පෙට්ටියක්. ව්‍යාපාරික ගමන්, විවාහ උත්සව සහ නිදහසේ යන පෞද්ගලික චාරිකා සඳහාම සකසා ඇත.',
   6, 6, '["ac","captain_seats","wifi","usb","cooler","curtains","tv"]',
   ARRAY['https://images.unsplash.com/photo-1650807486050-a142ea418b19?auto=format&fit=crop&q=75&w=1200',
         'https://images.unsplash.com/photo-1750210506021-05f1f5bdad23?auto=format&fit=crop&q=75&w=1200',
         'https://images.unsplash.com/photo-1750210505997-ed85e9f8cb12?auto=format&fit=crop&q=75&w=1200'],
   'luxury', 'automatic', 2021, 38000, 240, 4500, 8.5, 4),
  ('11111111-1111-4111-8111-000000000005', 'toyota-coaster', 'Toyota Coaster Mini Coach', 'foreign', 'foreign',
   'A 26-seat mini coach with panoramic windows and a microphone, for school trips, pilgrimages and tour groups.',
   'පුළුල් ජනේල සහ මයික්‍රෆෝනයක් සහිත ආසන 26ක කුඩා බස් රථයක්. පාසල් චාරිකා, වන්දනා ගමන් සහ සංචාරක කණ්ඩායම් සඳහා.',
   26, 20, '["ac","reclining","mic","tv","curtains"]',
   ARRAY['https://images.unsplash.com/photo-1534011056808-50c1c6082fe7?auto=format&fit=crop&q=75&w=1200',
         'https://images.unsplash.com/photo-1669886845445-c2350d2431f5?auto=format&fit=crop&q=75&w=1200'],
   'large_groups', 'manual', 2015, 42000, 260, 4500, 6, 5)
ON CONFLICT DO NOTHING;
