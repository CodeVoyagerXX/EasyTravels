/*
  # EasyTravels platform schema

  Builds on the initial schema:
    - profiles table with a role, and an is_admin() helper used by every admin policy
    - pricing, category and display columns on vehicles
    - trip, contact and price columns on bookings, priced by the database
    - inquiries and app_settings tables
    - LKR as the payment default

  Make someone an admin from the SQL editor:
    UPDATE public.profiles SET role = 'admin'
    WHERE id = (SELECT id FROM auth.users WHERE email = 'you@example.com');
*/

-- ---------------------------------------------------------------- profiles

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE FUNCTION public.handle_new_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  -- The role is never read from sign-up metadata, which the user controls.
  INSERT INTO public.profiles (id, full_name, phone)
  VALUES (
    NEW.id,
    coalesce(NEW.raw_user_meta_data ->> 'full_name', ''),
    coalesce(NEW.raw_user_meta_data ->> 'phone', '')
  );
  RETURN NEW;
END $$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

INSERT INTO public.profiles (id) SELECT id FROM auth.users ON CONFLICT DO NOTHING;

CREATE FUNCTION public.is_admin() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
$$;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Column grants stop users from editing their own role.
REVOKE ALL ON public.profiles FROM anon, authenticated;
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, phone) ON public.profiles TO authenticated;

CREATE POLICY "Users read their own profile, admins read all"
  ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_admin());

CREATE POLICY "Users update their own profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- ---------------------------------------------------------------- vehicles

ALTER TABLE public.vehicles RENAME COLUMN price_per_day TO base_rate_per_day;

-- Free text such as '3.5m³' is replaced by luggage_bags; the old column is kept but no longer required.
ALTER TABLE public.vehicles ALTER COLUMN luggage_capacity DROP NOT NULL;

ALTER TABLE public.vehicles
  ADD COLUMN slug text,
  ADD COLUMN description text NOT NULL DEFAULT '',
  ADD COLUMN description_si text NOT NULL DEFAULT '',
  ADD COLUMN category text NOT NULL DEFAULT 'local'
    CHECK (category IN ('local', 'foreign', 'airport', 'vip')),
  ADD COLUMN luggage_bags integer NOT NULL DEFAULT 4 CHECK (luggage_bags >= 0),
  ADD COLUMN rate_per_km numeric NOT NULL DEFAULT 150 CHECK (rate_per_km >= 0),
  ADD COLUMN fuel_efficiency_km_per_l numeric NOT NULL DEFAULT 9 CHECK (fuel_efficiency_km_per_l > 0),
  ADD COLUMN fuel_price_per_l numeric CHECK (fuel_price_per_l > 0),
  ADD COLUMN driver_allowance_per_day numeric NOT NULL DEFAULT 3000 CHECK (driver_allowance_per_day >= 0),
  ADD COLUMN badge text,
  ADD COLUMN transmission text NOT NULL DEFAULT 'manual' CHECK (transmission IN ('manual', 'automatic')),
  ADD COLUMN year integer,
  ADD COLUMN sort_order integer NOT NULL DEFAULT 0;

UPDATE public.vehicles SET slug = id::text WHERE slug IS NULL;
ALTER TABLE public.vehicles ALTER COLUMN slug SET NOT NULL, ADD CONSTRAINT vehicles_slug_key UNIQUE (slug);

DROP POLICY "Only admins can insert vehicles" ON public.vehicles;
DROP POLICY "Only admins can update vehicles" ON public.vehicles;

CREATE POLICY "Admins insert vehicles"
  ON public.vehicles FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admins update vehicles"
  ON public.vehicles FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---------------------------------------------------------------- app settings (one row)

CREATE TABLE public.app_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  whatsapp_number text NOT NULL DEFAULT '',
  contact_phone text NOT NULL DEFAULT '',
  contact_email text NOT NULL DEFAULT '',
  contact_address text NOT NULL DEFAULT 'Colombo, Sri Lanka',
  fuel_price_per_l numeric NOT NULL DEFAULT 300 CHECK (fuel_price_per_l > 0),
  included_km_per_day integer NOT NULL DEFAULT 100 CHECK (included_km_per_day >= 0),
  min_billable_km integer NOT NULL DEFAULT 25 CHECK (min_billable_km >= 0),
  exchange_rates jsonb NOT NULL DEFAULT '{"USD": 310, "EUR": 360, "GBP": 415}',
  addon_prices jsonb NOT NULL DEFAULT
    '{"child_seat": 1500, "meet_greet": 1000, "english_guide": 6000, "luggage_rack": 2500, "highway_tolls": 2000}',
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.app_settings IS 'Publicly readable. Never store secrets here.';

INSERT INTO public.app_settings (id) VALUES (1);

ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Settings are public"
  ON public.app_settings FOR SELECT TO public USING (true);
CREATE POLICY "Admins update settings"
  ON public.app_settings FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---------------------------------------------------------------- bookings

ALTER TABLE public.bookings
  ADD COLUMN booking_ref text,
  ADD COLUMN trip_type text NOT NULL DEFAULT 'one_way' CHECK (trip_type IN ('one_way', 'round_trip', 'daily')),
  ADD COLUMN passengers integer NOT NULL DEFAULT 1 CHECK (passengers > 0),
  ADD COLUMN distance_km numeric NOT NULL DEFAULT 0 CHECK (distance_km >= 0),
  ADD COLUMN flight_number text,
  ADD COLUMN addons jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(addons) = 'array'),
  ADD COLUMN price_breakdown jsonb NOT NULL DEFAULT '{}',
  ADD COLUMN customer_name text NOT NULL DEFAULT '',
  ADD COLUMN customer_email text NOT NULL DEFAULT '',
  ADD COLUMN customer_phone text NOT NULL DEFAULT '',
  ADD COLUMN notes text CHECK (length(notes) <= 1000),
  ADD COLUMN payment_method text NOT NULL DEFAULT 'pay_driver'
    CHECK (payment_method IN ('pay_driver', 'bank_deposit')),
  ADD COLUMN driver_name text,
  ADD COLUMN driver_phone text,
  ADD CONSTRAINT bookings_dates_check CHECK (end_date >= start_date),
  ADD CONSTRAINT bookings_status_check CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled'));

CREATE FUNCTION public.new_booking_ref() RETURNS text
LANGUAGE sql VOLATILE SET search_path = '' AS $$
  SELECT 'ET-' || to_char(now() AT TIME ZONE 'Asia/Colombo', 'YYYY') || '-'
    || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))
$$;

UPDATE public.bookings SET booking_ref = public.new_booking_ref() WHERE booking_ref IS NULL;
ALTER TABLE public.bookings
  ALTER COLUMN booking_ref SET NOT NULL,
  ADD CONSTRAINT bookings_booking_ref_key UNIQUE (booking_ref);

CREATE INDEX bookings_user_id_idx ON public.bookings (user_id, created_at DESC);
CREATE INDEX bookings_vehicle_id_idx ON public.bookings (vehicle_id);

/*
  Sets everything the customer must not control: price, reference, owner, status, driver.
  Pricing mirrors calculateQuote() in src/lib/pricing.ts; change both together.
  distance_km is measured in the browser, so check it against the route before confirming a booking.
*/
CREATE FUNCTION public.price_booking() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v public.vehicles%ROWTYPE;
  s public.app_settings%ROWTYPE;
  v_days integer := 1;
  v_km numeric := round(NEW.distance_km, 1);
  v_driven numeric := round(NEW.distance_km, 1);
  v_billable numeric;
  v_extra numeric;
  v_qty numeric;
  v_unit numeric;
  v_key text;
  v_lines jsonb := '[]';
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Sign in to book' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v FROM public.vehicles WHERE id = NEW.vehicle_id AND is_available;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'This vehicle is not available' USING ERRCODE = 'P0001';
  END IF;
  IF NEW.passengers > v.passenger_capacity THEN
    RAISE EXCEPTION 'Too many passengers for this vehicle' USING ERRCODE = 'P0001';
  END IF;
  IF NEW.start_date < now() THEN
    RAISE EXCEPTION 'The pickup time has already passed' USING ERRCODE = 'P0001';
  END IF;
  IF NEW.trip_type <> 'daily' AND v_km <= 0 THEN
    RAISE EXCEPTION 'The trip distance is missing' USING ERRCODE = 'P0001';
  END IF;

  SELECT * INTO s FROM public.app_settings WHERE id = 1;

  IF NEW.trip_type <> 'one_way' THEN
    v_days := greatest(1, (NEW.end_date AT TIME ZONE 'Asia/Colombo')::date
                        - (NEW.start_date AT TIME ZONE 'Asia/Colombo')::date + 1);
  END IF;

  IF NEW.trip_type = 'daily' THEN
    v_lines := v_lines || jsonb_build_object('key', 'days', 'qty', v_days, 'unit', v.base_rate_per_day,
      'amount', round(v_days * v.base_rate_per_day));
    v_extra := greatest(0, v_km - v_days * s.included_km_per_day);
    IF v_extra > 0 THEN
      v_lines := v_lines || jsonb_build_object('key', 'extra_km', 'qty', v_extra, 'unit', v.rate_per_km,
        'amount', round(v_extra * v.rate_per_km));
    END IF;
  ELSE
    v_billable := greatest(v_km, s.min_billable_km);
    v_lines := v_lines || jsonb_build_object('key', 'distance', 'qty', v_billable, 'unit', v.rate_per_km,
      'amount', round(v_billable * v.rate_per_km));
    IF NEW.trip_type = 'round_trip' THEN
      v_lines := v_lines || jsonb_build_object('key', 'return_leg', 'qty', v_billable, 'unit', v.rate_per_km,
        'amount', round(v_billable * v.rate_per_km));
      v_driven := v_km * 2;
    END IF;
  END IF;

  IF v_days > 1 THEN
    v_lines := v_lines || jsonb_build_object('key', 'driver_allowance', 'qty', v_days - 1,
      'unit', v.driver_allowance_per_day, 'amount', round((v_days - 1) * v.driver_allowance_per_day));
  END IF;

  FOREACH v_key IN ARRAY ARRAY['child_seat', 'meet_greet', 'english_guide', 'luggage_rack', 'highway_tolls'] LOOP
    IF NEW.addons ? v_key THEN
      v_qty := CASE WHEN v_key = 'english_guide' THEN v_days ELSE 1 END;
      v_unit := (s.addon_prices ->> v_key)::numeric;
      v_lines := v_lines || jsonb_build_object('key', 'addon_' || v_key, 'qty', v_qty, 'unit', v_unit,
        'amount', round(v_qty * v_unit));
    END IF;
  END LOOP;

  SELECT coalesce(sum((l ->> 'amount')::numeric), 0) INTO NEW.total_price
  FROM jsonb_array_elements(v_lines) AS l;

  NEW.price_breakdown := jsonb_build_object(
    'lines', v_lines,
    'total', NEW.total_price,
    'days', v_days,
    'distance_km', v_km,
    'fuel_estimate', round(v_driven / v.fuel_efficiency_km_per_l * coalesce(v.fuel_price_per_l, s.fuel_price_per_l))
  );
  NEW.distance_km := v_km;
  NEW.booking_ref := public.new_booking_ref();
  NEW.user_id := auth.uid();
  NEW.status := 'pending';
  NEW.driver_name := NULL;
  NEW.driver_phone := NULL;
  RETURN NEW;
END $$;

CREATE TRIGGER price_booking
  BEFORE INSERT ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.price_booking();

-- The old policy let customers change any column of a pending booking, including the price and status.
DROP POLICY "Users can update their own pending bookings" ON public.bookings;

CREATE POLICY "Admins view all bookings"
  ON public.bookings FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Admins update bookings"
  ON public.bookings FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Customers cancel through this function: pending any time before pickup, confirmed up to 48 hours before.
CREATE FUNCTION public.cancel_booking(p_booking_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  UPDATE public.bookings SET status = 'cancelled'
  WHERE id = p_booking_id
    AND user_id = auth.uid()
    AND ((status = 'pending' AND start_date > now())
      OR (status = 'confirmed' AND start_date >= now() + interval '48 hours'));
  IF NOT FOUND THEN
    RAISE EXCEPTION 'This booking can no longer be cancelled online' USING ERRCODE = 'P0001';
  END IF;
END $$;

REVOKE ALL ON FUNCTION public.cancel_booking(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.cancel_booking(uuid) TO authenticated;

-- ---------------------------------------------------------------- payments

ALTER TABLE public.payments ALTER COLUMN currency SET DEFAULT 'LKR';

-- Customers must not be able to record their own payments as paid.
DROP POLICY "Users can create payments for their bookings" ON public.payments;
CREATE POLICY "Admins manage payments"
  ON public.payments FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---------------------------------------------------------------- inquiries

CREATE TABLE public.inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (length(name) BETWEEN 1 AND 120),
  email text NOT NULL CHECK (length(email) BETWEEN 3 AND 254),
  phone text NOT NULL DEFAULT '' CHECK (length(phone) <= 40),
  message text NOT NULL CHECK (length(message) BETWEEN 1 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can send an inquiry"
  ON public.inquiries FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Admins read inquiries"
  ON public.inquiries FOR SELECT TO authenticated USING (public.is_admin());

-- ---------------------------------------------------------------- updated_at

CREATE FUNCTION public.set_updated_at() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END $$;

CREATE TRIGGER vehicles_updated_at BEFORE UPDATE ON public.vehicles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER bookings_updated_at BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER app_settings_updated_at BEFORE UPDATE ON public.app_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
