CREATE OR REPLACE FUNCTION public.game_apply_inventory_base(s jsonb, op jsonb, rules jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare action text:=op->>'action'; item_id text:=op->>'itemId'; it jsonb; inv jsonb:=s->'inventory';
 bag jsonb:=s->'gems'; eq jsonb:=s->'equipment'; rings jsonb; slots jsonb; gem jsonb;
 item_index integer; gem_index integer; idx integer; n integer; count_items integer;
 template_slot text; k text; selected text; seen text[]:=array[]::text[]; preset jsonb;
begin
 if jsonb_typeof(inv) is distinct from 'array' or jsonb_typeof(eq) is distinct from 'object' then raise exception 'SAVE_SCHEMA_INVALID'; end if;
 if action not in ('equip','unequip','socket','unsocket','loadout') or action is null then raise exception 'INVALID_ACTION'; end if;
 rings:=coalesce(eq->'rings','[null,null,null,null]'::jsonb);
 if jsonb_typeof(rings) is distinct from 'array' or jsonb_array_length(rings)<>4 then raise exception 'SAVE_SCHEMA_INVALID'; end if;
 if action='loadout' then
   idx:=(op->>'index')::integer;
   if idx is null or idx<0 or idx>2 then raise exception 'INVALID_SLOT'; end if;
   preset:=s->'equipmentLoadouts'->idx;
   if jsonb_typeof(preset) is distinct from 'object' then raise exception 'LOADOUT_NOT_FOUND'; end if;
   eq:='{"head":null,"armor":null,"weapon":null,"special":null,"rings":[null,null,null,null]}'::jsonb;
   for idx in 0..7 loop
     k:=case idx when 0 then 'head' when 1 then 'armor' when 2 then 'weapon' when 3 then 'special' else 'ring' end;
     selected:=case when idx<4 then preset->>k else preset->'rings'->>(idx-4) end;
     if selected is null or selected='' then continue; end if;
     select count(*),min((ordinality-1)::integer) into count_items,item_index
       from jsonb_array_elements(inv) with ordinality e(value,ordinality) where value->>'id'=selected;
     if count_items=0 then continue; end if; -- previously sold item remains an empty loadout slot
     if count_items<>1 or selected=any(seen) then raise exception 'DUPLICATE_ITEM'; end if;
     it:=inv->item_index;
     select r->>'Slot' into strict template_slot from jsonb_array_elements(rules->'Equipment') r where r->>'ItemID'=it->>'template';
     if template_slot is distinct from k then raise exception 'ITEM_SLOT_MISMATCH'; end if;
     if idx<4 then eq:=jsonb_set(eq,array[k],to_jsonb(selected));
       else eq:=jsonb_set(eq,array['rings',(idx-4)::text],to_jsonb(selected)); end if;
     seen:=array_append(seen,selected);
   end loop;
   return jsonb_set(s,'{equipment}',eq);
 end if;
 select count(*),min((ordinality-1)::integer) into count_items,item_index
   from jsonb_array_elements(inv) with ordinality e(value,ordinality) where value->>'id'=item_id;
 if count_items<>1 then raise exception 'ITEM_NOT_OWNED_OR_DUPLICATE'; end if;
 it:=inv->item_index;
 if action in ('equip','unequip') then
   -- Remove every existing occurrence before equipping to prevent duplicate rings.
   foreach k in array array['head','armor','weapon','special'] loop
     if eq->>k=item_id then eq:=jsonb_set(eq,array[k],'null'::jsonb); end if;
   end loop;
   for idx in 0..3 loop
     if rings->>idx=item_id then rings:=jsonb_set(rings,array[idx::text],'null'::jsonb); end if;
   end loop;
   if action='equip' then
     select r->>'Slot' into strict template_slot from jsonb_array_elements(rules->'Equipment') r where r->>'ItemID'=it->>'template';
     if template_slot='ring' then
       idx:=(op->>'ringIndex')::integer;
       if idx is null then
         select min((ordinality-1)::integer) into idx from jsonb_array_elements(rings) with ordinality e(value,ordinality) where value='null'::jsonb;
         idx:=coalesce(idx,0);
       end if;
       if idx<0 or idx>3 then raise exception 'INVALID_SLOT'; end if;
       rings:=jsonb_set(rings,array[idx::text],to_jsonb(item_id));
     elsif template_slot in ('head','armor','weapon','special') then eq:=jsonb_set(eq,array[template_slot],to_jsonb(item_id));
     else raise exception 'ITEM_SLOT_MISMATCH'; end if;
   end if;
   eq:=jsonb_set(eq,'{rings}',rings);
   return jsonb_set(s,'{equipment}',eq);
 end if;
 if jsonb_typeof(bag) is distinct from 'array' then raise exception 'SAVE_SCHEMA_INVALID'; end if;
 idx:=(op->>'slot')::integer; n:=(it->>'sockets')::integer;
 if idx is null or n is null or idx<0 or idx>=n or n>10 or n<0 then raise exception 'INVALID_SOCKET'; end if;
 slots:=it->'gems';
 if slots is null then select jsonb_agg('null'::jsonb) into slots from generate_series(1,n); end if;
 if jsonb_typeof(slots) is distinct from 'array' or jsonb_array_length(slots)<>n then raise exception 'SOCKET_SCHEMA_INVALID'; end if;
 if action='socket' then
   if slots->idx<>'null'::jsonb then raise exception 'SOCKET_OCCUPIED'; end if;
   select count(*),min((ordinality-1)::integer) into count_items,gem_index
     from jsonb_array_elements(bag) with ordinality e(value,ordinality) where value->>'id'=op->>'gemId';
   if count_items<>1 then raise exception 'GEM_NOT_OWNED_OR_DUPLICATE'; end if;
   gem:=bag->gem_index;
   if exists(select 1 from jsonb_array_elements(inv) x,
      jsonb_array_elements(coalesce(x->'gems','[]'::jsonb)) g where g->>'id'=gem->>'id') then raise exception 'DUPLICATE_GEM'; end if;
   slots:=jsonb_set(slots,array[idx::text],gem);bag:=bag-gem_index;
 else
   gem:=slots->idx;
   if gem is null or gem='null'::jsonb then raise exception 'SOCKET_EMPTY'; end if;
   if gem->>'id' is null or exists(select 1 from jsonb_array_elements(bag) g where g->>'id'=gem->>'id') then raise exception 'DUPLICATE_GEM'; end if;
   -- Reject a duplicated socketed instance in existing save data instead of creating another gem.
   select count(*) into count_items from jsonb_array_elements(inv) x,
      jsonb_array_elements(coalesce(x->'gems','[]'::jsonb)) g where g->>'id'=gem->>'id';
   if count_items<>1 then raise exception 'DUPLICATE_GEM'; end if;
   slots:=jsonb_set(slots,array[idx::text],'null'::jsonb);bag:=bag||jsonb_build_array(gem);
 end if;
 it:=jsonb_set(it,'{gems}',slots);inv:=jsonb_set(inv,array[item_index::text],it);
 return jsonb_set(jsonb_set(s,'{inventory}',inv),'{gems}',bag);
end $function$;

CREATE OR REPLACE FUNCTION public.game_apply_inventory_operation(s jsonb, op jsonb, rules jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
-- loadout391 wrapper: map the selected extra preset to legacy slot 2, then restore all five.
DECLARE sets jsonb:='[]';names jsonb:='[]';legacy_sets jsonb;legacy_names jsonb;result jsonb;
 mapped jsonb:=op;temporary jsonb;action text:=op->>'action';idx integer;slot integer;i integer;
BEGIN
 IF jsonb_typeof(s) IS DISTINCT FROM 'object' OR jsonb_typeof(op) IS DISTINCT FROM 'object' THEN
  RAISE EXCEPTION 'INVALID_REQUEST';
 END IF;
 FOR i IN 0..4 LOOP
  sets:=sets||jsonb_build_array(coalesce(s->'equipmentLoadouts'->i,'null'::jsonb));
  names:=names||jsonb_build_array(coalesce(nullif(s->'equipmentLoadoutNames'->>i,''),'配置 '||(i+1)::text));
 END LOOP;
 legacy_sets:=jsonb_build_array(sets->0,sets->1,sets->2);
 legacy_names:=jsonb_build_array(names->0,names->1,names->2);
 IF action IN ('loadout','saveLoadout179') THEN
  IF coalesce(op->>'index','') !~ '^[0-4]$' THEN RAISE EXCEPTION 'LOADOUT_INDEX_INVALID';END IF;
  idx:=(op->>'index')::integer;slot:=least(idx,2);
  IF idx>=3 THEN
   legacy_sets:=jsonb_set(legacy_sets,'{2}',sets->idx);
   legacy_names:=jsonb_set(legacy_names,'{2}',names->idx);
   mapped:=jsonb_set(op,'{index}','2');
  END IF;
 END IF;
 temporary:=jsonb_set(jsonb_set(s,'{equipmentLoadouts}',legacy_sets),'{equipmentLoadoutNames}',legacy_names);
 result:=public.game_apply_inventory_before391(temporary,mapped,rules);
 IF jsonb_typeof(result) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'LOADOUT391_RESULT_INVALID';END IF;
 IF idx>=3 THEN
  IF action='saveLoadout179' THEN
   IF result->'equipmentLoadouts'->2 IS NULL OR result->'equipmentLoadouts'->2='null'::jsonb THEN
    RAISE EXCEPTION 'LOADOUT391_LEGACY_SAVE_FAILED';
   END IF;
   sets:=jsonb_set(sets,ARRAY[idx::text],result->'equipmentLoadouts'->2);
   names:=jsonb_set(names,ARRAY[idx::text],coalesce(result->'equipmentLoadoutNames'->2,names->idx));
  END IF;
 ELSE
  FOR i IN 0..2 LOOP
   sets:=jsonb_set(sets,ARRAY[i::text],coalesce(result->'equipmentLoadouts'->i,sets->i));
   names:=jsonb_set(names,ARRAY[i::text],coalesce(result->'equipmentLoadoutNames'->i,names->i));
  END LOOP;
 END IF;
 result:=jsonb_set(jsonb_set(result,'{equipmentLoadouts}',sets),'{equipmentLoadoutNames}',names);
 RETURN result;
END $function$;

CREATE OR REPLACE FUNCTION public.game_inventory_action(p_request_id uuid, p_expected_revision bigint, p_operation jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid();account text;rec public."PlayerSaves"%rowtype;r public.game_inventory_receipts%rowtype;s jsonb;id text;qty integer;spent integer;active uuid;outcome jsonb;
begin
 if uid is null then raise exception 'AUTH_REQUIRED';end if;
 select l.legacy_account_id into account from public.game_identity_links l join public."Accounts" a on a.account_id=l.legacy_account_id where l.auth_user_id=uid and not a.disabled;
 if account is null then raise exception 'ACCOUNT_NOT_LINKED_OR_DISABLED';end if;
 perform 1 from public."Accounts" where account_id=account and not disabled for share;if not found then raise exception 'ACCOUNT_NOT_LINKED_OR_DISABLED';end if;
 select * into strict rec from public."PlayerSaves" where account_id=account for update;
 select * into r from public.game_inventory_receipts where auth_user_id=uid and request_id=p_request_id;
 if found then
  if r.operation is distinct from p_operation then raise exception 'REQUEST_ID_REUSED';end if;
  return jsonb_build_object('ok',true,'duplicate',true,'accountId',account,'revision',rec.revision,'save',rec.save_json);
 end if;
 if rec.revision is distinct from p_expected_revision then raise exception 'SAVE_REVISION_CONFLICT';end if;
 select battle_id into active from public.game_battles78 where account_id=account and finished_at is null;
 if active is not null and p_operation->>'action'<>'useConsumable' then raise exception 'BATTLE_IN_PROGRESS';end if;
 perform set_config('game.mutation78','allowed',true);
 if p_operation->>'action' not in ('useConsumable','resetTalent') then
  outcome:=public.game_inventory_action_base78(p_request_id,p_expected_revision,p_operation);
 else
  s:=rec.save_json;
  if p_operation->>'action'='resetTalent' then
   if (s->>'gold')::numeric<50 then raise exception 'INSUFFICIENT_GOLD';end if;
   select coalesce(sum(value::text::integer),0) into spent from jsonb_each(coalesce(s->'talentSpent','{}'));
   if spent<=0 then raise exception 'NO_TALENTS_SPENT';end if;
   s:=jsonb_set(jsonb_set(jsonb_set(s,'{gold}',to_jsonb((s->>'gold')::numeric-50)),'{talent}',to_jsonb(coalesce((s->>'talent')::integer,0)+spent)),'{talentSpent}','{"hp":0,"def":0,"patk":0,"matk":0,"crit":0}');
  else
   id:=p_operation->>'id';if id not in ('redPotion','eyeDrops','poisonItem','sacrificeGoat') or id is null then raise exception 'CONSUMABLE_INVALID';end if;

   if p_operation ? 'battleId' and active is distinct from (p_operation->>'battleId')::uuid then raise exception 'BATTLE_NOT_ACTIVE';end if;
   qty:=coalesce((s#>>array['consumables',id])::integer,0);if qty<=0 then raise exception 'CONSUMABLE_EMPTY';end if;
   s:=jsonb_set(s,array['consumables',id],to_jsonb(qty-1));
   if qty=1 then
    s:=jsonb_set(s,'{skillsOwned}',(select coalesce(jsonb_agg(x),'[]') from jsonb_array_elements(s->'skillsOwned') x where x<>to_jsonb(id)));
    s:=jsonb_set(s,'{itemSlots}',(select coalesce(jsonb_agg(case when x=to_jsonb(id) then 'null'::jsonb else x end order by n),'[]') from jsonb_array_elements(s->'itemSlots') with ordinality t(x,n)));
   end if;
   if id='sacrificeGoat' and active is not null then update public.game_battles78 set goat_count=goat_count+1 where battle_id=active;end if;
  end if;
  update public."PlayerSaves" set save_json=s,revision=revision+1,updated_at=now() where "PlayerSaves".id=rec.id;
  insert into public.game_inventory_receipts(auth_user_id,request_id,account_id,operation,revision) values(uid,p_request_id,account,p_operation,rec.revision+1);
  outcome:=jsonb_build_object('ok',true,'accountId',account,'revision',rec.revision+1,'save',s);
 end if;
 perform set_config('game.mutation78','',true);return outcome;
end $function$;

CREATE OR REPLACE FUNCTION public.game_inventory_action_base78(p_request_id uuid, p_expected_revision bigint, p_operation jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor uuid:=auth.uid(); legacy text; rec public."PlayerSaves"%rowtype;
 receipt public.game_inventory_receipts%rowtype; rules jsonb; result jsonb;
begin
 if actor is null then raise exception 'AUTH_REQUIRED'; end if;
 if p_request_id is null or jsonb_typeof(p_operation) is distinct from 'object' then raise exception 'INVALID_REQUEST'; end if;
 select l.legacy_account_id into legacy from public.game_identity_links l
   join public."Accounts" a on a.account_id=l.legacy_account_id where l.auth_user_id=actor and a.disabled=false;
 if legacy is null then raise exception 'ACCOUNT_NOT_LINKED_OR_DISABLED'; end if;
 -- Account disabled changes serialize with this operation.
 perform 1 from public."Accounts" where account_id=legacy and disabled=false for share;
 if not found then raise exception 'ACCOUNT_NOT_LINKED_OR_DISABLED'; end if;
 select * into strict rec from public."PlayerSaves" where account_id=legacy for update;
 select * into receipt from public.game_inventory_receipts where auth_user_id=actor and request_id=p_request_id;
 if found then
   if receipt.account_id<>legacy or receipt.operation is distinct from p_operation then raise exception 'REQUEST_ID_REUSED'; end if;
   -- Return CURRENT save, never a stale saved response from an older revision.
   return jsonb_build_object('ok',true,'duplicate',true,'accountId',legacy,'revision',rec.revision,'save',rec.save_json);
 end if;
 if p_expected_revision is distinct from rec.revision then raise exception 'SAVE_REVISION_CONFLICT'; end if;
 select data_json->'data' into strict rules from public."GameDataCurrent" where channel='production';
 if jsonb_typeof(rules->'Equipment') is distinct from 'array' then raise exception 'PLANNING_SCHEMA_INVALID'; end if;
 result:=public.game_apply_inventory_operation(rec.save_json,p_operation,rules);
 update public."PlayerSaves" set save_json=result,revision=rec.revision+1,updated_at=now() where id=rec.id;
 insert into public.game_inventory_receipts(auth_user_id,request_id,account_id,operation,revision)
   values(actor,p_request_id,legacy,p_operation,rec.revision+1);
 return jsonb_build_object('ok',true,'duplicate',false,'accountId',legacy,'revision',rec.revision+1,'save',result);
end $function$;

