-- Autenticação passa para o Neon Auth (schema neon_auth, mantido pelo Neon): saem as tabelas do BetterAuth próprio.
DROP TABLE IF EXISTS "auth_sessoes";
DROP TABLE IF EXISTS "auth_contas";
DROP TABLE IF EXISTS "auth_verificacoes";
DROP TABLE IF EXISTS "auth_usuarios";
