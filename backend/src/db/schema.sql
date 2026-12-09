CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL,
  image_url TEXT
);

INSERT INTO categories (name) VALUES
  ('Burgers'),
  ('Chicken'),
  ('Chips'),
  ('Ice Cream'),
  ('Drinks')
ON CONFLICT (name) DO NOTHING;