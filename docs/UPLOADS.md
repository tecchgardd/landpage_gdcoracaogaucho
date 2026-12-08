# Fotos e vídeos no Neon Storage

Os formulários do painel enviam fotos e vídeos ao **Neon Storage** (S3-compatível) do projeto Neon. O bucket é privado: o site serve os arquivos pela própria origem em `/api/media/public/...`.

## Configuração

No `.env.local` (e nas variáveis da Vercel), só no servidor:

```
AWS_ENDPOINT_URL_S3=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=us-east-2
STORAGE_BUCKET=uploads
STORAGE_FOLDER=gd-coracao-gaucho
```

Gere a credencial no Console do Neon (Storage). Nenhuma chave pode ter prefixo `NEXT_PUBLIC_`, ficar no código ou ser enviada por chat. Mantenha a pasta estável entre deploys e use outra pasta (e outro branch do Neon) para testes: a contagem de 1.000 arquivos é por bucket e pasta.

O bucket precisa aceitar `PUT` por CORS das origens do site (o bucket `uploads` aceita qualquer origem hoje; dá para restringir aos domínios do site).

## Fluxo

1. `POST /api/midias { action: preparar }` confere a equipe, o destino, o tipo (JPG, PNG, WebP; vídeo MP4/WebM só no site) e o limite de 5 MB, e reserva uma vaga em `configuracoes` (trava consultiva, então envios simultâneos não passam de 1.000).
2. A resposta traz `key` (`public/<pasta>/<destino>/<uuid>.<ext>`) e uma URL assinada de `PUT`, válida por 1 hora, com o `Content-Type` fixado na assinatura.
3. O navegador envia o arquivo direto ao bucket. O corpo não passa pelas rotas do Next (o limite de 4,5 MB das funções da Vercel não se aplica).
4. `action: concluir` lê o objeto no bucket (`HeadObject`): tamanho positivo, até 5 MB, igual ao declarado, e tipo igual ao reservado. Se não confere, o objeto é apagado e o envio é recusado. Se confere, o asset ganha a URL `/api/media/<key>`.
5. Os comandos de cadastro só aceitam URLs novas que correspondam a uploads confirmados.

Envios interrompidos ou cancelados continuam registrados até a URL assinada expirar. Após 70 minutos, um novo envio apaga do bucket uma reserva antiga antes de devolver a vaga. Arquivos confirmados não são apagados por essa limpeza.

`GET /api/media/<key>` só entrega chaves em `public/` (sem `..`), com `Cache-Control: public, max-age=31536000, immutable` (cada envio tem uma chave nova), `nosniff`, CSP restrita e suporte a `Range` para vídeo.

## Testes

Execute `npm run typecheck`, `npm run lint` e `npm test`. `tests/media-uploads.test.mjs` cobre limites, concorrência, URL assinada, conferência no bucket, propriedade do envio, repetição da confirmação, limpeza e URLs aceitas.
