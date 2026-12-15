# Better Auth

Na cópia restaurada, exportar DATABASE_URL temporariamente e executar `node scripts/migracao/auth.mjs`. A execução é somente leitura. Revisar formato scrypt, UUIDs, órfãos, índices e alterações sugeridas. Comparar contas e usuarios_equipe com neon_auth."user" por UUID e validar amostras de contas vinculadas sem divulgar hashes. Não executar o migrador automático sobre a cópia de produção. A ausência das tabelas de autenticação impede o corte.

O gateway ainda traduz usuário e CPF para e-mail. O domínio continua gerenciando cadastro, recuperação, troca de senha e permissões. O servidor usa o Better Auth diretamente para sessão, saída e provedores. O cookie de produção __Secure-gd.session_token exige HTTPS. A troca de assinatura exige login novamente. Preservar emailVerified e os vínculos, sem marcar usuários como verificados. Não há novo fluxo de verificação por e-mail nesta migração. Hash incompatível exige recuperação individual por canal validado. Não exportar senhas. Revisar códigos de recuperação e OTP pendentes no corte.

No primeiro ensaio, usar um único host sem AUTH_COOKIE_DOMAIN. No Google Cloud, cadastrar o retorno HTTPS em /api/auth/callback/google. Configurar AUTH_SOCIAL_PROVIDERS=google, GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET. Validar o retorno, o cancelamento, o login por senha e a revogação em homologação isolada.
