-- Ingresso devolvido ou cancelado (nunca usado na portaria) não ocupa mais o número no baile: a coluna de busca
-- `numero` fica nula para liberar o índice único (evento_id, numero). O número segue no histórico, em `dados`.
UPDATE "ingressos" SET "numero" = NULL WHERE "financeiro" = 'CANCELADO' AND "acesso" <> 'UTILIZADO' AND "numero" IS NOT NULL;
