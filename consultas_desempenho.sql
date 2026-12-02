-- KUMUA - Projeto Integrador
-- Consultas relacionais e desempenho

-- 1. JOIN entre quatro tabelas
SELECT
    p.nome_ficticio AS paciente,
    c.id AS consulta,
    s.nome AS substancia,
    s.categoria,
    c.criado_em
FROM consultas c
JOIN pacientes p
    ON p.id = c.paciente_id
JOIN consulta_substancias cs
    ON cs.consulta_id = c.id
JOIN substancias s
    ON s.id = cs.substancia_id
ORDER BY c.criado_em DESC;

-- 2. Agregacao por categoria
SELECT
    s.categoria,
    COUNT(*) AS total_registros,
    COUNT(DISTINCT cs.consulta_id) AS total_consultas
FROM consulta_substancias cs
JOIN substancias s
    ON s.id = cs.substancia_id
GROUP BY s.categoria
ORDER BY total_registros DESC;

-- 3. Verificar indices existentes
PRAGMA index_list('consultas');

-- 4. Plano de execucao antes do indice
-- Executar em um banco sem o indice abaixo.
EXPLAIN QUERY PLAN
SELECT id, paciente_id, criado_em
FROM consultas
ORDER BY criado_em DESC
LIMIT 50;

-- 5. Criar indice de desempenho
CREATE INDEX IF NOT EXISTS idx_consultas_criado_em
ON consultas (criado_em DESC);

-- 6. Verificar o novo indice
PRAGMA index_list('consultas');

-- 7. Plano de execucao depois do indice
EXPLAIN QUERY PLAN
SELECT id, paciente_id, criado_em
FROM consultas
ORDER BY criado_em DESC
LIMIT 50;
