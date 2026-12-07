-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "contas" (
    "id" TEXT NOT NULL,
    "email" TEXT,
    "cpf" TEXT,
    "usuario" TEXT,
    "troca_senha" BOOLEAN NOT NULL DEFAULT false,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "alunos" (
    "id" TEXT NOT NULL,
    "cpf" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT,
    "telefone" TEXT,
    "conta_id" TEXT,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "alunos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "turmas" (
    "id" INTEGER NOT NULL,
    "slug" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "cidade" TEXT,
    "status" TEXT NOT NULL,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "turmas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "eventos" (
    "id" INTEGER NOT NULL,
    "slug" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "data" TIMESTAMPTZ(6),
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "eventos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pedidos" (
    "id" INTEGER NOT NULL,
    "conta_id" TEXT,
    "status" TEXT NOT NULL,
    "total" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "turma_id" INTEGER,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pedidos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inscricoes" (
    "id" TEXT NOT NULL,
    "turma_id" INTEGER NOT NULL,
    "aluno_id" TEXT,
    "pedido_id" INTEGER,
    "conta_id" TEXT,
    "status" TEXT NOT NULL,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inscricoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ingressos" (
    "id" TEXT NOT NULL,
    "evento_id" INTEGER NOT NULL,
    "inscricao_id" TEXT,
    "pedido_id" INTEGER,
    "financeiro" TEXT NOT NULL,
    "acesso" TEXT NOT NULL,
    "tipo" TEXT,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ingressos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mesas" (
    "id" TEXT NOT NULL,
    "evento_id" INTEGER NOT NULL,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mesas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lancamentos" (
    "id" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "valor" DECIMAL(12,2) NOT NULL,
    "data" DATE,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lancamentos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "perfis_acesso" (
    "id" TEXT NOT NULL,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "perfis_acesso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usuarios_equipe" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuarios_equipe_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "termos" (
    "id" INTEGER NOT NULL,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "termos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "solicitacoes_baixa" (
    "id" TEXT NOT NULL,
    "inscricao_id" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "solicitacoes_baixa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "avisos" (
    "id" TEXT NOT NULL,
    "inscricao_id" TEXT,
    "status" TEXT NOT NULL,
    "agendado_para" TIMESTAMPTZ(6),
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "avisos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "auditoria" (
    "id" TEXT NOT NULL,
    "acao" TEXT NOT NULL,
    "alvo" TEXT,
    "ator" TEXT,
    "em" TIMESTAMPTZ(6) NOT NULL,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auditoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ocorrencias" (
    "id" TEXT NOT NULL,
    "inscricao_id" TEXT,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ocorrencias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "acessos_online" (
    "id" TEXT NOT NULL,
    "conta_id" TEXT,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "acessos_online_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "aparelhos" (
    "id" TEXT NOT NULL,
    "conta_id" TEXT,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "aparelhos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recuperacoes_senha" (
    "id" TEXT NOT NULL,
    "conta_id" TEXT NOT NULL,
    "expira_em" TIMESTAMPTZ(6) NOT NULL,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "recuperacoes_senha_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "liberacoes_inscricao" (
    "id" TEXT NOT NULL,
    "turma_id" INTEGER NOT NULL,
    "expira_em" TIMESTAMPTZ(6) NOT NULL,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "liberacoes_inscricao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "beneficios" (
    "id" TEXT NOT NULL,
    "inscricao_id" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "beneficios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "certificados" (
    "id" TEXT NOT NULL,
    "codigo" TEXT,
    "turma_id" INTEGER NOT NULL,
    "inscricao_id" TEXT,
    "tipo" TEXT NOT NULL,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "certificados_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contatos" (
    "id" TEXT NOT NULL,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contatos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "conversas" (
    "id" TEXT NOT NULL,
    "contato_id" TEXT,
    "status" TEXT,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "conversas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "carrinhos" (
    "id" TEXT NOT NULL,
    "dados" JSONB NOT NULL,
    "seq" BIGSERIAL NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "carrinhos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "configuracoes" (
    "chave" TEXT NOT NULL,
    "dados" JSONB NOT NULL,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "configuracoes_pkey" PRIMARY KEY ("chave")
);

-- CreateTable
CREATE TABLE "auth_usuarios" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "email_verificado" BOOLEAN NOT NULL DEFAULT false,
    "imagem" TEXT,
    "usuario" TEXT,
    "usuario_exibicao" TEXT,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auth_usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "auth_sessoes" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "expira_em" TIMESTAMPTZ(6) NOT NULL,
    "ip" TEXT,
    "navegador" TEXT,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auth_sessoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "auth_contas" (
    "id" TEXT NOT NULL,
    "conta_provedor_id" TEXT NOT NULL,
    "provedor" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "access_token" TEXT,
    "refresh_token" TEXT,
    "id_token" TEXT,
    "access_token_expira_em" TIMESTAMPTZ(6),
    "refresh_token_expira_em" TIMESTAMPTZ(6),
    "scope" TEXT,
    "senha_hash" TEXT,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auth_contas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "auth_verificacoes" (
    "id" TEXT NOT NULL,
    "identificador" TEXT NOT NULL,
    "valor" TEXT NOT NULL,
    "expira_em" TIMESTAMPTZ(6) NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auth_verificacoes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "contas_email_key" ON "contas"("email");

-- CreateIndex
CREATE UNIQUE INDEX "contas_usuario_key" ON "contas"("usuario");

-- CreateIndex
CREATE INDEX "contas_cpf_idx" ON "contas"("cpf");

-- CreateIndex
CREATE UNIQUE INDEX "alunos_cpf_key" ON "alunos"("cpf");

-- CreateIndex
CREATE INDEX "alunos_nome_idx" ON "alunos"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "turmas_slug_key" ON "turmas"("slug");

-- CreateIndex
CREATE INDEX "pedidos_conta_id_idx" ON "pedidos"("conta_id");

-- CreateIndex
CREATE INDEX "pedidos_status_idx" ON "pedidos"("status");

-- CreateIndex
CREATE INDEX "inscricoes_turma_id_idx" ON "inscricoes"("turma_id");

-- CreateIndex
CREATE INDEX "inscricoes_aluno_id_idx" ON "inscricoes"("aluno_id");

-- CreateIndex
CREATE INDEX "inscricoes_conta_id_idx" ON "inscricoes"("conta_id");

-- CreateIndex
CREATE INDEX "ingressos_inscricao_id_idx" ON "ingressos"("inscricao_id");

-- CreateIndex
CREATE INDEX "ingressos_evento_id_idx" ON "ingressos"("evento_id");

-- CreateIndex
CREATE INDEX "ingressos_pedido_id_idx" ON "ingressos"("pedido_id");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_equipe_email_key" ON "usuarios_equipe"("email");

-- CreateIndex
CREATE INDEX "auditoria_em_idx" ON "auditoria"("em" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "certificados_codigo_key" ON "certificados"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "auth_usuarios_email_key" ON "auth_usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "auth_usuarios_usuario_key" ON "auth_usuarios"("usuario");

-- CreateIndex
CREATE UNIQUE INDEX "auth_sessoes_token_key" ON "auth_sessoes"("token");

-- CreateIndex
CREATE INDEX "auth_sessoes_usuario_id_idx" ON "auth_sessoes"("usuario_id");

-- CreateIndex
CREATE INDEX "auth_sessoes_expira_em_idx" ON "auth_sessoes"("expira_em");

-- CreateIndex
CREATE INDEX "auth_contas_usuario_id_idx" ON "auth_contas"("usuario_id");

-- CreateIndex
CREATE INDEX "auth_verificacoes_identificador_idx" ON "auth_verificacoes"("identificador");

-- AddForeignKey
ALTER TABLE "alunos" ADD CONSTRAINT "alunos_conta_id_fkey" FOREIGN KEY ("conta_id") REFERENCES "contas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inscricoes" ADD CONSTRAINT "inscricoes_turma_id_fkey" FOREIGN KEY ("turma_id") REFERENCES "turmas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inscricoes" ADD CONSTRAINT "inscricoes_aluno_id_fkey" FOREIGN KEY ("aluno_id") REFERENCES "alunos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inscricoes" ADD CONSTRAINT "inscricoes_pedido_id_fkey" FOREIGN KEY ("pedido_id") REFERENCES "pedidos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingressos" ADD CONSTRAINT "ingressos_evento_id_fkey" FOREIGN KEY ("evento_id") REFERENCES "eventos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingressos" ADD CONSTRAINT "ingressos_inscricao_id_fkey" FOREIGN KEY ("inscricao_id") REFERENCES "inscricoes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "beneficios" ADD CONSTRAINT "beneficios_inscricao_id_fkey" FOREIGN KEY ("inscricao_id") REFERENCES "inscricoes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "certificados" ADD CONSTRAINT "certificados_turma_id_fkey" FOREIGN KEY ("turma_id") REFERENCES "turmas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "certificados" ADD CONSTRAINT "certificados_inscricao_id_fkey" FOREIGN KEY ("inscricao_id") REFERENCES "inscricoes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "auth_sessoes" ADD CONSTRAINT "auth_sessoes_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "auth_usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "auth_contas" ADD CONSTRAINT "auth_contas_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "auth_usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;
