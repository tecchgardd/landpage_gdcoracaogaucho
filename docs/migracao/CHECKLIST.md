# Migração do GD Coração Gaúcho

**Decisão atual: homologação local concluída, corte de produção pendente.** A cópia de trabalho parte de 57a7c22, branch feat/migracao-coolify-r2. O diretório original e o Git pertencem a root. A cópia preserva o histórico e as mudanças estão no patch local. O código original não opera com as credenciais retiradas. Para a VPS usar esta branch com Better Auth e R2.

| Fase e guia | Entregas locais | Pendência externa |
| --- | --- | --- |
| [01 Auditoria](01-auditoria.md) | Mapeamento do código, lock e riscos | Confirmar acesso aos schemas na origem |
| [02 Banco](03-postgresql.md) | db/prisma.ts, postgres.sh e inventory.sql, teste de restauração | URL interna, extensões e janela para dump real |
| [03 Autenticação](04-better-auth.md) | auth.ts, authGateway.ts, proxy.ts, db/http.ts e routes.ts, auth.mjs. Removidos dois pacotes Neon e neon.ts | Verificar hashes reais, OAuth, sessão e recuperação |
| [04 R2](05-cloudflare-r2.md) | storage.ts e media/r2Storage.ts, roteamento por prefixo e PUT condicional. SDK existente | Renovar chaves, escopo de escrita e CORS |
| [05 Dados](08-migracao-dados.md) | references.sql e arquivos.mjs, inventário, retomada e comparação | Verificar chaves reais, custos e autorizar cópia |
| [06 Variáveis](06-variaveis-ambiente.md) | .env.example e .gitignore, segredos de backup separados | Cadastrar variáveis no Coolify |
| [07 Deploy](07-docker-coolify.md) | Dockerfile, .dockerignore, standalone.mjs, next.config.mjs, rota de saúde e dois contratos | Executar build no Railpack ou Docker |
| [08 Segurança](10-seguranca.md) | package.json e lock atualizados, zero alertas atuais | Rotacionar credenciais e revisar permissões |
| [09 Domínio](11-testes.md) | API, domínio, pagamentos simulados, termos e navegação básica | Conferir integrações e regras com perfis reais autorizados |
| [10 Hosts](02-arquitetura.md) | Análise de proxy, origens, cookies e rotas | TLS e navegação entre hosts isolados |
| [11 Backup](09-backup-restore.md) | Política, retenção e recuperação documentadas | Habilitar rotinas e testar restauração externa |
| [12 Validação](11-testes.md) | Testes locais, documentação e [retorno](12-rollback.md) | Homologação e aprovação formal |

## Sequência para o responsável

- [x] Auditar, implementar e verificar localmente sem alterar produção.
- [ ] Abrir a cópia migrada ou aplicar o patch na mesma revisão em branch de trabalho com Git gravável. Usar o novo .env.example como referência. Não copiar o .env.local antigo de produção.
- [ ] Seguir 03, 08 e 04 com banco vazio na rede privada e acesso à origem restabelecido. Não usar a credencial administrativa como usuário de aplicação.
- [ ] Seguir 05 e 08 para mídia e documentos. Confirmar o escopo da segunda chave e configurar backups conforme 09.
- [ ] Após autorização para disponibilizar o código, seguir 06 e 07 para o primeiro deploy de homologação. Executar 11, inclusive os fluxos pendentes. Conferir o plano 12.
- [ ] Somente após aprovação, congelar escritas, reconciliar o delta, verificar a origem de retorno, autorizar corte e observar o novo ambiente. Nenhuma mudança de DNS, deploy, push ou merge foi executada.

### Configuração atual

- [x] Retirados cliente, tarefas de envio e webhook do provedor de WhatsApp. Mantidos os botões manuais, o histórico dos atendimentos e a integração com Instagram.
- [x] PostgreSQL e Better Auth locais, sem SDK ou chaves do serviço de origem. Os nomes históricos das tabelas e do registro de mídia continuam válidos.
- [ ] Preencher DATABASE_URL no recurso da aplicação com o host privado e o papel gdcoracaogaucho. Conferir a rede com o verificador do guia 03. Não liberar escrita antes da validação dos dados.
