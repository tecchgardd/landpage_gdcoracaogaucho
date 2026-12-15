# Cloudflare R2

Em R2, abrir cada bucket e verificar acesso público, domínios e CORS. Manter acesso público desativado para documentos e backups. A aplicação também pode servir mídia por /api/media sem publicar diretamente o bucket.

| Prefixo | Destino | Uso |
| --- | --- | --- |
| public/ | gdcoracaogaucho | Mídias da biblioteca |
| privado/ | gdcoracaogaucho-private | Termos, anexos, assinaturas e fotos de equipe |
| Fora da aplicação | gdcoracaogaucho-backups | Rotina administrativa independente |

No Cloudflare, gerar acesso S3 de leitura e escrita restrito aos dois primeiros buckets. A captura identifica permissão somente de leitura e listagem. A outra imagem não exibe o escopo da chave. Confirmar permissões no painel e renovar as credenciais antes de produção. A chave de backup nunca entra no ambiente Next. Para homologação usar nomes e chaves próprios. Verificar que uma requisição anônima ao objeto privado falha.

Permitir CORS PUT nos dois buckets apenas para as origens HTTPS do painel e do site que realizam upload. Permitir Content-Type e If-None-Match. Validar OPTIONS em homologação. O limite funcional é 5 MB. O PUT assinado expira em 300 segundos e exige criação condicional. A aplicação confere tipo e tamanho por HEAD. Documentos continuam servidos por rotas autenticadas sem cache. A migração usa streaming com concorrência dois e recusa colisões. Antes do corte revisar reservas pendentes antigas para que a rotina de limpeza não remova objetos preexistentes sem confirmação.
