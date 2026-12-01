begin;
create extension if not exists pgtap with schema extensions;
select plan(4);

-- Every curated row must have a French override with the same shape as its English
-- columns. Add any missing translations to the database.
select is_empty(
  $$ select name from public.quiz_categories
     where coalesce(translations #>> '{fr,name}', '') = '' or coalesce(translations #>> '{fr,description}', '') = '' $$,
  'every quiz category has a French name and description'
);

select is_empty(
  $$ select text from public.questions where is_active and coalesce(translations #>> '{fr,text}', '') = '' $$,
  'every active question has a French text'
);

select is_empty(
  $$ select text from public.questions
     where is_active and (
       (options is not null and jsonb_array_length(options) is distinct from
         case when jsonb_typeof(translations #> '{fr,options}') = 'array' then jsonb_array_length(translations #> '{fr,options}') end)
       or (scale_labels is not null and (translations #>> '{fr,scale_labels,min}' is null or translations #>> '{fr,scale_labels,max}' is null))
     ) $$,
  'French options line up with the English ones and scale labels are translated'
);

select is_empty(
  $$ select title from public.swipe_items
     where kind = 'date' and external_id is null and (
       coalesce(translations #>> '{fr,title}', '') = ''
       or coalesce(translations #>> '{fr,description}', '') = ''
       or cardinality(tags) is distinct from
         case when jsonb_typeof(translations #> '{fr,tags}') = 'array' then jsonb_array_length(translations #> '{fr,tags}') end
     ) $$,
  'every date idea has a French title, description and matching tags'
);

select * from finish();
rollback;
