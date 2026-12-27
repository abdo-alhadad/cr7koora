DROP TABLE IF EXISTS slots, bookings, pitches, venues, areas CASCADE;

CREATE TABLE areas (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL
);

CREATE TABLE venues (
  id SERIAL PRIMARY KEY,
  area_id INTEGER NOT NULL REFERENCES areas(id) ON DELETE CASCADE,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  image TEXT NOT NULL,
  rating NUMERIC(2,1) NOT NULL,
  reviews INTEGER NOT NULL,
  kind TEXT NOT NULL,
  opens_at TEXT NOT NULL,
  closes_at TEXT NOT NULL
);

CREATE TABLE pitches (
  id SERIAL PRIMARY KEY,
  venue_id INTEGER NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  format TEXT NOT NULL CHECK (format IN ('5x5','7x7'))
);

CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  total INTEGER NOT NULL,
  pitch_id INTEGER REFERENCES pitches(id) ON DELETE SET NULL,
  slot_date DATE,
  hours INTEGER[],
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed','cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE slots (
  id SERIAL PRIMARY KEY,
  pitch_id INTEGER NOT NULL REFERENCES pitches(id) ON DELETE CASCADE,
  slot_date DATE NOT NULL,
  hour SMALLINT NOT NULL CHECK (hour BETWEEN 0 AND 23),
  price INTEGER NOT NULL,
  booking_id INTEGER REFERENCES bookings(id) ON DELETE SET NULL,
  UNIQUE (pitch_id, slot_date, hour)
);

CREATE INDEX slots_date_idx ON slots (slot_date);
CREATE INDEX slots_pitch_date_idx ON slots (pitch_id, slot_date);
