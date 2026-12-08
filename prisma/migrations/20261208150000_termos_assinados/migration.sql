-- Termo de Compromisso assinado (auditoria). Só cria; não altera nem apaga dados existentes.
CREATE TABLE IF NOT EXISTS "termos_assinados" (
    "id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "inscricao_id" TEXT NOT NULL,
    "aluno_id" TEXT,
    "conta_id" TEXT,
    "turma_id" INTEGER NOT NULL,
    "termo_versao" INTEGER NOT NULL,
    "conteudo" TEXT NOT NULL,
    "snapshot" JSONB NOT NULL,
    "conteudo_sha256" TEXT NOT NULL,
    "assinatura_chave" TEXT NOT NULL,
    "pdf_chave" TEXT NOT NULL,
    "pdf_sha256" TEXT NOT NULL,
    "ip" TEXT,
    "user_agent" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ASSINADO',
    "aceito_em" TIMESTAMPTZ(6) NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "termos_assinados_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "termos_assinados_codigo_key" ON "termos_assinados"("codigo");
CREATE UNIQUE INDEX IF NOT EXISTS "termos_assinados_inscricao_id_termo_versao_key" ON "termos_assinados"("inscricao_id", "termo_versao");
CREATE INDEX IF NOT EXISTS "termos_assinados_turma_id_idx" ON "termos_assinados"("turma_id");
CREATE INDEX IF NOT EXISTS "termos_assinados_conta_id_idx" ON "termos_assinados"("conta_id");
