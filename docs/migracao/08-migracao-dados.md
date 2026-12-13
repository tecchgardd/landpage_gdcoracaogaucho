# Ensaio e transferência

## PostgreSQL

Executar em máquina confiável com cliente 18, disco protegido e acesso à rede privada. Os comandos usam o ambiente libpq do guia 03. Não executar enquanto o Neon estiver limitado. Não abrir um túnel para contornar limitações. Confirmar acesso autorizado ao schema de autenticação e interromper gravações e jobs para obter uma versão consistente. Definir PGDATABASE explicitamente e um diretório privado novo.

```bash
set -e
umask 077
mkdir -m 700 "$HOME/ensaio-gd"
arquivo="$HOME/ensaio-gd/base.dump"
pg=scripts/migracao/postgres.sh
"$pg" preflight "$arquivo"
"$pg" dump "$arquivo"
"$pg" verify "$arquivo"
```

Transferir dump, .sha256 e .source pelo canal seguro, preservando o caminho absoluto. Validar também o hash por canal independente. Trocar PGHOST, PGUSER, PGDATABASE, PGPASSFILE, PGPORT e TLS para o banco de ensaio vazio. Verificar manualmente a identidade do servidor e que o papel tem autorização apenas no destino. O dump contém SQL executável, aceitar somente origem conhecida. O restore não usa clean, ignora ACL e owner do provedor, reaproveita o schema public vazio e é transacional.

```bash
psql -X -c 'select current_database(), current_user, inet_server_addr()'
CONFIRM_EMPTY_DB=gd_ensaio "$pg" restore "$arquivo"
"$pg" compare "$arquivo"
node scripts/migracao/auth.mjs
psql -XqAt -v ON_ERROR_STOP=1 -f scripts/migracao/references.sql > "$HOME/ensaio-gd/chaves"
```

O exemplo exige banco gd_ensaio. Para auth.mjs configurar DATABASE_URL separadamente para o mesmo destino. Em caso de falha, preservar evidências e usar outro destino vazio. Não ignorar alertas de índices, sequências, referências ou hashes. No corte autorizado repetir o procedimento com um novo dump e o nome do banco final verificado. Comparar antes de permitir a primeira escrita da aplicação.

## Arquivos

O manifesto contém as referências da biblioteca confirmada, documentos do JSON de inscrições e termos_assinados. Revisar links antigos independentes do registro, URLs externas e prefixos desconhecidos separadamente. Definir REFERENCE_FILE com o caminho do manifesto. Definir SOURCE_ENDPOINT, SOURCE_REGION, SOURCE_BUCKET, SOURCE_ACCESS_KEY_ID e SOURCE_SECRET_ACCESS_KEY do armazenamento original, somente leitura. No mesmo processo definir R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_MEDIA e R2_BUCKET_PRIVATE do destino isolado. Não usar a chave administrativa de backup.

```bash
node scripts/migracao/arquivos.mjs --dry-run > "$HOME/ensaio-gd/inventario.log"
# Após revisão e autorização para o destino isolado
node scripts/migracao/arquivos.mjs --apply > "$HOME/ensaio-gd/copia.log"
node scripts/migracao/arquivos.mjs --dry-run > "$HOME/ensaio-gd/conferencia.log"
```

O inventário percorre páginas de 100 e processa dois objetos por vez. Mesmo o dry-run lê conteúdo dos objetos já existentes para comparar SHA-256. Estimar custos antes. O script exige 404 inequívoco para criar e usa If-None-Match. Mantém nome, metadados de conteúdo e metadados personalizados. Não transfere ACLs, versões ou tags. Registra identificador SHA-256 da chave e tamanho. Na retomada revalida objetos presentes sem sobrescrever. Revisar falhas, ausentes, pendentes e desconhecidos até zerar. Conflitos precisam de análise individual. Não apagar a origem. As URLs /api/media e chaves privadas são preservadas, por isso nenhuma atualização em massa de PostgreSQL é necessária.
