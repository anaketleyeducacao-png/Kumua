-- Kumuã | Expansão educacional: polifarmácia e envelhecimento
-- 02/12/2026. Seleção de exemplos, não ranking de frequência no Piauí.
-- Descrições próprias de fatos farmacológicos; não reproduz bulas completas.
-- Referências contextuais: Secoli (2010), doi:10.1590/S0034-71672010000100023;
-- Manual MSD, Categorias de fármacos de risco em idosos (2025).
-- Fontes por par: DailyMed, FDA e NCCIH. Revisão farmacêutica pendente.
-- Não usar para decisões clínicas ou dados reais. Não apaga dados existentes.
-- Executar os blocos separadamente, na ordem. Repetição não duplica par+fonte.

-- BLOCO 1: catálogo de substâncias
INSERT INTO substancias (nome, nome_normalizado, categoria) VALUES
 ('Cimetidina', 'cimetidina', 'medicamentos'),
 ('Diazepam', 'diazepam', 'medicamentos'),
 ('Diclofenaco', 'diclofenaco', 'medicamentos'),
 ('Fluconazol', 'fluconazol', 'medicamentos'),
 ('Ginkgo biloba', 'ginkgo biloba', 'fitoterapicos'),
 ('Glipizida', 'glipizida', 'medicamentos'),
 ('Hidroclorotiazida', 'hidroclorotiazida', 'medicamentos'),
 ('Ibuprofeno', 'ibuprofeno', 'medicamentos'),
 ('Lisinopril', 'lisinopril', 'medicamentos'),
 ('Losartana', 'losartana', 'medicamentos'),
 ('Metformina', 'metformina', 'medicamentos'),
 ('Morfina', 'morfina', 'medicamentos'),
 ('Sertralina', 'sertralina', 'medicamentos'),
 ('Tramadol', 'tramadol', 'medicamentos'),
 ('Varfarina', 'varfarina', 'medicamentos'),
 ('Ácido acetilsalicílico', 'ácido acetilsalicílico', 'medicamentos')
ON CONFLICT(nome_normalizado, categoria) DO NOTHING;

-- BLOCO 2: evidências com referências específicas
WITH novas(a,ca,b,cb,descricao,fonte) AS (VALUES
 ('losartana', 'medicamentos', 'ibuprofeno', 'medicamentos', 'A associação da losartana com um anti-inflamatório não esteroidal, como o ibuprofeno, pode reduzir o efeito anti-hipertensivo e prejudicar a função renal. O risco renal merece atenção especial em idosos, pessoas desidratadas ou com função renal comprometida.', 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=0c9f3e8c-eafb-4be4-aca5-1d5aa3d7d738'),
 ('lisinopril', 'medicamentos', 'ibuprofeno', 'medicamentos', 'O ibuprofeno, como anti-inflamatório não esteroidal, pode reduzir o efeito anti-hipertensivo do lisinopril e aumentar o risco de alteração da função renal, especialmente em idosos e pessoas com função renal comprometida.', 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=12d6fe7e-b5a2-4d49-9a06-a6150234d061'),
 ('hidroclorotiazida', 'medicamentos', 'ibuprofeno', 'medicamentos', 'Anti-inflamatórios não esteroidais, como o ibuprofeno, podem reduzir os efeitos diurético e anti-hipertensivo da hidroclorotiazida em alguns pacientes.', 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=ef8a7dee-3704-4c62-8981-f8adfb47f5d0'),
 ('varfarina', 'medicamentos', 'ibuprofeno', 'medicamentos', 'O uso concomitante de varfarina e ibuprofeno pode aumentar a probabilidade de sangramento.', 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=541c9a70-adaf-4ef3-94ba-ad4e70dfa057'),
 ('varfarina', 'medicamentos', 'diclofenaco', 'medicamentos', 'A associação da varfarina com diclofenaco pode elevar o risco de sangramento.', 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=541c9a70-adaf-4ef3-94ba-ad4e70dfa057'),
 ('varfarina', 'medicamentos', 'ácido acetilsalicílico', 'medicamentos', 'O ácido acetilsalicílico tem efeito antiplaquetário; sua associação com a varfarina pode aumentar o risco de sangramento.', 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=541c9a70-adaf-4ef3-94ba-ad4e70dfa057'),
 ('diazepam', 'medicamentos', 'morfina', 'medicamentos', 'A associação de um benzodiazepínico, como diazepam, com um opioide, como morfina, pode provocar sedação excessiva e depressão respiratória. Trata-se de um alerta de segurança, não de uma recomendação de uso.', 'https://www.fda.gov/drugs/information-drug-class/new-safety-measures-announced-opioid-analgesics-prescription-opioid-cough-products-and'),
 ('glipizida', 'medicamentos', 'fluconazol', 'medicamentos', 'O fluconazol pode aumentar a exposição à glipizida e o risco de hipoglicemia. A referência consultada é de comprimidos de glipizida de liberação prolongada.', 'https://dailymed.nlm.nih.gov/dailymed/lookup.cfm?setid=84794a52-b717-488c-8533-6425c83d405f&version=2'),
 ('metformina', 'medicamentos', 'cimetidina', 'medicamentos', 'A cimetidina pode reduzir a eliminação renal da metformina, aumentar sua exposição sistêmica e elevar o risco de acidose láctica.', 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=1c046303-993c-4111-ac9a-40a0d97ca6a2'),
 ('sertralina', 'medicamentos', 'tramadol', 'medicamentos', 'O uso concomitante de sertralina e tramadol pode aumentar o risco de síndrome serotoninérgica.', 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=957ba196-0b9b-4cda-bd15-28357ced8d2f'),
 ('varfarina', 'medicamentos', 'ginkgo biloba', 'fitoterapicos', 'O ginkgo pode aumentar o risco de sangramento em pessoas que utilizam anticoagulantes como a varfarina.', 'https://www.nccih.nih.gov/health/ginkgo')
)
INSERT INTO interacoes (substancia_a_id, substancia_b_id, descricao, fonte)
SELECT MIN(sa.id,sb.id), MAX(sa.id,sb.id), n.descricao,n.fonte
FROM novas n
JOIN substancias sa ON sa.nome_normalizado=n.a AND sa.categoria=n.ca
JOIN substancias sb ON sb.nome_normalizado=n.b AND sb.categoria=n.cb
WHERE sa.id<>sb.id
ON CONFLICT(substancia_a_id,substancia_b_id,fonte) DO NOTHING;

-- BLOCO 3: conferir total de evidências e de pares distintos
SELECT COUNT(*) AS total_evidencias FROM interacoes;
SELECT COUNT(*) AS total_pares FROM (
 SELECT DISTINCT substancia_a_id,substancia_b_id FROM interacoes
);

-- BLOCO 4: consultar pares e respectivas fontes
SELECT a.nome AS substancia_a,b.nome AS substancia_b,i.descricao,i.fonte
FROM interacoes i
JOIN substancias a ON a.id=i.substancia_a_id
JOIN substancias b ON b.id=i.substancia_b_id
ORDER BY i.id;
