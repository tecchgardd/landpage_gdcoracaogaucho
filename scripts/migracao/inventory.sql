BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SELECT 'neon_auth."user"'::regclass, 'neon_auth.account'::regclass, 'neon_auth.session'::regclass, 'neon_auth.verification'::regclass;
SELECT format('SELECT %L,count(*),sum(hashtextextended(to_jsonb(t)::text,0)::numeric) FROM %I.%I t',schemaname||'.'||tablename,schemaname,tablename)
FROM pg_tables WHERE schemaname IN ('public','neon_auth') ORDER BY schemaname COLLATE "C",tablename COLLATE "C"
\gexec
SELECT format('SELECT %L,last_value,is_called FROM %I.%I',schemaname||'.'||sequencename,schemaname,sequencename)
FROM pg_sequences WHERE schemaname IN ('public','neon_auth') ORDER BY schemaname COLLATE "C",sequencename COLLATE "C"
\gexec
SELECT conrelid::regclass,conname,convalidated,pg_get_constraintdef(oid)
FROM pg_constraint WHERE connamespace IN ('public'::regnamespace,'neon_auth'::regnamespace)
ORDER BY conrelid::regclass::text COLLATE "C",conname COLLATE "C";
SELECT indexdef FROM pg_indexes WHERE schemaname IN ('public','neon_auth') ORDER BY indexdef COLLATE "C";
COMMIT;
