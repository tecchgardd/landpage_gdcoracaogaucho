# Termo de compromisso: segurança e proteção de dados

## Link individual

- **Token.** É gerado com `crypto.getRandomValues`: 32 bytes (256 bits) em base64url, 43 caracteres. O banco guarda só o SHA-256 (`termRequests[].tokenHash`). O token existe apenas na requisição que cria a solicitação e na mensagem enviada ao aluno.
- **Vínculo.** Cada token está ligado a uma inscrição (e, por ela, ao aluno) e à versão do termo. A página não aceita outro identificador: dados na URL ou no corpo além do token são ignorados. Isso impede enumeração e acesso a documentos de outro aluno.
- **Validade.** O link vale 72 h (`termRequestConfig.linkHours`) e pode ser revogado. Um novo link revoga os anteriores. Depois do aceite, o link fica concluído e as outras solicitações são revogadas.
- **Versão nova.** Se uma nova versão for publicada, o link responde `TERMO_ATUALIZADO`. O conteúdo confirmado é conferido pelo hash do que foi lido.
- **Página.** Fica em `/termo/aceite/<token>` e tem:
  - `noindex, nofollow` (metadata e `X-Robots-Tag`);
  - `Referrer-Policy: no-referrer`;
  - `Cache-Control: no-store`;
  - nenhuma barra, CTA ou player de terceiros;
  - as chamadas à API com o token no corpo (não na URL, para não ir a logs) e com `referrerPolicy: no-referrer`.

## Código de validação (OTP)

| Parâmetro | Valor (`termRequestConfig`) |
|---|---|
| Dígitos | 6, sorteio uniforme (`newCode`, sem viés de módulo) |
| Validade | 5 minutos |
| Tentativas | 5 por código. Depois, só um código novo |
| Reenvio | Depois de 60 s. O novo código invalida o anterior |
| Uso | Único (`consumedAt`). A confirmação precisa acontecer até 15 min depois da validação |

- **Armazenamento.** O código é guardado como HMAC-SHA256 (`codeDigest`, segredo `TERM_OTP_SECRET` ou `NEON_AUTH_COOKIE_SECRET`), vinculado ao id da solicitação. Nunca fica em texto puro, nunca é logado ou auditado e nunca volta na resposta da API (só o destino mascarado). A comparação é em tempo constante.
- **Destino.** Sai do cadastro (telefone ou e-mail da inscrição) e não pode ser alterado pela página pública. Sem contato, a página orienta a regularização ou o termo físico.
- **Limites.**
  - Rota pública: 40 requisições por minuto por IP e 6 pedidos de código a cada 10 minutos por IP. Ficam em memória por instância e se somam aos limites gravados.
  - Lote da equipe: no máximo 300 alunos, sem repetir o mesmo canal antes de 10 minutos.
- **Concorrência.** As gravações passam pela trava consultiva da transação (`withState`). A confirmação confere de novo se já existe aceite. O índice único `termos_assinados (inscricao_id, termo_versao)` impede a duplicidade. Duas confirmações simultâneas resultam em um aceite só (coberto em teste).

## Evidências e integridade

Cada aceite eletrônico registra:

- a versão;
- o snapshot do conteúdo;
- o SHA-256 do conteúdo apresentado;
- o protocolo;
- o método e a identidade;
- a solicitação;
- as duas declarações;
- a data e a hora;
- o IP e o navegador (só em `termos_assinados`);
- o SHA-256 do PDF final.

O PDF é determinístico: o mesmo conteúdo sempre gera o mesmo arquivo. Se o armazenamento falhar depois de um aceite válido, as evidências ficam e o download refaz o PDF, conferindo o hash (cabeçalho `X-Documento-Integro`). Não é preciso aceitar de novo.

Documentos formalizados nunca são sobrescritos: chave por protocolo, linha única por versão e versões anteriores preservadas.

O termo físico guarda o arquivo original com o SHA-256 calculado no servidor. O tipo do arquivo é conferido pelo conteúdo (assinatura do PDF, JPG ou PNG).

O documento não usa assinatura desenhada artificial nem menciona ICP-Brasil. A página e o PDF dizem "aceite eletrônico com validação por código".

## Acesso e LGPD

- Documentos e arquivos ficam na área privada do Neon Storage (`privado/...`), servidos só ao titular ou à equipe com Termos, sem cache.
- O professor vê o status e o CPF mascarado.
- A página do link mostra só nome, CPF parcialmente oculto, curso, turma, unidade e o final da inscrição, além do termo, que contém os dados do próprio aluno.
- A auditoria não tem edição pela interface (só leitura). Códigos e tokens nunca entram nela.
- **Retenção.** O histórico de solicitações guarda as últimas 20 por inscrição. A retenção dos documentos segue a política do grupo, que ainda precisa ser homologada. Pedidos de titulares (acesso e cópia) são atendidos pela Minha Conta (download) e pela equipe (ficha do aluno › Histórico).

## Riscos conhecidos

- O contato do cadastro não tem verificação independente. Quem controla o WhatsApp ou o e-mail cadastrado consegue aceitar. Mantenha o cadastro atualizado e, em caso de dúvida, use a coleta presencial ou o termo físico.
- O limite por IP é por instância (serverless). O limite efetivo é o gravado: tentativas por código e intervalo de reenvio.
- Menores de idade: ainda não há a etapa do responsável legal. Use o termo físico assinado pelo responsável.
