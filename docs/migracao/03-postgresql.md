# PostgreSQL 18

Usar o cliente PostgreSQL 18 na rede privada. No Coolify, abrir BDA-GDCORACAOGAUCHO e obter o host interno da URL. Substituir o usuário pelo papel gdcoracaogaucho e usar a senha desse papel codificada para URL. Não usar postgres na aplicação. Confirmar CONNECT, USAGE e CREATE em public, CREATE no banco para o schema restaurado e ausência de privilégios administrativos. Após restauração retirar CREATE no banco se não necessário. Não conceder acesso a outras aplicações. Instalar extensões necessárias previamente com um administrador.

Para os scripts, configurar PGHOST, PGPORT, PGUSER e PGDATABASE separadamente. Usar PGPASSFILE com modo 600 fora do Git. Na origem usar o host direto, PGSSLMODE=verify-full e certificado raiz válido. Não usar o pooler. O script depende de PGDATABASE como nome simples e não lê .env.local.

O inventário inclui tabelas, contagens, soma de hashes de linhas, constraints, índices e estado das sequências. A soma é um diagnóstico adicional e pode mudar entre versões. Diferenças exigem comparação das linhas e definições em local protegido. Não publicar o inventário. Congelar escritas antes do inventário para evitar divergências. Verificar também views, extensões, políticas, funções e objetos fora dos dois schemas, pois o dump é seletivo. Sem acesso ao schema do provedor, parar e pedir exportação autorizada.

Não rodar migrate deploy sobre a origem ou o destino antes de verificar a tabela _prisma_migrations, as cinco migrations e a correspondência do schema restaurado. A segunda migration histórica remove tabelas antigas. O restore usa o papel da aplicação como proprietário e ignora ACLs de origem. Revisar grants e RLS antes do corte.

## Validar a conexão antes de liberar a aplicação

No Coolify, usar a URL privada fornecida pelo recurso do banco no ambiente de execução. Adaptar as credenciais para o papel gdcoracaogaucho. O nome neondb é o nome local existente da base PostgreSQL na VPS. Não usar a credencial de administração. Deixar DIRECT_URL em branco se não houver pooler externo. Não colocar a URL em variáveis públicas nem em argumentos do build.

Em uma sessão de terminal da aplicação na rede do banco, executar `node scripts/migracao/check-db.mjs`. No checkout completo também funciona `npm run db:check`. A consulta é somente leitura e verifica versão, papel, nome do banco, tabelas do domínio e tabela de usuários. O código de saída 1 com conexão válida e tabelas ausentes indica que a base ainda não está pronta. Conferir a restauração e os inventários antes de abrir o site. O schema neon_auth e a chave midias:neon são nomes históricos internos, sem dependência de serviço externo.
