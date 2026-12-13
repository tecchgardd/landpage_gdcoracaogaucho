# Evidências de homologação local

O ensaio usa dados sintéticos e PostgreSQL 18.7 Ubuntu extraído para um diretório temporário. O servidor escutou apenas em socket Unix. O papel de aplicação não tem privilégios administrativos. Não houve chamada ao Neon, Cloudflare, Asaas, DNS ou Coolify. O cliente HTTP dos testes ficou restrito à instância local.

| Verificação | Resultado |
| --- | --- |
| Node 24.24, npm ci --ignore-scripts --no-audit | 627 pacotes após o ajuste do lock |
| Prisma validate e generate | schema válido e cliente 7.10.1 gerado |
| npm run typecheck e lint | sem erros, 54 avisos de lint |
| npm test | 124 passaram, um teste dependente da data foi pulado porque o prazo da quarta aula já passou |
| npm run test:api | 27 passaram em nova base de teste |
| npm run build | Next 16.5.1, standalone com assets e artes, cerca de 89 MB. |
| npm audit e npm audit --omit=dev | zero alertas nas duas execuções finais |
| PostgreSQL | dump custom validado, restore e comparação de 386 linhas do inventário. Nova importação no mesmo destino recusada |
| Better Auth | cinco usuários fictícios restaurados, cinco contas, sem órfãos, formato de hash inesperado ou diferença detectada pelo verificador |
| Armazenamento | assinatura local de PUT condicional, segregação de chaves, HEAD, limites, controle do dono e limpeza. Servidor HTTP S3 simulado recebeu documento privado, recusou sobrescrita e permitiu leitura e exclusão. Teste de cópia inclui retomada e divergência |
| HTTP | GET /api/health 200, termo sem sessão 401, chave de termo na rota de mídia 404. Webhook Asaas sintético com token inválido 401, evento desconhecido autenticado enviado duas vezes 200 ignorado |
| Navegador | Chromium via Playwright, larguras 390 e 1366, site, loja, redirecionamento da conta ao login e painel responderam 200 sem exceder a largura. Não equivale a revisão visual completa |
| Documentos | suíte de termos e PDFs, geração de QR sintético e leitura com jsQR |

O primeiro ensaio de restore encontrou o schema public preexistente. A lista do pg_restore agora omite apenas sua criação e comentário, conservando as tabelas. O primeiro teste de API teve oito falhas com base sem exemplos, manutenção habilitada e expectativa antiga de acesso sem e-mail. A segunda base recebeu dados sintéticos e manutenção desabilitada. O teste agora exige a recusa de acesso sem e-mail, depois valida CPF e usuário com e-mail cadastrado. A regra de negócio permaneceu intacta.

## Como repetir a parte local

Em banco totalmente descartável, criar schemas teste e neon_auth. Aplicar as cinco migrations apenas no schema teste vazio com search_path=teste. Inicializar as tabelas de autenticação exclusivamente para a base sintética via getMigrations de better-auth/db/migration, pool com search_path=neon_auth e advanced.database.generateId igual a uuid. Em restauração real usar somente o verificador do guia 04. Nunca executar esse preparo sobre banco real.

Usar DATABASE_SCHEMA=teste, DB_SEED_DEMO=true, ADMIN_EMAIL e ADMIN_PASSWORD fictícios, BETTER_AUTH_SECRET aleatório, SITE_URL e BETTER_AUTH_URL em http://localhost:3147, MAINTENANCE_STORE=false e MAINTENANCE_STUDENT=false. Não configurar credenciais externas. Definir EMAIL_ENVIO=false. Executar `npm run build`, depois `PORT=3147 HOSTNAME=127.0.0.1 node .next/standalone/server.js`. Em outro terminal com as mesmas variáveis executar `npm run test:api`. A suíte modifica o banco e a senha temporária. Repetir somente em uma nova base isolada.

## Antes do corte

Ainda exigem ambiente isolado do responsável os testes de Railpack ou Docker, PostgreSQL privado real, usuários históricos e provedores OAuth, reset de senha e verificação de e-mail com coletor local, navegação autenticada entre subdomínios, certificados, permissões e CORS do R2, download autenticado dos documentos migrados, câmera física, credenciais de sandbox e checkout ponta a ponta. Não habilitar integração com produção para esses testes. Revisar visualmente histórico, galeria, termos, comprovantes, check-in, classes e painel do professor.

## Retirada dos serviços gerenciados

Os testes do cliente removido foram substituídos por verificações de ausência das duas rotas de WhatsApp, manutenção da proteção da central e destino do código de aceite no servidor. O fluxo manual pelo WhatsApp pode levar o link. A validação exige o e-mail cadastrado ou o procedimento presencial. O verificador de banco foi executado no PostgreSQL 18.7 descartável com papel de aplicação, base neondb e dados sintéticos, inclusive a partir do pacote standalone. A rede privada da VPS continua pendente.
