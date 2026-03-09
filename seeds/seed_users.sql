INSERT INTO users (name,email,country_code,subscription_tier,lifetime_value)
SELECT
 'User ' || gs,
 'user'||gs||'@example.com',
 (ARRAY['US','IN','UK','CA','AU'])[floor(random()*5)+1],
 (ARRAY['free','premium','enterprise'])[floor(random()*3)+1],
 round((random()*1000)::numeric,2)
FROM generate_series(1,10000000) gs;