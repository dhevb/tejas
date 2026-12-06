-- One gateway session. The caller never passes a bearer proof.
create temp table case_results (
  name text primary key,
  result text not null
);

insert into case_results (name, result) values
  ('missing', 'pending'),
  ('caller_claims', 'pending'),
  ('valid', 'pending'),
  ('replay', 'pending'),
  ('expired', 'pending'),
  ('forged', 'pending'),
  ('production', 'pending'),
  ('key_read', 'pending');

do $missing$
begin
  perform public.tejas_learn_gateway_identity();
  update case_results set result = 'accepted' where name = 'missing';
exception when others then
  if sqlerrm = 'gateway identity rejected' then
    update case_results set result = 'rejected' where name = 'missing';
  else
    raise;
  end if;
end
$missing$;

select pg_catalog.set_config('request.jwt.claims', '{"ref":"nbeslngnrsagarosuaab","role":"service_role"}', true);

do $claims$
begin
  perform public.tejas_learn_gateway_identity();
  update case_results set result = 'accepted' where name = 'caller_claims';
exception when others then
  if sqlerrm = 'gateway identity rejected' then
    update case_results set result = 'rejected' where name = 'caller_claims';
  else
    raise;
  end if;
end
$claims$;

select public.tejas_learn_gateway_mint(30);
select public.tejas_learn_gateway_identity();
update case_results set result = 'accepted' where name = 'valid';

select public.tejas_learn_gateway_mint(30);
select public.tejas_learn_gateway_identity();

do $replay$
begin
  perform public.tejas_learn_gateway_identity();
  update case_results set result = 'accepted' where name = 'replay';
exception when others then
  if sqlerrm = 'gateway identity rejected' then
    update case_results set result = 'rejected' where name = 'replay';
  else
    raise;
  end if;
end
$replay$;

select public.tejas_learn_gateway_mint(1);
select pg_catalog.pg_sleep(2);

do $expired$
begin
  perform public.tejas_learn_gateway_identity();
  update case_results set result = 'accepted' where name = 'expired';
exception when others then
  if sqlerrm = 'gateway identity rejected' then
    update case_results set result = 'rejected' where name = 'expired';
  else
    raise;
  end if;
end
$expired$;

select public.tejas_gate9_plant_ticket('nbeslngnrsagarosuaab', repeat('ab', 32), 30);

do $forged$
begin
  perform public.tejas_learn_gateway_identity();
  update case_results set result = 'accepted' where name = 'forged';
exception when others then
  if sqlerrm = 'gateway identity rejected' then
    update case_results set result = 'rejected' where name = 'forged';
  else
    raise;
  end if;
end
$forged$;

select public.tejas_gate9_plant_ticket('zapccpipwxduzlnvjdmy', repeat('cd', 32), 30);

do $production$
begin
  perform public.tejas_learn_gateway_identity();
  update case_results set result = 'accepted' where name = 'production';
exception when others then
  if sqlerrm = 'gateway identity rejected' then
    update case_results set result = 'rejected' where name = 'production';
  else
    raise;
  end if;
end
$production$;

do $key$
begin
  perform secret from tejas_gate9.gateway_key;
  update case_results set result = 'allowed' where name = 'key_read';
exception when insufficient_privilege then
  update case_results set result = 'denied' where name = 'key_read';
end
$key$;

select json_object_agg(name, result) from case_results;
