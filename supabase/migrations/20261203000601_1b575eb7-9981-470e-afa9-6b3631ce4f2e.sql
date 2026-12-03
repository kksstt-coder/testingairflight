create type public.app_role as enum ('admin','user');
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (auth.uid() = user_id);

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  status text not null default 'Issued',
  trip_type text not null default 'One Way',
  out_departure_city text not null,
  out_arrival_city text not null,
  out_departure_date date not null,
  out_departure_time text not null,
  out_arrival_date date not null,
  out_arrival_time text not null,
  out_airline text not null default 'Air Thanlwin',
  out_flight_number text not null,
  ret_departure_city text,
  ret_arrival_city text,
  ret_departure_date date,
  ret_departure_time text,
  ret_arrival_date date,
  ret_arrival_time text,
  ret_airline text,
  ret_flight_number text,
  passenger_name text not null,
  passenger_last_name text not null,
  ticket_number text not null unique,
  fare numeric not null default 0,
  taxes numeric not null default 0,
  total_amount numeric not null default 0,
  currency text not null default 'MMK',
  passenger_count integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.bookings to authenticated;
grant all on public.bookings to service_role;
alter table public.bookings enable row level security;
create policy "Admins manage bookings" on public.bookings for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create or replace function public.update_updated_at_column() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;
create trigger bookings_updated_at before update on public.bookings for each row execute function public.update_updated_at_column();

insert into public.bookings (reference,status,trip_type,out_departure_city,out_arrival_city,out_departure_date,out_departure_time,out_arrival_date,out_arrival_time,out_flight_number,passenger_name,passenger_last_name,ticket_number,fare,taxes,total_amount)
values ('O0ZIBD','Issued','One Way','Myitkyina (MYT)','Mandalay (MDL)','2025-12-18','12:05','2025-12-18','13:15','ST 813','MYO Mr. CHIT','CHIT','3632416461632',470000,141000,611000);