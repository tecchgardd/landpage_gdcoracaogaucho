-- Execute na cópia restaurada. Emite somente chaves para um manifesto restrito.
BEGIN READ ONLY;
WITH refs AS (
  SELECT pdf_chave AS key FROM public.termos_assinados
  UNION SELECT assinatura_chave FROM public.termos_assinados
  UNION SELECT jsonb_path_query(dados, '$.terms[*].document.pdfKey') #>> '{}' FROM public.inscricoes
  UNION SELECT jsonb_path_query(dados, '$.terms[*].document.signatureKey') #>> '{}' FROM public.inscricoes
  UNION SELECT jsonb_path_query(dados, '$.physicalTerms[*].file.key') #>> '{}' FROM public.inscricoes
  UNION SELECT jsonb_path_query(dados, '$.entries[*] ? (@.status == "PRONTO").key') #>> '{}'
    FROM public.configuracoes WHERE chave LIKE 'midias:neon:%'
)
SELECT key FROM refs WHERE key <> '' ORDER BY key;
COMMIT;
