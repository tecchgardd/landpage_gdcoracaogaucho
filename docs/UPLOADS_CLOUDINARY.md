# Fotos e vídeos no Cloudinary

Os novos uploads da landing page e dos cadastros administrativos usam o mesmo serviço: logo, capa e foto dos professores, vídeo de abertura, flyers de turmas/eventos, fotos de produtos e artes/assinaturas de certificados. Os formulários guardam a URL confirmada, sem converter o arquivo em base64 ou reduzir sua transparência. Arquivos antigos e caminhos estáticos continuam disponíveis; esta mudança não migra nem apaga mídias já publicadas.

## Configuração

No `.env.local` e nas variáveis do ambiente de hospedagem, preencha:

```dotenv
NEXT_PUBLIC_DATA_MODE=server
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_FOLDER=gd-coracao-gaucho
```

Use os valores do ambiente Cloudinary da plataforma. Nenhuma chave deve ter prefixo `NEXT_PUBLIC_`, ser colocada no código ou enviada por chat. Reinicie o servidor local ou gere um novo deploy após configurar. Não é necessário criar um preset unsigned.

Mantenha a pasta estável entre deploys e use outra pasta e outro schema de banco para testes. A contagem é da biblioteca desta plataforma nessa combinação de ambiente Cloudinary/pasta, não de outros projetos na mesma conta. O banco guarda os metadados na chave `midias:<cloud>:<pasta>` da tabela `configuracoes`, sem migration adicional. Não apague essa chave para liberar espaço, pois ela mantém o controle dos arquivos e dos envios pendentes.

## Limites e formatos

- Até **1.000 arquivos no total**, compartilhados entre todos os formulários e usuários da equipe. Reservas pendentes também ocupam vaga; a trava do Postgres impede ultrapassar o limite em envios simultâneos.
- Até **5 MB (5.242.880 bytes) por arquivo original**, inclusive vídeos. Não há compressão silenciosa para contornar o limite.
- Fotos: JPG, PNG e WebP. Assinaturas aceitam PNG e WebP, preservando transparência.
- Vídeos: MP4 e WebM; o vídeo de abertura usa o formato entregue pelo serviço.
- Trocar ou remover uma imagem de um formulário desvincula o arquivo daquele cadastro; não apaga o original, que pode estar em uso em outro local, e não devolve a vaga. Não há exclusão permanente de arquivos pela interface nesta entrega.

## Fluxo e conferência

1. O navegador valida tipo/tamanho e pede uma reserva autenticada em `POST /api/midias` (`action: preparar`). O servidor verifica a sessão, a permissão do destino e o limite global.
2. O servidor entrega uma assinatura vinculada a um identificador exclusivo, formatos permitidos e `overwrite=false`. Somente a assinatura e a API key pública chegam ao navegador; o segredo continua no servidor.
3. O arquivo segue diretamente para a Upload API do Cloudinary. O corpo binário não passa pelas rotas JSON do Next nem fica no banco.
4. `action: concluir` consulta o arquivo no Cloudinary pela operação assinada `explicit`. A confirmação usa os metadados retornados pelo provedor, incluindo tipo, pasta, formato, tamanho e URL; não confia nos metadados de resposta enviados pelo cliente. Arquivos incompatíveis são recusados e sua remoção remota é solicitada.
5. Somente depois da confirmação o campo recebe a URL. O formulário bloqueia o salvamento enquanto houver upload em andamento e preserva o valor anterior em caso de erro.

Novas referências remotas nos comandos de empresa, site, turmas/eventos, produtos e certificado precisam corresponder a um upload confirmado da biblioteca. Valores antigos sem alteração e caminhos estáticos válidos são preservados. Uma URL colada diretamente ou um novo data URL não substituem o upload no modo servidor.

Envios interrompidos ou cancelados continuam registrados até expirar a janela de assinatura do provedor. Após 70 minutos, uma nova tentativa limpa uma reserva antiga no Cloudinary antes de devolver a vaga; falha na limpeza conserva o registro. Isso impede reutilizar uma assinatura antiga para criar um arquivo fora da contagem. Arquivos confirmados não são removidos por essa limpeza.

`GET /api/midias` informa uso, pendências e configuração somente à equipe autorizada. No modo `local`/`api`, o envio retorna indisponível; não existe fallback que simule persistência em produção. A API externa precisará implementar este contrato se a plataforma voltar ao modo `api`.

## Validação

Execute `npm run typecheck`, `npm run lint` e `npm test`. `tests/media-uploads.test.mjs` cobre limites, concorrência, assinatura, conferência remota, propriedade do envio, repetição da confirmação e limpeza segura. A homologação com a conta Cloudinary real depende das variáveis acima; testes com provedor simulado não comprovam configuração de credenciais, disponibilidade ou permissões dessa conta.

Referências do provedor: [uploads assinados](https://cloudinary.com/documentation/upload_images) e [Upload API](https://cloudinary.com/documentation/image_upload_api_reference).
