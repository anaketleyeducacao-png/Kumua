-- Kumuã: esquema inicial para Cloudflare D1 (SQLite).
CREATE TABLE IF NOT EXISTS pacientes (
    id TEXT PRIMARY KEY NOT NULL,
    nome_ficticio TEXT NOT NULL,
    idade INTEGER CHECK (idade BETWEEN 0 AND 120),
    sexo_biologico TEXT,
    etnia TEXT,
    condicoes_saude TEXT,
    habitos TEXT NOT NULL DEFAULT '[]',
    criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS substancias (
    id INTEGER PRIMARY KEY,
    nome TEXT NOT NULL,
    nome_normalizado TEXT NOT NULL,
    categoria TEXT NOT NULL CHECK (categoria IN (
        'medicamentos', 'alimentos', 'fitoterapicos', 'chas'
    )),
    UNIQUE (nome_normalizado, categoria)
);

CREATE TABLE IF NOT EXISTS consultas (
    id TEXT PRIMARY KEY NOT NULL,
    paciente_id TEXT NOT NULL REFERENCES pacientes(id) ON DELETE CASCADE,
    resultado TEXT NOT NULL,
    resposta_ia TEXT,
    criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS consulta_substancias (
    consulta_id TEXT NOT NULL REFERENCES consultas(id) ON DELETE CASCADE,
    substancia_id INTEGER NOT NULL REFERENCES substancias(id) ON DELETE RESTRICT,
    PRIMARY KEY (consulta_id, substancia_id)
);

CREATE TABLE IF NOT EXISTS interacoes (
    id INTEGER PRIMARY KEY,
    substancia_a_id INTEGER NOT NULL REFERENCES substancias(id) ON DELETE RESTRICT,
    substancia_b_id INTEGER NOT NULL REFERENCES substancias(id) ON DELETE RESTRICT,
    descricao TEXT NOT NULL,
    fonte TEXT NOT NULL,
    CHECK (substancia_a_id < substancia_b_id),
    UNIQUE (substancia_a_id, substancia_b_id, fonte)
);
