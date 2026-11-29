-- TEJAS individual PAN nullability — READ-ONLY preflight
-- Do not run on Production unless Owner explicitly targets zapccpipwxduzlnvjdmy
-- and confirms the browser URL project ref. SELECT only.

select current_database() as db,
       current_user as role;

select n.nspname as schema_name,
       c.relname as table_name,
       a.attname as column_name,
       pg_get_expr(d.adbin, d.adrelid) as default_expr,
       a.attnotnull as not_null
from pg_attribute a
join pg_class c on c.oid = a.attrelid
join pg_namespace n on n.oid = c.relnamespace
left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
where n.nspname = 'public'
  and c.relname = 'tejas_schools'
  and a.attname = 'pan'
  and a.attnum > 0
  and not a.attisdropped;

select conname,
       pg_get_constraintdef(oid) as definition
from pg_constraint
where conrelid = 'public.tejas_schools'::regclass
  and pg_get_constraintdef(oid) ilike '%pan%';

select indexname, indexdef
from pg_indexes
where schemaname = 'public'
  and tablename = 'tejas_schools'
  and indexdef ilike '%pan%';

-- Aggregate occupancy only — no PAN values, names, or contact fields.
select count(*)::bigint as school_rows,
       count(pan)::bigint as pan_present,
       count(*) filter (where pan is null)::bigint as pan_null,
       count(*) filter (where pan = '')::bigint as pan_empty_string
from public.tejas_schools;
