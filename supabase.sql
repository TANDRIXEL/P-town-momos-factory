-- Run in Supabase > SQL Editor

create table menu_items (
  id bigint generated always as identity primary key,
  name text not null,
  description text,
  price numeric not null,
  category text not null,
  available boolean default true,
  sort int default 0
);

create table orders (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  customer_name text not null,
  phone text not null,
  address text not null,
  items jsonb not null,
  total numeric not null,
  status text default 'new'
);

alter table menu_items enable row level security;
alter table orders enable row level security;

-- Visitors can read the menu and place orders. Only you (dashboard) can read orders.
create policy "public read menu" on menu_items for select using (available = true);
create policy "public place order" on orders for insert with check (true);

insert into menu_items (name, description, price, category, sort) values
('Veg Steamed Momos','Cabbage, carrot and spring onion, steamed.',80,'Steamed',1),
('Chicken Steamed Momos','Juicy minced chicken with ginger and garlic.',100,'Steamed',2),
('Paneer Momos','Soft paneer with herbs and pepper.',110,'Steamed',3),
('Chicken Fried Momos','Crisp outside, juicy inside.',120,'Fried',4),
('Schezwan Fried Momos','Tossed in our house schezwan sauce.',130,'Fried',5),
('Tandoori Chicken Momos','Marinated and charred in the tandoor.',150,'Tandoori',6);
