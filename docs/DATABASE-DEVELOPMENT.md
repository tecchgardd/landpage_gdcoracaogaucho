# Desenvolvimento com PostgreSQL da VPS

O Next.js, o Prisma Client e o Studio usam PostgreSQL pelo mesmo endereço no computador. A conexão sai pela porta SSH da VPS e funciona com IP residencial dinâmico.

```text
Next.js / Prisma → 127.0.0.1:15432 → SSH root@189.12.121.38:22
                 → IP privado do container:5432 → neondb_dev
```

O recurso esperado no Coolify é BDA-GDCORACAOGAUCHO. Não publique a porta 5432. O trecho entre a máquina e a VPS é criptografado por SSH. O trecho final usa a rede Docker privada.

## Preparação

Use Ubuntu com Bash, OpenSSH, ss, flock, Node.js 24 e npm. Trabalhe como o dono da pasta, sem sudo para npm. Na raiz do projeto, instale as dependências se necessário. Em uma cópia nova, crie o arquivo local sem substituir um existente.

```bash
npm ci
test -e .env.local || install -m 600 .env.example .env.local
npm run db:validate
npm run db:generate
```

Confira a impressão digital da chave SSH com o responsável pela VPS antes de aceitar a primeira conexão. Prefira uma chave pessoal com frase secreta e ssh-agent. Se o servidor exigir senha, digite-a no terminal interativo. Os scripts usam StrictHostKeyChecking=yes e desativam o encaminhamento do agente. A chave do servidor já deve estar em known_hosts. Não envie senhas pelo chat.

O Prisma CLI carrega primeiro .env.local e depois .env. Variáveis exportadas no terminal têm prioridade. Elimine valores antigos de DATABASE_URL, DIRECT_URL e DATABASE_SCHEMA do shell. O Next.js define NODE_ENV ao iniciar. Mantenha o arquivo local ignorado pelo Git e com permissão 600.

```dotenv
NEXT_PUBLIC_DATA_MODE=server
DATABASE_URL="postgresql://gdcoracaogaucho_dev@127.0.0.1:15432/neondb_dev?sslmode=disable"
DIRECT_URL=
DATABASE_SCHEMA=public
DATABASE_POOL_MAX=3
SITE_URL=http://localhost:3000
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=
```

O exemplo omite a senha. Use db:password para preenchê-la. Em instalação nova, defina um BETTER_AUTH_SECRET de desenvolvimento com pelo menos 32 caracteres usando um gerenciador de senhas. Preserve um segredo local já configurado. Mantenha credenciais de produção no Coolify.

## Primeiro acesso

1. Execute `npm run db:provision` em um terminal interativo. O script consulta os containers em execução, ignora coolify-db e exige exatamente um PostgreSQL 18 com o banco neondb e o papel gdcoracaogaucho. Ele usa o socket interno do container e o usuário postgres apenas na administração.
2. O script verifica a versão, a propriedade do banco e os privilégios do papel. Um novo papel começa sem login. Se houver acesso a neondb, inclusive via PUBLIC, a transação é revertida. Leia a seção de permissões abaixo.
3. Com o isolamento confirmado, o script cria neondb_dev se necessário e revoga os privilégios de PUBLIC somente nesse banco. Para habilitar o novo login, o psql pede a senha duas vezes com `\password gdcoracaogaucho_dev`. Um login existente conserva a senha.
4. Execute `npm run db:password`. Digite a mesma senha, sem codificar. O comando codifica os caracteres reservados e troca apenas a linha DATABASE_URL em .env.local. Cada cópia do projeto precisa de sua própria configuração.
5. Execute os comandos abaixo. Se o status indicar cinco migrations pendentes em banco vazio, isso é esperado no primeiro uso. Se houver histórico divergente ou falhas, pare e investigue.

```bash
npm run db:connect
npm run db:test
npm run db:migrate:status
# Após confirmar neondb_dev, gdcoracaogaucho_dev e o histórico
npm run db:migrate
npm run db:migrate:status
```

### Se houver acesso à produção

O PostgreSQL pode conceder CONNECT por PUBLIC. Retirar um privilégio diretamente do papel de desenvolvimento não elimina o acesso herdado. Para diagnosticar, consulte o catálogo como administrador no banco postgres.

```sql
SELECT CASE WHEN acl.grantee = 0 THEN 'PUBLIC' ELSE pg_get_userbyid(acl.grantee) END AS papel,
       acl.privilege_type
FROM pg_database d,
     LATERAL aclexplode(coalesce(d.datacl, acldefault('d', d.datdba))) acl
WHERE d.datname = 'neondb' AND acl.privilege_type = 'CONNECT';
```

Antes de qualquer alteração, identifique os usuários da aplicação, backup, monitoramento e manutenção que dependem de PUBLIC. A proposta sujeita a aprovação é garantir CONNECT explicitamente ao usuário gdcoracaogaucho e aos demais usuários autorizados, depois revogar CONNECT de PUBLIC em neondb na mesma transação. Avalie separadamente concessões diretas e associações a papéis. Os scripts não aplicam essa mudança. Repita o provisionamento somente depois de validar o isolamento.

## Uso diário

```bash
npm run db:connect
npm run db:test
npm run dev
```

Abra http://localhost:3000 e /login. Em outro terminal, use `npm run db:status` para verificar o túnel e repetir a consulta real. No VS Code, use **Terminal → Executar Tarefa** e escolha uma tarefa de banco. Para inspecionar dados, execute `npm run db:studio` e abra http://127.0.0.1:5555. O Studio pode editar registros. Use apenas dados de teste. Finalize o Next e o Studio com Ctrl+C, depois execute `npm run db:disconnect`.

O teste consulta current_database(), current_user, version() e now() com pg e Prisma Client. Exige PostgreSQL 18.7 ou posterior, banco e usuário corretos, propriedade de neondb_dev, ausência de privilégios administrativos, associações e CONNECT em neondb. Um serviço qualquer ouvindo na porta não basta para db:test. O cliente Prisma 7.10.1 usa @prisma/adapter-pg com até três conexões por processo por padrão. Better Auth usa outro pool com até duas. Os dois são reutilizados durante hot reload.

### Autenticação e integrações

As cinco migrations originais cuidam das tabelas da aplicação. A segunda remove tabelas antigas criadas pela primeira. O comando db:migrate recusa uma base com essas tabelas legadas ou tabelas sem histórico do Prisma. Ele confirma o destino, executa migrate deploy e depois inicializa o schema separado neon_auth em banco de desenvolvimento vazio. Esse nome histórico permite que o Better Auth autogerenciado use as consultas existentes. Não há acesso ao serviço Neon. Uma estrutura de autenticação divergente exige revisão manual.

Para criar um administrador fictício no primeiro acesso a um banco novo, informe credenciais exclusivas no terminal antes de iniciar o Next. O bootstrap ocorre apenas uma vez. Não reutilize a senha de produção.

```bash
read -r -p 'E-mail de teste: ' DEV_ADMIN_EMAIL
read -rs -p 'Senha de teste: ' DEV_ADMIN_PASSWORD
echo
DEV_ADMIN_EMAIL="$DEV_ADMIN_EMAIL" DEV_ADMIN_PASSWORD="$DEV_ADMIN_PASSWORD" npm run dev
unset DEV_ADMIN_EMAIL DEV_ADMIN_PASSWORD
```

O comando dev mantém o navegador em localhost e desativa no processo local as credenciais de R2, SMTP, Asaas e Instagram. As variáveis originais permanecem no arquivo. Use buckets, contas e chaves exclusivos de desenvolvimento antes de habilitar testes de integração. O modo local usa armazenamento do navegador. Use server para testar o PostgreSQL.

### Login por e-mail e Google

O login por senha permanece habilitado. O cadastro de cliente usa o formulário da aplicação. O painel mantém seu login de equipe. O login social atende a Minha Conta e não vincula contas existentes pela coincidência do e-mail.

Use um cliente Web de desenvolvimento no Google Cloud. Cadastre a URL exata e preencha as variáveis no .env.local da cópia em execução. Ao usar os botões, abra o site em http://localhost:3000 para conservar o mesmo host do retorno.

| Provedor | Variáveis privadas no servidor | URI de redirecionamento Web |
|---|---|---|
| [Google Cloud](https://better-auth.com/docs/authentication/google) | `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` | `http://localhost:3000/api/auth/callback/google` |

Mantenha `AUTH_SOCIAL_PROVIDERS=google`. Execute `npm run auth:status` para conferir os campos sem expor valores. Reinicie o Next e abra /login ou /cadastro. Se faltar uma credencial, o formulário por senha continua disponível. O ícone segue o [material de marca do Google](https://developers.google.com/identity/branding-guidelines).

Quando a loja tiver domínio próprio, use um cliente Web de produção separado, defina `BETTER_AUTH_URL=https://loja.gdcoracaogaucho.com.br` no Coolify e cadastre `https://loja.gdcoracaogaucho.com.br/api/auth/callback/google` no Google Cloud. Mantenha SITE_URL no domínio institucional.

O cookie de preferência `cg_last_login` mostra o último método usado com sucesso neste navegador por 30 dias. Teste os dois métodos com contas de teste, faça logout e verifique o aviso. Confira também que o cancelamento e o erro de senha preservam a indicação anterior e que revogar as preferências remove o cookie.

### Novas migrations

Para preparar o banco auxiliar dedicado, rode `npm run db:provision -- --shadow` uma vez. Ele é dispensável para aplicar migrations existentes. O comando `npm run db:nova-migration` deriva a URL de neondb_dev_shadow usando a mesma senha e cria o SQL para revisão. O Prisma pode recriar objetos no banco auxiliar. Nunca armazene dados nele. Recuse solicitações de reset, revise o SQL e use db:migrate somente em neondb_dev. O papel da aplicação continua sem CREATEDB.

## Diagnóstico

- **Permission denied** indica falta de chave ou senha SSH válida. Abra um terminal interativo. Se a identificação do servidor mudar, valide a nova impressão digital com o operador.
- **Container ausente ou ambíguo** requer conferir `docker ps` na VPS, a imagem e o acesso do administrador pelo socket do container. Para escolher entre candidatos válidos, use `GD_DB_CONTAINER=nome_exato npm run db:connect`. A mesma opção vale para o provisionamento. Não imprima variáveis internas do container.
- **Porta ocupada** requer conferir `ss -ltnp 'sport = :15432'`. O script mantém outros processos intactos. Execute db:disconnect na cópia que abriu o túnel.
- **Container recriado ou conexão perdida** requer repetir db:connect. Ele consulta docker inspect novamente após falha e testa a porta 5432 na rede privada. Os sockets de controle são separados por projeto. Se houver uma sessão temporária em ~/.ssh/gd-vps-setup, o script a reutiliza e cancela só o encaminhamento do projeto ao sair.
- **Erro de senha ou destino** requer conferir a cópia do projeto, DIRECT_URL vazio, a senha com db:password e o status da conexão. Reinicie o Next após trocar variáveis. Se o cliente estiver ausente, execute db:generate.
- **API** pode ser verificada com GET /api/painel/estado. GET /api/health verifica o servidor HTTP e independe do banco.

## Produção futura

No Coolify, use o DNS privado do PostgreSQL compartilhado com o container Next.js. A URL de referência é `postgresql://gdcoracaogaucho:SENHA_CODIFICADA@HOST_INTERNO_POSTGRESQL:5432/neondb`. O localhost dentro da aplicação identifica o próprio container. Dispense o túnel e mantenha segredos, domínios, autenticação e armazenamento separados. Os scripts de desenvolvimento bloqueiam esse destino para migrations. A migração de produção e o deploy são operações separadas.
