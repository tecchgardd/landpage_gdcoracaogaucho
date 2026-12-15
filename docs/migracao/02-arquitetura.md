# Topologia e plano

1. Manter main, Vercel e Neon ativos. Criar uma aplicação de homologação sem webhooks ou credenciais de produção. Usar PostgreSQL e buckets isolados.
2. O Traefik termina HTTPS e encaminha Host, X-Forwarded-Proto e IP reais ao Node em 3000 na rede privada. Substituir cabeçalhos enviados pelo cliente. Não publicar a porta interna do app nem a 5432. Uma réplica inicialmente, pois o contador de tentativas é local.
3. O proxy do Next normaliza os hosts. A API verifica a sessão no Better Auth, o perfil no estado do domínio e a origem das escritas. Prisma usa até três conexões e o pool separado de autenticação até duas por processo. O schema neon_auth continua local.
4. Restaurar public e neon_auth juntos, conferir o inventário e as credenciais sintéticas antes dos dados reais. Manter a mesma pasta de objetos e a chave histórica do registro. Migrar objetos por prefixo sem reescrever URLs.
5. Homologar os fluxos, ensaiar o retorno, obter autorização e programar o corte. Não permitir dois ambientes gravando em paralelo.

A aplicação continua atendendo site, loja, aluno e painel, incluindo professores e colaboradores. A camada local permanece destinada à demonstração. Nenhum layout, política de ingresso, estado de pagamento ou relação comprador/beneficiário mudou nesta branch.
