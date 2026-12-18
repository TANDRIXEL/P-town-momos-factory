-- Run in Supabase > SQL Editor

create table menu_items (
  id bigint generated always as identity primary key,
  name text not null,
  description text,
  price numeric not null,
  category text not null,
  available boolean default true,
  sort int default 0,
  vegetarian boolean default false
);

create table orders (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  customer_name text not null,
  phone text not null,
  address text not null,
  items jsonb not null,
  total numeric not null,
  status text default 'new',
  payment_status text default 'pending'
);

alter table menu_items enable row level security;
alter table orders enable row level security;

-- Public clients may read only currently available menu items.
create policy "public read menu" on menu_items for select using (available = true);
-- There are intentionally no anonymous policies on orders. Order creation and
-- staff access must be added behind a trusted, authenticated server endpoint.

-- Example rows for a fresh project; remove this insert when importing an existing menu.
insert into menu_items (name, description, price, category, sort, vegetarian) values
('Veg Steamed Momos','Cabbage, carrot and spring onion, steamed.',80,'Steamed',1,true),
('Chicken Steamed Momos','Juicy minced chicken with ginger and garlic.',100,'Steamed',2,false),
('Paneer Momos','Soft paneer with herbs and pepper.',110,'Steamed',3,true),
('Chicken Fried Momos','Crisp outside, juicy inside.',120,'Fried',4,false),
('Schezwan Fried Momos','Tossed in our house schezwan sauce.',130,'Fried',5,true),
('Tandoori Chicken Momos','Marinated and charred in the tandoor.',150,'Tandoori',6,false);
