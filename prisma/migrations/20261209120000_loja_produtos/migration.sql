-- Loja com catálogo: produtos e movimentos de estoque. Só cria tabelas e copia o produto único antigo
-- (configuracoes.chave = 'produto'); não altera nem apaga dados existentes.
CREATE TABLE IF NOT EXISTS "produtos" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "arquivado" BOOLEAN NOT NULL DEFAULT false,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "produtos_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "movimentos_estoque" (
    "id" TEXT NOT NULL,
    "produto_id" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "em" TIMESTAMPTZ(6) NOT NULL,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "movimentos_estoque_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "produtos_slug_idx" ON "produtos"("slug");
CREATE INDEX IF NOT EXISTS "movimentos_estoque_produto_id_idx" ON "movimentos_estoque"("produto_id");

INSERT INTO "produtos" ("id", "slug", "titulo", "status", "dados")
SELECT "dados"->>'id', COALESCE("dados"->>'slug', "dados"->>'id'), COALESCE("dados"->>'title', 'Produto'), COALESCE("dados"->>'status', 'PUBLICADO'), "dados"
FROM "configuracoes"
WHERE "chave" = 'produto' AND "dados"->>'id' IS NOT NULL
ON CONFLICT ("id") DO NOTHING;
