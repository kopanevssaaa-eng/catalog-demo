-- Выполните в SQL Editor. После создания пользователя в Authentication → Users
-- добавьте его ID через следующий запрос (замените UUID):
-- insert into public.catalog_admins(user_id) values ('UUID_ПОЛЬЗОВАТЕЛЯ');
create table if not exists public.catalog_admins (user_id uuid primary key references auth.users(id));
alter table public.catalog_admins enable row level security;
create policy "admin sees own record" on public.catalog_admins for select to authenticated using (user_id = auth.uid());
create table if not exists public.catalog (id integer primary key default 1 check (id = 1), products jsonb not null default '[]'::jsonb);
alter table public.catalog enable row level security;
create policy "public read" on public.catalog for select to anon, authenticated using (true);
create policy "admin update" on public.catalog for update to authenticated using (exists (select 1 from public.catalog_admins where user_id = auth.uid())) with check (exists (select 1 from public.catalog_admins where user_id = auth.uid()));
insert into public.catalog(id,products) values (1, '[{"name":"Газировка Кола 1 л","image":"","variants":[{"name":"Классическая","price":120,"stock":5},{"name":"Вишня","price":120,"stock":3}]},{"name":"Сок 1 л","image":"","variants":[{"name":"Яблочный","price":150,"stock":4},{"name":"Апельсиновый","price":150,"stock":4}]}]') on conflict (id) do nothing;
