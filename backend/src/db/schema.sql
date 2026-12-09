CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  surname VARCHAR(50) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  phone VARCHAR(20) NOT NULL,
  address TEXT NOT NULL,
  card_name VARCHAR(100),
  card_last4 CHAR(4),
  card_expiry VARCHAR(5),
  role VARCHAR(10) NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin'))
);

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

CREATE TABLE IF NOT EXISTS foods (
  id SERIAL PRIMARY KEY,
  category_id INT NOT NULL REFERENCES categories(id),
  name VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  image_url TEXT
);

CREATE TABLE IF NOT EXISTS options (
  id SERIAL PRIMARY KEY,
  food_id INT NOT NULL REFERENCES foods(id) ON DELETE CASCADE,
  type VARCHAR(20) NOT NULL CHECK (type IN ('side', 'drink', 'extra', 'ingredient')),
  name VARCHAR(50) NOT NULL,
  price NUMERIC(10,2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id),
  address TEXT NOT NULL,
  total NUMERIC(10,2) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'Placed',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  food_id INT REFERENCES foods(id) ON DELETE SET NULL,
  name VARCHAR(100) NOT NULL,
  choices TEXT,
  price NUMERIC(10,2) NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0)
);

CREATE TABLE IF NOT EXISTS restaurant (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  address TEXT,
  opening_hours TEXT
);

INSERT INTO restaurant (id, name) VALUES (1, 'KwaPholoba')
ON CONFLICT (id) DO NOTHING;