do $$
declare
  target_user uuid;
  salary_category uuid;
  freelance_category uuid;
  food_category uuid;
  groceries_category uuid;
  housing_category uuid;
  visa_card uuid;
  mp_wallet uuid;
  salary_tx uuid;
  freelance_tx uuid;
  grocery_tx uuid;
  rent_tx uuid;
  notebook_tx uuid;
begin
  select id
  into target_user
  from auth.users
  order by created_at asc
  limit 1;

  if target_user is null then
    raise notice 'Primero creá un usuario en Supabase Auth y luego corré seed.sql';
    return;
  end if;

  perform public.seed_default_categories(target_user);

  select id into salary_category
  from public.categories
  where user_id = target_user and name = 'Sueldo'
  limit 1;

  select id into freelance_category
  from public.categories
  where user_id = target_user and name = 'Freelance'
  limit 1;

  select id into food_category
  from public.categories
  where user_id = target_user and name = 'Comida'
  limit 1;

  select id into groceries_category
  from public.categories
  where user_id = target_user and name = 'Supermercado'
  limit 1;

  select id into housing_category
  from public.categories
  where user_id = target_user and name = 'Vivienda'
  limit 1;

  insert into public.wallets (user_id, name, provider, balance, monthly_yield_rate, color)
  values
    (target_user, 'Mercado Pago', 'Mercado Pago', 480000, 3.80, '#0f766e'),
    (target_user, 'Ualá', 'Ualá', 190000, 3.20, '#2563eb')
  returning id into mp_wallet;

  insert into public.credit_cards (user_id, name, brand, limit_amount, closing_day, due_day, color)
  values
    (target_user, 'Visa Santander', 'Visa', 3500000, 22, 4, '#2563eb')
  returning id into visa_card;

  insert into public.transactions (user_id, category_id, amount, date, type, payment_method, notes)
  values
    (target_user, salary_category, 1950000, current_date - interval '18 day', 'income', 'wallet', 'Sueldo del mes')
  returning id into salary_tx;

  insert into public.transactions (user_id, category_id, amount, date, type, payment_method, notes)
  values
    (target_user, freelance_category, 240000, current_date - interval '9 day', 'income', 'wallet', 'Proyecto UX fintech')
  returning id into freelance_tx;

  insert into public.transactions (user_id, category_id, amount, date, type, payment_method, notes)
  values
    (target_user, groceries_category, 198000, current_date - interval '14 day', 'expense', 'wallet', 'Compra mensual')
  returning id into grocery_tx;

  insert into public.transactions (user_id, category_id, amount, date, type, payment_method, notes)
  values
    (target_user, housing_category, 420000, current_date - interval '16 day', 'expense', 'wallet', 'Alquiler')
  returning id into rent_tx;

  insert into public.transactions (
    user_id,
    category_id,
    credit_card_id,
    amount,
    date,
    type,
    payment_method,
    notes,
    installments_count
  )
  values
    (target_user, food_category, visa_card, 852000, current_date - interval '12 day', 'expense', 'credit_card', 'Notebook trabajo', 6)
  returning id into notebook_tx;

  insert into public.installments (
    user_id,
    credit_card_id,
    transaction_id,
    purchase_name,
    purchase_date,
    total_installments,
    installment_number,
    amount,
    due_month,
    is_paid
  )
  values
    (target_user, visa_card, notebook_tx, 'Notebook trabajo', current_date - interval '12 day', 6, 1, 142000, to_char(current_date, 'YYYY-MM'), false),
    (target_user, visa_card, notebook_tx, 'Notebook trabajo', current_date - interval '12 day', 6, 2, 142000, to_char(current_date + interval '1 month', 'YYYY-MM'), false),
    (target_user, visa_card, notebook_tx, 'Notebook trabajo', current_date - interval '12 day', 6, 3, 142000, to_char(current_date + interval '2 month', 'YYYY-MM'), false),
    (target_user, visa_card, notebook_tx, 'Notebook trabajo', current_date - interval '12 day', 6, 4, 142000, to_char(current_date + interval '3 month', 'YYYY-MM'), false),
    (target_user, visa_card, notebook_tx, 'Notebook trabajo', current_date - interval '12 day', 6, 5, 142000, to_char(current_date + interval '4 month', 'YYYY-MM'), false),
    (target_user, visa_card, notebook_tx, 'Notebook trabajo', current_date - interval '12 day', 6, 6, 142000, to_char(current_date + interval '5 month', 'YYYY-MM'), false);

  raise notice 'Seed cargado para el usuario %', target_user;
end $$;
