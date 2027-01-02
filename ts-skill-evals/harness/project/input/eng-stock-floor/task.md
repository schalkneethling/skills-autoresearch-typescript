Shipping more than we have in stock leaves a negative quantity: with 3 widgets in stock, `inventory.ship("widget", 5)` succeeds and leaves -2.

Stock should never go below zero. Refuse the change, the way `ship` already refuses an unknown SKU.
