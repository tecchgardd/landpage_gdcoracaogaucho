-- Numeração sequencial dos ingressos por evento (001, 002 ... 999, 1000 ...), compartilhada entre cotas e avulsos.
-- Só acrescenta a coluna (vazia nos ingressos já emitidos) e o índice único: não altera, renumera nem apaga dados.
-- O Postgres aceita vários NULL num índice único, então os ingressos antigos sem número continuam válidos.
ALTER TABLE "ingressos" ADD COLUMN IF NOT EXISTS "numero" INTEGER;

CREATE UNIQUE INDEX IF NOT EXISTS "ingressos_evento_id_numero_key" ON "ingressos"("evento_id", "numero");
