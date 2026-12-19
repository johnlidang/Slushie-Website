-- ============================================================================
-- Tropic Beverage Distributors — Supabase Schema, RLS, Dispatch & Inventory RPCs
-- ============================================================================
-- How to run (safe on BOTH a fresh project AND an existing project):
--   1. Open your Supabase project -> SQL Editor -> New query
--   2. Paste this entire file and click "Run"
-- ============================================================================

-- 1. PRODUCTS TABLE (Slushie Concentrates, Commercial Machines, Cups/Straws/Parts)
create table if not exists public.products (
  id text primary key,
  sku text unique not null,
  category text not null check (category in ('concentrates', 'machines', 'supplies')),
  name text not null,
  short_desc text not null,
  image_url text not null,
  unit_label text not null default 'Case',
  unit_plural text not null default 'Cases',
  base_price numeric(10, 2) not null check (base_price >= 0),
  smart_snacks boolean not null default false,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  reorder_point integer not null default 10 check (reorder_point >= 0),
  stock_status text not null default 'In Stock — Elk Grove Hub',
  badges jsonb not null default '[]'::jsonb,
  quick_specs jsonb not null default '[]'::jsonb,
  specs jsonb not null default '[]'::jsonb,
  bulk_tiers jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products
  add column if not exists reorder_point integer not null default 10 check (reorder_point >= 0);

-- 2. ORDERS TABLE (School & District Orders, Delivery Destination, Stripe & Dispatch)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_ref text unique not null,
  school_or_district text not null,
  contact_name text,
  contact_email text,
  contact_phone text,
  po_number text,
  delivery_address text,
  delivery_city text,
  delivery_zip text,
  delivery_zone text,
  requested_delivery_date date,
  payment_method text not null default 'purchase_order' check (payment_method in ('purchase_order', 'stripe_card')),
  payment_status text not null default 'unpaid_po' check (payment_status in ('unpaid_po', 'pending_stripe', 'paid', 'refunded')),
  stripe_session_id text unique,
  stripe_payment_intent_id text,
  fulfillment_status text not null default 'received' check (fulfillment_status in ('received', 'packed', 'out_for_delivery', 'delivered', 'cancelled')),
  assigned_driver text,
  tracking_note text,
  delivered_at timestamptz,
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  bulk_savings numeric(10, 2) not null default 0 check (bulk_savings >= 0),
  delivery_fee numeric(10, 2) not null default 0 check (delivery_fee >= 0),
  estimated_total numeric(10, 2) not null check (estimated_total >= 0),
  total_units integer not null check (total_units > 0),
  status text not null default 'submitted' check (status in ('submitted', 'confirmed', 'invoiced', 'delivered', 'cancelled')),
  notes text,
  created_at timestamptz not null default now()
);

alter table public.orders add column if not exists contact_phone text;
alter table public.orders add column if not exists delivery_address text;
alter table public.orders add column if not exists delivery_city text;
alter table public.orders add column if not exists delivery_zip text;
alter table public.orders add column if not exists delivery_zone text;
alter table public.orders add column if not exists requested_delivery_date date;
alter table public.orders add column if not exists payment_method text not null default 'purchase_order';
alter table public.orders add column if not exists payment_status text not null default 'unpaid_po';
alter table public.orders add column if not exists stripe_session_id text;
alter table public.orders add column if not exists stripe_payment_intent_id text;
alter table public.orders add column if not exists fulfillment_status text not null default 'received';
alter table public.orders add column if not exists assigned_driver text;
alter table public.orders add column if not exists tracking_note text;
alter table public.orders add column if not exists delivered_at timestamptz;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'orders_stripe_session_id_key'
  ) then
    alter table public.orders add constraint orders_stripe_session_id_key unique (stripe_session_id);
  end if;
exception when duplicate_table or duplicate_object then
  null;
end $$;

-- 3. ORDER ITEMS TABLE (Individual Cases, Machines & Supplies per Order)
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null references public.products(id),
  sku text not null,
  product_name text not null,
  unit_label text not null,
  quantity integer not null check (quantity > 0),
  base_unit_price numeric(10, 2) not null check (base_unit_price >= 0),
  effective_unit_price numeric(10, 2) not null check (effective_unit_price >= 0),
  discount_pct numeric(5, 2) not null default 0,
  line_total numeric(10, 2) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

-- 4. INVENTORY MOVEMENTS LEDGER (Audit Trail: Where Orders & Restocks Went)
create table if not exists public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id),
  sku text not null,
  product_name text not null,
  delta integer not null,
  quantity_after integer not null,
  reason text not null check (reason in ('order_placed', 'warehouse_restock', 'manual_adjustment', 'order_cancelled', 'damaged_shrinkage')),
  reference text,
  destination text,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_products_category_sort on public.products (category, sort_order);
create index if not exists idx_orders_created_at on public.orders (created_at desc);
create index if not exists idx_orders_fulfillment on public.orders (fulfillment_status, created_at desc);
create index if not exists idx_order_items_order_id on public.order_items (order_id);
create index if not exists idx_inventory_movements_created on public.inventory_movements (created_at desc);
create index if not exists idx_inventory_movements_product on public.inventory_movements (product_id, created_at desc);

-- Automatic updated_at timestamp on products
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
before update on public.products
for each row execute function public.set_updated_at();

-- ============================================================================
-- 5. ROW LEVEL SECURITY (RLS)
-- ============================================================================
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.inventory_movements enable row level security;

-- Storefront buyers can read active catalog products & stock
drop policy if exists "Public can view active products" on public.products;
create policy "Public can view active products"
  on public.products
  for select
  to anon, authenticated
  using (is_active = true);

-- Signed-in staff can read all products (including inactive)
drop policy if exists "Staff can view all products" on public.products;
create policy "Staff can view all products"
  on public.products
  for select
  to authenticated
  using (true);

-- Signed-in staff can read orders, order_items, and inventory movements
-- (No public anon SELECT policy so school buyers never see other districts' orders)
drop policy if exists "Staff can view all orders" on public.orders;
create policy "Staff can view all orders"
  on public.orders
  for select
  to authenticated
  using (true);

drop policy if exists "Staff can view all order items" on public.order_items;
create policy "Staff can view all order items"
  on public.order_items
  for select
  to authenticated
  using (true);

drop policy if exists "Staff can view inventory movements" on public.inventory_movements;
create policy "Staff can view inventory movements"
  on public.inventory_movements
  for select
  to authenticated
  using (true);

-- ============================================================================
-- 6. ATOMIC ORDER SUBMISSION FUNCTION (PO + Stripe Idempotent + Movement Log)
-- ============================================================================
drop function if exists public.submit_school_order(text, text, text, text, text, jsonb);

create or replace function public.submit_school_order(
  p_school_or_district text,
  p_contact_name text default null,
  p_contact_email text default null,
  p_contact_phone text default null,
  p_po_number text default null,
  p_delivery_address text default null,
  p_delivery_city text default null,
  p_delivery_zip text default null,
  p_delivery_zone text default null,
  p_requested_delivery_date date default null,
  p_payment_method text default 'purchase_order',
  p_payment_status text default 'unpaid_po',
  p_stripe_session_id text default null,
  p_stripe_payment_intent_id text default null,
  p_notes text default null,
  p_items jsonb default '[]'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_existing public.orders%rowtype;
  v_existing_lines integer := 0;
  v_order_id uuid;
  v_order_ref text;
  v_item jsonb;
  v_product record;
  v_qty integer;
  v_tier jsonb;
  v_discount_pct numeric(5, 2);
  v_unit_price numeric(10, 2);
  v_line_raw numeric(10, 2);
  v_line_total numeric(10, 2);
  v_raw_subtotal numeric(10, 2) := 0;
  v_subtotal numeric(10, 2) := 0;
  v_bulk_savings numeric(10, 2) := 0;
  v_delivery_fee numeric(10, 2) := 0;
  v_estimated_total numeric(10, 2) := 0;
  v_total_units integer := 0;
  v_line_count integer := 0;
  v_school text;
  v_destination text;
  v_pay_method text;
  v_pay_status text;
  v_new_stock integer;
begin
  -- Idempotency guard for Stripe Checkout redirect + webhook double-delivery
  if nullif(trim(p_stripe_session_id), '') is not null then
    select * into v_existing
    from public.orders
    where stripe_session_id = trim(p_stripe_session_id);

    if found then
      select count(*)::integer into v_existing_lines
      from public.order_items
      where order_id = v_existing.id;

      return jsonb_build_object(
        'orderId', v_existing.id,
        'refId', v_existing.order_ref,
        'district', v_existing.school_or_district,
        'po', coalesce(v_existing.po_number, 'Paid via Stripe'),
        'paymentMethod', v_existing.payment_method,
        'paymentStatus', v_existing.payment_status,
        'fulfillmentStatus', v_existing.fulfillment_status,
        'deliveryAddress', v_existing.delivery_address,
        'deliveryCity', v_existing.delivery_city,
        'deliveryZip', v_existing.delivery_zip,
        'deliveryZone', v_existing.delivery_zone,
        'subtotal', v_existing.subtotal,
        'bulkSavings', v_existing.bulk_savings,
        'deliveryFee', v_existing.delivery_fee,
        'estimatedTotal', v_existing.estimated_total,
        'totalUnits', v_existing.total_units,
        'lineCount', v_existing_lines
      );
    end if;
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Order must contain at least one item.';
  end if;

  v_school := coalesce(nullif(trim(p_school_or_district), ''), 'Northern California School District Buyer');
  v_destination := v_school || coalesce(' — ' || nullif(trim(p_delivery_city), ''), '');
  v_pay_method := case when p_payment_method = 'stripe_card' then 'stripe_card' else 'purchase_order' end;
  v_pay_status := case
    when p_payment_status in ('unpaid_po', 'pending_stripe', 'paid', 'refunded') then p_payment_status
    when v_pay_method = 'stripe_card' then 'paid'
    else 'unpaid_po'
  end;

  v_order_ref := 'TBD-EG-' || to_char(now(), 'YYMMDD') || '-' || lpad((floor(random() * 9000) + 1000)::int::text, 4, '0');

  -- Pass 1: validate products, stock inventory, and compute authoritative totals
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty is null or v_qty <= 0 or v_qty > 999 then
      raise exception 'Invalid quantity for product %.', coalesce(v_item->>'productId', 'unknown');
    end if;

    select *
    into v_product
    from public.products
    where id = (v_item->>'productId') and is_active = true
    for update;

    if not found then
      raise exception 'Product % is unavailable.', coalesce(v_item->>'productId', 'unknown');
    end if;

    if v_product.stock_quantity < v_qty then
      raise exception 'Only % % remaining in stock for %.',
        v_product.stock_quantity,
        lower(v_product.unit_plural),
        v_product.name;
    end if;

    v_discount_pct := 0;
    for v_tier in select * from jsonb_array_elements(v_product.bulk_tiers)
    loop
      if v_qty >= coalesce((v_tier->>'minQty')::integer, 1) then
        v_discount_pct := coalesce((v_tier->>'discountPct')::numeric, 0);
      end if;
    end loop;

    v_unit_price := round(v_product.base_price * (1 - v_discount_pct / 100.0), 2);
    v_line_raw := round(v_product.base_price * v_qty, 2);
    v_line_total := round(v_unit_price * v_qty, 2);

    v_raw_subtotal := v_raw_subtotal + v_line_raw;
    v_subtotal := v_subtotal + v_line_total;
    v_total_units := v_total_units + v_qty;
    v_line_count := v_line_count + 1;
  end loop;

  v_bulk_savings := round(v_raw_subtotal - v_subtotal, 2);
  v_delivery_fee := case when v_subtotal >= 500 then 0 else 45.00 end;
  v_estimated_total := round(v_subtotal + v_delivery_fee, 2);

  insert into public.orders (
    order_ref,
    school_or_district,
    contact_name,
    contact_email,
    contact_phone,
    po_number,
    delivery_address,
    delivery_city,
    delivery_zip,
    delivery_zone,
    requested_delivery_date,
    payment_method,
    payment_status,
    stripe_session_id,
    stripe_payment_intent_id,
    fulfillment_status,
    subtotal,
    bulk_savings,
    delivery_fee,
    estimated_total,
    total_units,
    status,
    notes
  )
  values (
    v_order_ref,
    v_school,
    nullif(trim(p_contact_name), ''),
    nullif(trim(p_contact_email), ''),
    nullif(trim(p_contact_phone), ''),
    nullif(trim(p_po_number), ''),
    nullif(trim(p_delivery_address), ''),
    nullif(trim(p_delivery_city), ''),
    nullif(trim(p_delivery_zip), ''),
    nullif(trim(p_delivery_zone), ''),
    p_requested_delivery_date,
    v_pay_method,
    v_pay_status,
    nullif(trim(p_stripe_session_id), ''),
    nullif(trim(p_stripe_payment_intent_id), ''),
    'received',
    v_subtotal,
    v_bulk_savings,
    v_delivery_fee,
    v_estimated_total,
    v_total_units,
    'submitted',
    nullif(trim(p_notes), '')
  )
  returning id into v_order_id;

  -- Pass 2: insert order_items, decrement stock, and record inventory movements
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;

    select *
    into v_product
    from public.products
    where id = (v_item->>'productId');

    v_discount_pct := 0;
    for v_tier in select * from jsonb_array_elements(v_product.bulk_tiers)
    loop
      if v_qty >= coalesce((v_tier->>'minQty')::integer, 1) then
        v_discount_pct := coalesce((v_tier->>'discountPct')::numeric, 0);
      end if;
    end loop;

    v_unit_price := round(v_product.base_price * (1 - v_discount_pct / 100.0), 2);
    v_line_total := round(v_unit_price * v_qty, 2);

    insert into public.order_items (
      order_id,
      product_id,
      sku,
      product_name,
      unit_label,
      quantity,
      base_unit_price,
      effective_unit_price,
      discount_pct,
      line_total
    )
    values (
      v_order_id,
      v_product.id,
      v_product.sku,
      v_product.name,
      v_product.unit_label,
      v_qty,
      v_product.base_price,
      v_unit_price,
      v_discount_pct,
      v_line_total
    );

    v_new_stock := v_product.stock_quantity - v_qty;

    update public.products
    set stock_quantity = v_new_stock
    where id = v_product.id;

    insert into public.inventory_movements (
      product_id,
      sku,
      product_name,
      delta,
      quantity_after,
      reason,
      reference,
      destination,
      notes
    )
    values (
      v_product.id,
      v_product.sku,
      v_product.name,
      -v_qty,
      v_new_stock,
      'order_placed',
      v_order_ref,
      v_destination,
      case when v_pay_method = 'stripe_card' then 'Paid online via Stripe' else coalesce('PO: ' || nullif(trim(p_po_number), ''), 'District PO Order') end
    );
  end loop;

  return jsonb_build_object(
    'orderId', v_order_id,
    'refId', v_order_ref,
    'district', v_school,
    'po', coalesce(nullif(trim(p_po_number), ''), case when v_pay_method = 'stripe_card' then 'Paid via Stripe' else 'Pending District PO #' end),
    'paymentMethod', v_pay_method,
    'paymentStatus', v_pay_status,
    'fulfillmentStatus', 'received',
    'deliveryAddress', nullif(trim(p_delivery_address), ''),
    'deliveryCity', nullif(trim(p_delivery_city), ''),
    'deliveryZip', nullif(trim(p_delivery_zip), ''),
    'deliveryZone', nullif(trim(p_delivery_zone), ''),
    'subtotal', v_subtotal,
    'bulkSavings', v_bulk_savings,
    'deliveryFee', v_delivery_fee,
    'estimatedTotal', v_estimated_total,
    'totalUnits', v_total_units,
    'lineCount', v_line_count
  );
end;
$$;

grant execute on function public.submit_school_order(
  text, text, text, text, text, text, text, text, text, date, text, text, text, text, text, jsonb
) to anon, authenticated;

-- ============================================================================
-- 7. STAFF OPERATIONS RPCs (Authenticated Only)
-- ============================================================================

-- 7A. Adjust Warehouse Inventory (Restock, Audit Adjustment, Shrinkage)
create or replace function public.admin_adjust_inventory(
  p_product_id text,
  p_delta integer,
  p_reason text default 'warehouse_restock',
  p_reference text default null,
  p_notes text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_product public.products%rowtype;
  v_new_qty integer;
  v_reason text;
begin
  if p_delta is null or p_delta = 0 then
    raise exception 'Stock adjustment delta cannot be zero.';
  end if;

  select * into v_product
  from public.products
  where id = p_product_id
  for update;

  if not found then
    raise exception 'Product % not found.', p_product_id;
  end if;

  v_new_qty := v_product.stock_quantity + p_delta;
  if v_new_qty < 0 then
    raise exception 'Cannot reduce stock below 0 (current: %, requested change: %).', v_product.stock_quantity, p_delta;
  end if;

  v_reason := case
    when p_reason in ('order_placed', 'warehouse_restock', 'manual_adjustment', 'order_cancelled', 'damaged_shrinkage') then p_reason
    else 'manual_adjustment'
  end;

  update public.products
  set stock_quantity = v_new_qty
  where id = v_product.id;

  insert into public.inventory_movements (
    product_id,
    sku,
    product_name,
    delta,
    quantity_after,
    reason,
    reference,
    destination,
    notes
  )
  values (
    v_product.id,
    v_product.sku,
    v_product.name,
    p_delta,
    v_new_qty,
    v_reason,
    coalesce(nullif(trim(p_reference), ''), 'ELK-GROVE-HUB'),
    'Elk Grove Warehouse',
    nullif(trim(p_notes), '')
  );

  return jsonb_build_object(
    'productId', v_product.id,
    'stockQuantity', v_new_qty
  );
end;
$$;

revoke all on function public.admin_adjust_inventory(text, integer, text, text, text) from public;
grant execute on function public.admin_adjust_inventory(text, integer, text, text, text) to authenticated;

-- 7B. Update Order Dispatch Status, Driver Route, Tracking Note & Payment Status
create or replace function public.admin_update_order_dispatch(
  p_order_id uuid,
  p_fulfillment_status text,
  p_payment_status text default null,
  p_assigned_driver text default null,
  p_tracking_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_item record;
  v_new_stock integer;
  v_pay_status text;
  v_legacy_status text;
begin
  if p_fulfillment_status not in ('received', 'packed', 'out_for_delivery', 'delivered', 'cancelled') then
    raise exception 'Invalid fulfillment status: %', p_fulfillment_status;
  end if;

  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'Order not found.';
  end if;

  v_pay_status := case
    when p_payment_status in ('unpaid_po', 'pending_stripe', 'paid', 'refunded') then p_payment_status
    else v_order.payment_status
  end;

  v_legacy_status := case p_fulfillment_status
    when 'delivered' then 'delivered'
    when 'cancelled' then 'cancelled'
    when 'out_for_delivery' then 'confirmed'
    when 'packed' then 'confirmed'
    else 'submitted'
  end;

  -- Restore stock if cancelling a previously active order
  if v_order.fulfillment_status <> 'cancelled' and p_fulfillment_status = 'cancelled' then
    for v_item in
      select * from public.order_items where order_id = v_order.id
    loop
      update public.products
      set stock_quantity = stock_quantity + v_item.quantity
      where id = v_item.product_id
      returning stock_quantity into v_new_stock;

      insert into public.inventory_movements (
        product_id,
        sku,
        product_name,
        delta,
        quantity_after,
        reason,
        reference,
        destination,
        notes
      )
      values (
        v_item.product_id,
        v_item.sku,
        v_item.product_name,
        v_item.quantity,
        v_new_stock,
        'order_cancelled',
        v_order.order_ref,
        v_order.school_or_district,
        'Stock automatically restored upon order cancellation'
      );
    end loop;
  end if;

  update public.orders
  set
    fulfillment_status = p_fulfillment_status,
    payment_status = v_pay_status,
    assigned_driver = nullif(trim(p_assigned_driver), ''),
    tracking_note = nullif(trim(p_tracking_note), ''),
    delivered_at = case
      when p_fulfillment_status = 'delivered' and delivered_at is null then now()
      else delivered_at
    end,
    status = v_legacy_status
  where id = v_order.id;

  return jsonb_build_object(
    'orderId', v_order.id,
    'orderRef', v_order.order_ref,
    'fulfillmentStatus', p_fulfillment_status,
    'paymentStatus', v_pay_status
  );
end;
$$;

revoke all on function public.admin_update_order_dispatch(uuid, text, text, text, text) from public;
grant execute on function public.admin_update_order_dispatch(uuid, text, text, text, text) to authenticated;

-- 7C. Create New Catalog Product from Staff Portal
create or replace function public.admin_create_product(
  p_id text,
  p_sku text,
  p_category text,
  p_name text,
  p_short_desc text,
  p_image_url text,
  p_unit_label text,
  p_unit_plural text,
  p_base_price numeric,
  p_smart_snacks boolean default false,
  p_stock_quantity integer default 0,
  p_reorder_point integer default 15,
  p_badges jsonb default '[]'::jsonb,
  p_quick_specs jsonb default '[]'::jsonb,
  p_specs jsonb default '[]'::jsonb,
  p_bulk_tiers jsonb default '[]'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sort integer;
begin
  select coalesce(max(sort_order), 0) + 1 into v_sort from public.products;

  insert into public.products (
    id, sku, category, name, short_desc, image_url,
    unit_label, unit_plural, base_price, smart_snacks,
    stock_quantity, reorder_point, stock_status,
    badges, quick_specs, specs, bulk_tiers, sort_order
  )
  values (
    p_id, p_sku, p_category, p_name, p_short_desc, p_image_url,
    p_unit_label, p_unit_plural, p_base_price, p_smart_snacks,
    greatest(0, p_stock_quantity), greatest(0, p_reorder_point), 'In Stock — Elk Grove Hub',
    coalesce(p_badges, '[]'::jsonb),
    coalesce(p_quick_specs, '[]'::jsonb),
    coalesce(p_specs, '[]'::jsonb),
    coalesce(p_bulk_tiers, '[]'::jsonb),
    v_sort
  );

  if p_stock_quantity > 0 then
    insert into public.inventory_movements (
      product_id, sku, product_name, delta, quantity_after,
      reason, reference, destination, notes
    )
    values (
      p_id, p_sku, p_name, p_stock_quantity, p_stock_quantity,
      'warehouse_restock', 'OPENING-STOCK', 'Elk Grove Warehouse',
      'Initial product catalog stock'
    );
  end if;

  return jsonb_build_object('productId', p_id, 'sku', p_sku);
end;
$$;

revoke all on function public.admin_create_product(text, text, text, text, text, text, text, text, numeric, boolean, integer, integer, jsonb, jsonb, jsonb, jsonb) from public;
grant execute on function public.admin_create_product(text, text, text, text, text, text, text, text, numeric, boolean, integer, integer, jsonb, jsonb, jsonb, jsonb) to authenticated;

-- 7D. New School District Expansion Inquiries (Demo, Sample Kit & W-9 Requests)
create table if not exists public.district_inquiries (
  id uuid primary key default gen_random_uuid(),
  inquiry_ref text unique not null,
  district_name text not null,
  contact_name_title text not null,
  work_email text not null,
  phone text not null,
  campus_count text not null,
  message text,
  send_w9_pfs boolean not null default true,
  status text not null default 'new' check (status in ('new', 'contacted', 'scheduled', 'closed')),
  created_at timestamptz not null default now()
);

create index if not exists idx_district_inquiries_created on public.district_inquiries (created_at desc);

alter table public.district_inquiries enable row level security;

drop policy if exists "Staff can view district inquiries" on public.district_inquiries;
create policy "Staff can view district inquiries"
  on public.district_inquiries
  for select
  to authenticated
  using (true);

create or replace function public.submit_district_inquiry(
  p_district_name text,
  p_contact_name_title text,
  p_work_email text,
  p_phone text,
  p_campus_count text,
  p_message text default null,
  p_send_w9_pfs boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_ref text;
  v_district text;
begin
  v_district := nullif(trim(p_district_name), '');
  if v_district is null then
    raise exception 'School District Name is required.';
  end if;

  v_ref := 'INQ-TBD-' || to_char(now(), 'YYMMDD') || '-' || lpad((floor(random() * 9000) + 1000)::int::text, 4, '0');

  insert into public.district_inquiries (
    inquiry_ref,
    district_name,
    contact_name_title,
    work_email,
    phone,
    campus_count,
    message,
    send_w9_pfs
  )
  values (
    v_ref,
    v_district,
    coalesce(nullif(trim(p_contact_name_title), ''), 'Nutrition Services Contact'),
    coalesce(nullif(trim(p_work_email), ''), ''),
    coalesce(nullif(trim(p_phone), ''), ''),
    coalesce(nullif(trim(p_campus_count), ''), '1–3 Campuses'),
    nullif(trim(p_message), ''),
    coalesce(p_send_w9_pfs, true)
  )
  returning id into v_id;

  return jsonb_build_object(
    'inquiryId', v_id,
    'refId', v_ref,
    'districtName', v_district,
    'sendW9Pfs', coalesce(p_send_w9_pfs, true)
  );
end;
$$;

grant execute on function public.submit_district_inquiry(text, text, text, text, text, text, boolean) to anon, authenticated;

-- ============================================================================
-- 8. SEED / REBRAND ELK GROVE K-12 CATALOG (Preserves Live Stock if Re-run)
-- ============================================================================
insert into public.products (
  id, sku, category, name, short_desc, image_url, unit_label, unit_plural,
  base_price, smart_snacks, stock_quantity, reorder_point, stock_status,
  badges, quick_specs, specs, bulk_tiers, sort_order
)
values
  (
    'conc-blue-razz-100', 'TBD-FJ-BR100', 'concentrates',
    'Blue Raspberry 100% Fruit Juice Slushie Base',
    'USDA Smart Snacks compliant 100% fruit juice concentrate with natural flavors and zero added sugar. Top seller for elementary and middle school lunch lines.',
    '/images/concentrate-blue-raspberry.jpg', 'Case', 'Cases', 84.00, true, 48, 15, 'In Stock — Elk Grove Hub',
    '["100% Fruit Juice","USDA Smart Snacks"]'::jsonb,
    '[{"label":"Case Pack","value":"6 × 0.5 Gal"},{"label":"Servings / Case","value":"240 (8 oz)"},{"label":"Cost / Serving","value":"$0.35"}]'::jsonb,
    '[{"label":"Case Size","value":"6 × 0.5-Gallon Cartons (3.0 Gal Concentrate)"},{"label":"Mix Ratio","value":"4:1 (4 Parts Water : 1 Part Concentrate)"},{"label":"Finished Yield","value":"15.0 Gallons (1,920 fl oz)"},{"label":"Servings per Case","value":"240 servings (8 oz) or 480 servings (4 oz)"},{"label":"USDA Crediting","value":"1/2 Cup Fruit Credit per 4 fl oz • Smart Snacks Compliant"},{"label":"Nutrition Notes","value":"100% Juice Blend, No Added Sugar, No High-Fructose Corn Syrup"},{"label":"Shelf Life","value":"12 Months Ambient Unopened (Shelf-Stable)"},{"label":"Case Weight","value":"29 lbs"}]'::jsonb,
    '[{"minQty":1,"maxQty":4,"discountPct":0,"label":"1–4 Cases"},{"minQty":5,"maxQty":9,"discountPct":6,"label":"5–9 Cases (Save 6%)"},{"minQty":10,"maxQty":null,"discountPct":12,"label":"10+ Cases (Save 12%)"}]'::jsonb,
    1
  ),
  (
    'conc-strawberry-100', 'TBD-FJ-SB100', 'concentrates',
    'Strawberry Banana 100% Fruit Juice Slushie Base',
    'Smooth, naturally sweet 100% fruit juice slushie concentrate formulated for K-12 meal programs. Smooth freeze consistency with no artificial dyes.',
    '/images/concentrate-strawberry.jpg', 'Case', 'Cases', 86.00, true, 42, 15, 'In Stock — Elk Grove Hub',
    '["100% Fruit Juice","USDA Smart Snacks"]'::jsonb,
    '[{"label":"Case Pack","value":"6 × 0.5 Gal"},{"label":"Servings / Case","value":"240 (8 oz)"},{"label":"Cost / Serving","value":"$0.36"}]'::jsonb,
    '[{"label":"Case Size","value":"6 × 0.5-Gallon Cartons (3.0 Gal Concentrate)"},{"label":"Mix Ratio","value":"4:1 (4 Parts Water : 1 Part Concentrate)"},{"label":"Finished Yield","value":"15.0 Gallons (1,920 fl oz)"},{"label":"Servings per Case","value":"240 servings (8 oz) or 480 servings (4 oz)"},{"label":"USDA Crediting","value":"1/2 Cup Fruit Credit per 4 fl oz • Smart Snacks Compliant"},{"label":"Nutrition Notes","value":"100% Fruit Juice, Natural Color (Vegetable Juice), Gluten-Free"},{"label":"Shelf Life","value":"12 Months Ambient Unopened"},{"label":"Case Weight","value":"29 lbs"}]'::jsonb,
    '[{"minQty":1,"maxQty":4,"discountPct":0,"label":"1–4 Cases"},{"minQty":5,"maxQty":9,"discountPct":6,"label":"5–9 Cases (Save 6%)"},{"minQty":10,"maxQty":null,"discountPct":12,"label":"10+ Cases (Save 12%)"}]'::jsonb,
    2
  ),
  (
    'conc-mango-100', 'TBD-FJ-MG100', 'concentrates',
    'Tropical Mango 100% Fruit Juice Slushie Base',
    'Bright California-favorite mango juice blend engineered for fast freeze recovery during peak high-school lunch rushes. Full Smart Snacks documentation included.',
    '/images/concentrate-mango.jpg', 'Case', 'Cases', 88.00, true, 36, 15, 'In Stock — Elk Grove Hub',
    '["100% Fruit Juice","USDA Smart Snacks"]'::jsonb,
    '[{"label":"Case Pack","value":"6 × 0.5 Gal"},{"label":"Servings / Case","value":"240 (8 oz)"},{"label":"Cost / Serving","value":"$0.37"}]'::jsonb,
    '[{"label":"Case Size","value":"6 × 0.5-Gallon Cartons (3.0 Gal Concentrate)"},{"label":"Mix Ratio","value":"4:1 (4 Parts Water : 1 Part Concentrate)"},{"label":"Finished Yield","value":"15.0 Gallons (1,920 fl oz)"},{"label":"Servings per Case","value":"240 servings (8 oz) or 480 servings (4 oz)"},{"label":"USDA Crediting","value":"1/2 Cup Fruit Credit per 4 fl oz • Smart Snacks Compliant"},{"label":"Nutrition Notes","value":"100% Juice Blend, Vitamin C Fortified, Allergen-Free"},{"label":"Shelf Life","value":"12 Months Ambient Unopened"},{"label":"Case Weight","value":"29.5 lbs"}]'::jsonb,
    '[{"minQty":1,"maxQty":4,"discountPct":0,"label":"1–4 Cases"},{"minQty":5,"maxQty":9,"discountPct":6,"label":"5–9 Cases (Save 6%)"},{"minQty":10,"maxQty":null,"discountPct":12,"label":"10+ Cases (Save 12%)"}]'::jsonb,
    3
  ),
  (
    'conc-cherry-100', 'TBD-FJ-WC100', 'concentrates',
    'Wild Cherry 100% Fruit Juice Slushie Base',
    'Crisp, tart wild cherry 100% fruit juice concentrate with rich color and smooth granita texture. Ideal for middle and high school a la carte service.',
    '/images/concentrate-cherry.jpg', 'Case', 'Cases', 84.00, true, 34, 15, 'In Stock — Elk Grove Hub',
    '["100% Fruit Juice","USDA Smart Snacks"]'::jsonb,
    '[{"label":"Case Pack","value":"6 × 0.5 Gal"},{"label":"Servings / Case","value":"240 (8 oz)"},{"label":"Cost / Serving","value":"$0.35"}]'::jsonb,
    '[{"label":"Case Size","value":"6 × 0.5-Gallon Cartons (3.0 Gal Concentrate)"},{"label":"Mix Ratio","value":"4:1 (4 Parts Water : 1 Part Concentrate)"},{"label":"Finished Yield","value":"15.0 Gallons (1,920 fl oz)"},{"label":"Servings per Case","value":"240 servings (8 oz) or 480 servings (4 oz)"},{"label":"USDA Crediting","value":"1/2 Cup Fruit Credit per 4 fl oz • Smart Snacks Compliant"},{"label":"Nutrition Notes","value":"100% Fruit Juice, Zero Added Sugars, Dye-Free"},{"label":"Shelf Life","value":"12 Months Ambient Unopened"},{"label":"Case Weight","value":"29 lbs"}]'::jsonb,
    '[{"minQty":1,"maxQty":4,"discountPct":0,"label":"1–4 Cases"},{"minQty":5,"maxQty":9,"discountPct":6,"label":"5–9 Cases (Save 6%)"},{"minQty":10,"maxQty":null,"discountPct":12,"label":"10+ Cases (Save 12%)"}]'::jsonb,
    4
  ),
  (
    'conc-blue-razz-classic', 'TBD-SY-BR51', 'concentrates',
    'Classic Blue Raspberry Slushie Syrup (5:1)',
    'High-yield 5:1 concession slushie syrup designed for athletic boosters, evening events, and fundraising stands with ultra-low per-cup cost.',
    '/images/concentrate-blue-raspberry.jpg', 'Case', 'Cases', 68.00, false, 60, 15, 'In Stock — Elk Grove Hub',
    '["High-Yield 5:1","Athletics & Events"]'::jsonb,
    '[{"label":"Case Pack","value":"4 × 1 Gal"},{"label":"Servings / Case","value":"384 (8 oz)"},{"label":"Cost / Serving","value":"$0.18"}]'::jsonb,
    '[{"label":"Case Size","value":"4 × 1-Gallon HDPE Jugs (4.0 Gal Syrup)"},{"label":"Mix Ratio","value":"5:1 (5 Parts Water : 1 Part Syrup)"},{"label":"Finished Yield","value":"24.0 Gallons (3,072 fl oz)"},{"label":"Servings per Case","value":"384 servings (8 oz) or 256 servings (12 oz)"},{"label":"Recommended Use","value":"High School Athletics, Concession Stands, After-School Events"},{"label":"Brix Target","value":"13.5°–14.5° Brix for Optimal Freeze Protection"},{"label":"Shelf Life","value":"18 Months Ambient Unopened"},{"label":"Case Weight","value":"43 lbs"}]'::jsonb,
    '[{"minQty":1,"maxQty":4,"discountPct":0,"label":"1–4 Cases"},{"minQty":5,"maxQty":9,"discountPct":6,"label":"5–9 Cases (Save 6%)"},{"minQty":10,"maxQty":null,"discountPct":12,"label":"10+ Cases (Save 12%)"}]'::jsonb,
    5
  ),
  (
    'conc-mango-chamoy-classic', 'TBD-SY-MC51', 'concentrates',
    'Mango Fiesta Concession Slushie Syrup (5:1)',
    'Bold, sweet-tangy mango slushie syrup built for Northern California stadium concessions and school fundraisers. Pairs easily with Tajín or chamoy toppings.',
    '/images/concentrate-mango.jpg', 'Case', 'Cases', 72.00, false, 52, 15, 'In Stock — Elk Grove Hub',
    '["High-Yield 5:1","Athletics & Events"]'::jsonb,
    '[{"label":"Case Pack","value":"4 × 1 Gal"},{"label":"Servings / Case","value":"384 (8 oz)"},{"label":"Cost / Serving","value":"$0.19"}]'::jsonb,
    '[{"label":"Case Size","value":"4 × 1-Gallon HDPE Jugs (4.0 Gal Syrup)"},{"label":"Mix Ratio","value":"5:1 (5 Parts Water : 1 Part Syrup)"},{"label":"Finished Yield","value":"24.0 Gallons (3,072 fl oz)"},{"label":"Servings per Case","value":"384 servings (8 oz) or 256 servings (12 oz)"},{"label":"Recommended Use","value":"Concession Stands, Student Store Events, Summer Programs"},{"label":"Brix Target","value":"13.5°–14.5° Brix"},{"label":"Shelf Life","value":"18 Months Ambient Unopened"},{"label":"Case Weight","value":"43 lbs"}]'::jsonb,
    '[{"minQty":1,"maxQty":4,"discountPct":0,"label":"1–4 Cases"},{"minQty":5,"maxQty":9,"discountPct":6,"label":"5–9 Cases (Save 6%)"},{"minQty":10,"maxQty":null,"discountPct":12,"label":"10+ Cases (Save 12%)"}]'::jsonb,
    6
  ),
  (
    'mach-vf100-single', 'TBD-EQ-100S', 'machines',
    'TB-100 Single-Bowl Commercial Slushie Machine',
    'Compact 3.2-gallon countertop granita freezer engineered for elementary campuses, snack bars, and satellite serving lines with tight counter footprints.',
    '/images/machine-single.jpg', 'Unit', 'Units', 1695.00, false, 7, 3, 'Ships in 24–48 Hrs — Elk Grove',
    '["NSF / UL Listed","115V Plug & Play"]'::jsonb,
    '[{"label":"Capacity","value":"1 × 3.2 Gal (12L)"},{"label":"Electrical","value":"115V / 6.5A"},{"label":"Output","value":"~95 cups / hr"}]'::jsonb,
    '[{"label":"Hopper Configuration","value":"Single Bowl — 3.2 Gallon (12L) BPA-Free Polycarbonate"},{"label":"Hourly Output","value":"Up to 95 servings/hr (8 oz) after initial 45-min freeze"},{"label":"Electrical","value":"115V / 60Hz / 6.5 Amps • Standard NEMA 5-15P Plug"},{"label":"Dimensions (W × D × H)","value":"11.0\" W × 21.0\" D × 32.0\" H"},{"label":"Net Weight","value":"62 lbs"},{"label":"Controls & Modes","value":"Slush Freeze Mode, Overnight Refrigerated Standby Mode, LED Lid"},{"label":"Certifications","value":"NSF-6 Sanitary Listed, UL / cUL Commercial Certified"},{"label":"Warranty & Service","value":"2-Year Parts & Labor • 5-Year Compressor • Elk Grove Local Techs"}]'::jsonb,
    '[{"minQty":1,"maxQty":1,"discountPct":0,"label":"1 Unit"},{"minQty":2,"maxQty":4,"discountPct":5,"label":"2–4 Units (Save 5%)"},{"minQty":5,"maxQty":null,"discountPct":9,"label":"5+ District Rollout (Save 9%)"}]'::jsonb,
    7
  ),
  (
    'mach-vf200-double', 'TBD-EQ-200D', 'machines',
    'TB-200 Double-Bowl Commercial Slushie Machine',
    'Our most popular K-12 school cafeteria unit. Dual independent 3.2-gallon bowls let you serve two 100% fruit juice flavors simultaneously on a standard 15A outlet.',
    '/images/machine-double.jpg', 'Unit', 'Units', 2495.00, false, 9, 3, 'In Stock — Elk Grove Warehouse',
    '["Most Popular K-12","NSF / UL Listed"]'::jsonb,
    '[{"label":"Capacity","value":"2 × 3.2 Gal (24L)"},{"label":"Electrical","value":"115V / 11A"},{"label":"Output","value":"~190 cups / hr"}]'::jsonb,
    '[{"label":"Hopper Configuration","value":"Double Bowl — 2 × 3.2 Gallon (24L Total) Independent Controls"},{"label":"Hourly Output","value":"Up to 190 servings/hr (8 oz) continuous lunch service"},{"label":"Electrical","value":"115V / 60Hz / 11.0 Amps • Standard NEMA 5-15P Plug"},{"label":"Dimensions (W × D × H)","value":"16.0\" W × 21.0\" D × 32.0\" H"},{"label":"Net Weight","value":"106 lbs"},{"label":"Sanitation Design","value":"Tool-Free Bowl Removal, Stainless Evaporator, Lockable Lids"},{"label":"Certifications","value":"NSF-6 Sanitary Listed, UL / cUL Commercial Certified"},{"label":"Warranty & Service","value":"2-Year Parts & Labor • 5-Year Compressor • Free Elk Grove Setup"}]'::jsonb,
    '[{"minQty":1,"maxQty":1,"discountPct":0,"label":"1 Unit"},{"minQty":2,"maxQty":4,"discountPct":5,"label":"2–4 Units (Save 5%)"},{"minQty":5,"maxQty":null,"discountPct":9,"label":"5+ District Rollout (Save 9%)"}]'::jsonb,
    8
  ),
  (
    'mach-vf300-triple', 'TBD-EQ-300T', 'machines',
    'TB-300 Triple-Bowl High-Volume Slushie Machine',
    'Heavy-duty 3-bowl commercial freezer built for large comprehensive high schools (1,500+ students). Rapid freeze recovery handles back-to-back lunch bells effortlessly.',
    '/images/machine-triple.jpg', 'Unit', 'Units', 3295.00, false, 5, 3, 'In Stock — Elk Grove Warehouse',
    '["High-School Volume","NSF / UL Listed"]'::jsonb,
    '[{"label":"Capacity","value":"3 × 3.2 Gal (36L)"},{"label":"Electrical","value":"115V / 14.5A"},{"label":"Output","value":"~285 cups / hr"}]'::jsonb,
    '[{"label":"Hopper Configuration","value":"Triple Bowl — 3 × 3.2 Gallon (36L Total) Independent Controls"},{"label":"Hourly Output","value":"Up to 285 servings/hr (8 oz) high-throughput dispensing"},{"label":"Electrical","value":"115V / 60Hz / 14.5 Amps • Dedicated 20A Circuit (NEMA 5-20P)"},{"label":"Dimensions (W × D × H)","value":"24.0\" W × 21.0\" D × 32.0\" H"},{"label":"Net Weight","value":"148 lbs"},{"label":"Cooling System","value":"High-Efficiency R290 Natural Refrigerant + Dual Condenser Fans"},{"label":"Certifications","value":"NSF-6 Sanitary Listed, UL / cUL Commercial Certified"},{"label":"Warranty & Service","value":"2-Year Parts & Labor • 5-Year Compressor • Loaner Unit Program"}]'::jsonb,
    '[{"minQty":1,"maxQty":1,"discountPct":0,"label":"1 Unit"},{"minQty":2,"maxQty":4,"discountPct":5,"label":"2–4 Units (Save 5%)"},{"minQty":5,"maxQty":null,"discountPct":9,"label":"5+ District Rollout (Save 9%)"}]'::jsonb,
    9
  ),
  (
    'sup-cups-12oz', 'TBD-SP-CUP12', 'supplies',
    '12 oz Clear PET Slushie Cups & Dome Lids Combo',
    'Crack-resistant crystal-clear PET cups paired with snap-fit wide-hole dome lids. Recyclable #1 PET with fill-line marking for consistent 8 oz K-12 portion control.',
    '/images/supplies-cups.jpg', 'Case', 'Cases', 98.00, false, 75, 15, 'In Stock — Elk Grove Hub',
    '["Portion-Line Marked","1,000 Sets / Case"]'::jsonb,
    '[{"label":"Pack Size","value":"1,000 Sets"},{"label":"Unit Cost","value":"$0.10 / set"},{"label":"Material","value":"Clear #1 PET"}]'::jsonb,
    '[{"label":"Case Pack","value":"1,000 Clear 12 oz Cups + 1,000 Wide-Hole Dome Lids"},{"label":"Inner Sleeve Pack","value":"20 Sleeves × 50 Cups + 20 Sleeves × 50 Lids"},{"label":"Cost per Cup & Lid Set","value":"$0.098 per set (base tier)"},{"label":"Material","value":"BPA-Free Crystal-Clear #1 Recyclable PET Plastic"},{"label":"Portion Aid","value":"Subtle 8 fl oz fill-line ring for USDA Smart Snacks compliance"},{"label":"Case Weight","value":"31 lbs"}]'::jsonb,
    '[{"minQty":1,"maxQty":4,"discountPct":0,"label":"1–4 Cases"},{"minQty":5,"maxQty":9,"discountPct":6,"label":"5–9 Cases (Save 6%)"},{"minQty":10,"maxQty":null,"discountPct":10,"label":"10+ Cases (Save 10%)"}]'::jsonb,
    10
  ),
  (
    'sup-straws-spoon', 'TBD-SP-STR2K', 'supplies',
    '8" Jumbo Individually Wrapped Spoon Straws',
    'Sanitary paper-wrapped wide-bore slushie spoon straws in bright assorted colors. Meets California K-12 school cafeteria hygiene standards.',
    '/images/supplies-straws.jpg', 'Case', 'Cases', 34.00, false, 90, 15, 'In Stock — Elk Grove Hub',
    '["Individually Wrapped","2,000 / Case"]'::jsonb,
    '[{"label":"Pack Size","value":"2,000 / Case"},{"label":"Unit Cost","value":"$0.017 / straw"},{"label":"Length","value":"8\" Jumbo Bore"}]'::jsonb,
    '[{"label":"Case Pack","value":"2,000 Spoon Straws (4 Dispenser Boxes × 500)"},{"label":"Dimensions","value":"8.0\" Length × 7mm Wide-Bore Diameter"},{"label":"Sanitation","value":"100% Individually Paper-Wrapped for Student Self-Service"},{"label":"Colors","value":"Assorted Blue, Red, Yellow, and Green"},{"label":"Compatibility","value":"Fits 8 oz, 12 oz, and 16 oz Dome Lid Cups"},{"label":"Case Weight","value":"8.5 lbs"}]'::jsonb,
    '[{"minQty":1,"maxQty":4,"discountPct":0,"label":"1–4 Cases"},{"minQty":5,"maxQty":9,"discountPct":6,"label":"5–9 Cases (Save 6%)"},{"minQty":10,"maxQty":null,"discountPct":10,"label":"10+ Cases (Save 10%)"}]'::jsonb,
    11
  ),
  (
    'sup-gasket-kit', 'TBD-PT-GSK12', 'supplies',
    'Commercial Bowl Seal & Gasket Maintenance Kit',
    'Preventative semester maintenance kit for single, double, and triple-bowl 12L slushie dispensers. Prevents leaks and extends compressor & auger life.',
    '/images/supplies-gasket-kit.jpg', 'Kit', 'Kits', 49.00, false, 32, 8, 'In Stock — Elk Grove Hub',
    '["NSF H1 Food-Grade","OEM Fit"]'::jsonb,
    '[{"label":"Contents","value":"4-Piece Kit"},{"label":"Fits Models","value":"TB-100/200/300"},{"label":"Recommended","value":"1 Kit / Bowl / Yr"}]'::jsonb,
    '[{"label":"Kit Contents","value":"1× Main Silicone Bowl Gasket, 2× Piston O-Rings, 1× Auger Spring, 1× 4 oz NSF H1 Food-Grade Lube"},{"label":"Machine Compatibility","value":"Fits TB-100, TB-200, TB-300 & Standard 12L Commercial Slushie Hoppers"},{"label":"Material Grade","value":"FDA & NSF Food-Contact Certified Silicone & EPDM"},{"label":"Maintenance Cycle","value":"Replace every 6–12 months per active bowl to prevent syrup seepage"},{"label":"Installation Time","value":"Under 5 minutes — no specialty tools required"}]'::jsonb,
    '[{"minQty":1,"maxQty":3,"discountPct":0,"label":"1–3 Kits"},{"minQty":4,"maxQty":null,"discountPct":10,"label":"4+ Kits (Save 10%)"}]'::jsonb,
    12
  )
on conflict (id) do update
set
  sku = excluded.sku,
  name = excluded.name,
  quick_specs = excluded.quick_specs,
  specs = excluded.specs,
  reorder_point = excluded.reorder_point;
