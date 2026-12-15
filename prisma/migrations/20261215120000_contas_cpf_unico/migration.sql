-- RN01.04: CPF único no cadastro central (contas). NULL (cadastro provisório sem CPF) continua permitido várias vezes.
-- Antes de aplicar em produção, confira que não há CPF repetido (o índice falha e nada muda se houver):
--   select cpf, count(*) from contas where cpf is not null group by cpf having count(*) > 1;
-- CPF vazio já é gravado como NULL (src/app/_shared/services/server/db/tables.ts). Reversão:
--   drop index "contas_cpf_key"; create index "contas_cpf_idx" on "contas"("cpf");
DROP INDEX IF EXISTS "contas_cpf_idx";
CREATE UNIQUE INDEX "contas_cpf_key" ON "contas"("cpf");
