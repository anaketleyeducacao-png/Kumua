-- Kumuã | Expansão educacional da base de evidências
-- Pesquisa documental: 02/12/2026. Resumos próprios em português.
-- Sem validação clínica. Apenas perfis fictícios; não orienta tratamentos.
-- FDA: https://www.fda.gov/about-fda/about-website/website-policies
-- NCCIH: https://www.nccih.nih.gov/tools/privacy
-- Execute o BLOCO 1 antes do BLOCO 2 no console D1.
-- Não apaga registros anteriores. Pode ser repetido sem duplicar as mesmas fontes.

-- BLOCO 1: catálogo de substâncias
INSERT INTO substancias (nome, nome_normalizado, categoria) VALUES
 ('Atorvastatina', 'atorvastatina', 'medicamentos'),
 ('Nifedipino', 'nifedipino', 'medicamentos'),
 ('Fexofenadina', 'fexofenadina', 'medicamentos'),
 ('Toranja', 'toranja', 'alimentos'),
 ('Digoxina', 'digoxina', 'medicamentos'),
 ('Varfarina', 'varfarina', 'medicamentos'),
 ('Imatinibe', 'imatinibe', 'medicamentos'),
 ('Erva-de-são-joão', 'erva-de-são-joão', 'fitoterapicos'),
 ('Glucosamina', 'glucosamina', 'fitoterapicos'),
 ('Ácido acetilsalicílico', 'ácido acetilsalicílico', 'medicamentos'),
 ('Ibuprofeno', 'ibuprofeno', 'medicamentos'),
 ('Nadolol', 'nadolol', 'medicamentos'),
 ('Chá verde', 'chá verde', 'chas')
ON CONFLICT(nome_normalizado, categoria) DO NOTHING;

-- BLOCO 2: nove novas combinações, com URL específica da fonte
WITH novas(a, ca, b, cb, descricao, fonte) AS (
 VALUES
 ('atorvastatina','medicamentos','toranja','alimentos',
  'A toranja pode interferir na metabolização da atorvastatina, aumentando a exposição ao medicamento e o risco de efeitos adversos. A magnitude depende da quantidade e de outros fatores.',
  'https://www.fda.gov/consumers/consumer-updates/grapefruit-juice-and-some-drugs-dont-mix'),
 ('nifedipino','medicamentos','toranja','alimentos',
  'A FDA identifica o nifedipino entre os medicamentos que podem interagir com a toranja. A magnitude e a relevância dependem das condições de uso.',
  'https://www.fda.gov/consumers/consumer-updates/grapefruit-juice-and-some-drugs-dont-mix'),
 ('fexofenadina','medicamentos','toranja','alimentos',
  'O suco de toranja pode reduzir a absorção da fexofenadina por interferência em transportadores, diminuindo seu efeito.',
  'https://www.fda.gov/consumers/consumer-updates/grapefruit-juice-and-some-drugs-dont-mix'),
 ('digoxina','medicamentos','erva-de-são-joão','fitoterapicos',
  'A erva-de-são-joão pode diminuir o efeito da digoxina. A fonte descreve aumento dos processos de inativação de medicamentos pela planta.',
  'https://www.nccih.nih.gov/health/know-science/how-medications-and-supplements-can-interact/some-supplements-may-decrease-the-effects-of-medications'),
 ('varfarina','medicamentos','erva-de-são-joão','fitoterapicos',
  'A erva-de-são-joão pode reduzir o efeito anticoagulante da varfarina, conforme alerta do NCCIH.',
  'https://www.nccih.nih.gov/health/know-science/how-medications-and-supplements-can-interact/some-supplements-may-decrease-the-effects-of-medications'),
 ('imatinibe','medicamentos','erva-de-são-joão','fitoterapicos',
  'A erva-de-são-joão pode reduzir o efeito do imatinibe, medicamento utilizado em tratamentos oncológicos.',
  'https://www.nccih.nih.gov/health/know-science/how-medications-and-supplements-can-interact/some-supplements-may-decrease-the-effects-of-medications'),
 ('varfarina','medicamentos','glucosamina','fitoterapicos',
  'A glucosamina pode intensificar o efeito anticoagulante da varfarina e elevar a possibilidade de sangramentos.',
  'https://www.nccih.nih.gov/health/know-science/how-medications-and-supplements-can-interact/some-supplements-may-increase-the-effects-and-side-effects-of-medications'),
 ('ácido acetilsalicílico','medicamentos','ibuprofeno','medicamentos',
  'O ibuprofeno pode interferir no efeito antiplaquetário cardioprotetor do ácido acetilsalicílico usado para prevenção cardiovascular. O efeito depende das condições de administração.',
  'https://www.fda.gov/drugs/safe-use-aspirin/information-about-taking-ibuprofen-and-aspirin-together'),
 ('nadolol','medicamentos','chá verde','chas',
  'O NCCIH relata que chá verde em doses elevadas pode reduzir a concentração sanguínea e a eficácia do nadolol. O achado não deve ser generalizado a qualquer quantidade ou preparação de chá.',
  'https://www.nccih.nih.gov/health/know-science/how-medications-and-supplements-can-interact/some-supplements-may-decrease-the-effects-of-medications')
)
INSERT INTO interacoes (substancia_a_id, substancia_b_id, descricao, fonte)
SELECT MIN(sa.id, sb.id), MAX(sa.id, sb.id), n.descricao, n.fonte
FROM novas n
JOIN substancias sa ON sa.nome_normalizado = n.a AND sa.categoria = n.ca
JOIN substancias sb ON sb.nome_normalizado = n.b AND sb.categoria = n.cb
WHERE sa.id <> sb.id
ON CONFLICT(substancia_a_id, substancia_b_id, fonte) DO NOTHING;

-- BLOCO 3: conferir quantidade (esperado: 11 se havia apenas as duas originais)
SELECT COUNT(*) AS total_evidencias FROM interacoes;

-- BLOCO 4: conferir pares e fontes
SELECT a.nome AS substancia_a, b.nome AS substancia_b,
       i.descricao, i.fonte
FROM interacoes i
JOIN substancias a ON a.id = i.substancia_a_id
JOIN substancias b ON b.id = i.substancia_b_id
ORDER BY i.id;
