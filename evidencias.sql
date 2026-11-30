-- Base educacional demonstrativa, não exaustiva. Execute os três comandos separadamente.
INSERT INTO substancias (nome,nome_normalizado,categoria) VALUES
 ('Sinvastatina','sinvastatina','medicamentos'),
 ('Toranja','toranja','alimentos'),
 ('Ciclosporina','ciclosporina','medicamentos'),
 ('Erva-de-são-joão','erva-de-são-joão','fitoterapicos')
 ON CONFLICT(nome_normalizado,categoria) DO NOTHING;

INSERT INTO interacoes (substancia_a_id,substancia_b_id,descricao,fonte)
 SELECT MIN(a.id,b.id),MAX(a.id,b.id),
 'A toranja pode aumentar a quantidade de sinvastatina no sangue, elevando a possibilidade de efeitos adversos.',
 'https://www.fda.gov/consumers/consumer-updates/grapefruit-juice-and-some-drugs-dont-mix'
 FROM substancias a CROSS JOIN substancias b
 WHERE a.nome_normalizado='sinvastatina' AND a.categoria='medicamentos'
 AND b.nome_normalizado='toranja' AND b.categoria='alimentos'
 ON CONFLICT(substancia_a_id,substancia_b_id,fonte) DO NOTHING;

INSERT INTO interacoes (substancia_a_id,substancia_b_id,descricao,fonte)
 SELECT MIN(a.id,b.id),MAX(a.id,b.id),
 'A erva-de-são-joão pode reduzir o efeito da ciclosporina, um medicamento utilizado para prevenir rejeição de órgãos transplantados.',
 'https://www.nccih.nih.gov/health/know-science/how-medications-and-supplements-can-interact/some-supplements-may-decrease-the-effects-of-medications'
 FROM substancias a CROSS JOIN substancias b
 WHERE a.nome_normalizado='ciclosporina' AND a.categoria='medicamentos'
 AND b.nome_normalizado='erva-de-são-joão' AND b.categoria='fitoterapicos'
 ON CONFLICT(substancia_a_id,substancia_b_id,fonte) DO NOTHING;
