-- Historical-only migration. Kept for reference; schema.sql already includes these
-- columns. Do not run this against a new or existing project without review.

-- Add payment_status to orders table
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_status text DEFAULT 'pending';

-- Add vegetarian to menu_items table
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS vegetarian boolean DEFAULT false;

-- Vegetarian values are intentionally not backfilled here. Absolute IDs do not
-- identify the same rows across environments, so any backfill must match exact
-- menu names in a reviewed migration and verify the affected row count.

-- Verify the columns exist
SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'payment_status';
SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'menu_items' AND column_name = 'vegetarian';
