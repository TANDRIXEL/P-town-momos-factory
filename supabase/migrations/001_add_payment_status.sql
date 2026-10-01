-- Run this in Supabase > SQL Editor
-- Adds missing columns that the app expects

-- Add payment_status to orders table
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_status text DEFAULT 'pending';

-- Add vegetarian to menu_items table
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS vegetarian boolean DEFAULT false;

-- Update existing menu items with correct vegetarian values
UPDATE menu_items SET vegetarian = true WHERE id IN (1, 3, 5);
UPDATE menu_items SET vegetarian = false WHERE id IN (2, 4, 6);

-- Verify the columns exist
SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'payment_status';
SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'menu_items' AND column_name = 'vegetarian';
