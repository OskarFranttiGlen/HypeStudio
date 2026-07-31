-- 0009_table_grants.sql
-- Migrations created tables without Postgres role grants. service_role needs
-- table privileges even though it bypasses RLS; otherwise REST returns 42501.

grant usage on schema public to postgres, anon, authenticated, service_role;

grant all on all tables in schema public to postgres, service_role;
grant all on all sequences in schema public to postgres, service_role;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on all tables in schema public to anon;

alter default privileges for role postgres in schema public
  grant all on tables to postgres, service_role;

alter default privileges for role postgres in schema public
  grant all on sequences to postgres, service_role;

alter default privileges for role postgres in schema public
  grant select, insert, update, delete on tables to authenticated;

alter default privileges for role postgres in schema public
  grant select on tables to anon;
