# 🌿 Kumuã

Detector educacional de interações entre medicamentos, alimentos,
fitoterápicos, suplementos e chás.

## Sobre o projeto

O Kumuã é um projeto integrador do Bacharelado em Inteligência
Artificial que reúne desenvolvimento front-end, banco de dados
relacional e integração com inteligência artificial generativa.

Seu objetivo é facilitar a compreensão de interações entre
substâncias a partir de evidências previamente cadastradas.

## Acesso ao sistema

https://kumua.vercel.app

O acesso à demonstração é protegido por autenticação.
As credenciais são disponibilizadas separadamente.

## Funcionalidades

- Cadastro de perfil fictício.
- Análise de 2 a 8 substâncias.
- Busca de interações documentadas.
- Explicação educacional utilizando Qwen.
- Histórico persistente de consultas.
- Cadastro, leitura, edição e exclusão (CRUD).
- Geração de relatórios em PDF.
- Envio de relatórios por e-mail.
- Modo claro e escuro.
- Validação de dados.
- Autenticação para demonstração em produção.

## Tecnologias utilizadas

| Tecnologia | Finalidade |
| --- | --- |
| React | Interface do usuário |
| Next.js | Framework e backend |
| TypeScript | Linguagem de programação |
| CSS | Estilização e responsividade |
| Cloudflare D1 | Banco de dados relacional SQLite |
| SQL | Consultas e manipulação de dados |
| Qwen | Inteligência artificial generativa |
| Groq | API de acesso ao modelo Qwen |
| jsPDF | Geração de relatórios |
| Brevo | Envio de e-mails transacionais |
| Vercel | Hospedagem |
| Git e GitHub | Controle de versão |

## Arquitetura

```mermaid
flowchart TD
    A[Usuario] --> B[Interface React]
    B --> C[Backend Next.js - Vercel]
    C --> D[Cloudflare D1]
    D --> C
    C --> E[Groq - Qwen]
    E --> C
    C --> F[jsPDF]
    F --> B
    F --> G[Brevo]
    G --> H[Email autorizado]
```

## Banco de dados

O sistema utiliza cinco tabelas relacionais:

| Tabela | Finalidade |
| --- | --- |
| pacientes | Perfis fictícios |
| consultas | Resultados e respostas da IA |
| substancias | Catálogo de substâncias |
| consulta_substancias | Relacionamento muitos para muitos |
| interacoes | Evidências e referências |

### Diagrama entidade-relacionamento

```mermaid
erDiagram
    pacientes ||--o{ consultas : possui
    consultas ||--o{ consulta_substancias : contem
    substancias ||--o{ consulta_substancias : participa
    substancias ||--o{ interacoes : substancia_a
    substancias ||--o{ interacoes : substancia_b
```

O banco possui cinco chaves estrangeiras e restrições
de integridade referencial.

## Inteligência artificial

O Qwen é integrado por meio da API Groq.

A aplicação consulta primeiro as evidências registradas no
Cloudflare D1. Quando existem evidências, elas são encaminhadas
ao modelo para gerar uma explicação educacional.

Os dados do perfil do paciente não são enviados ao modelo.

Quando não existem evidências cadastradas, a inteligência
artificial não é acionada.

A ausência de evidência cadastrada não significa que uma
combinação seja segura.

## Evidências demonstrativas

A base inicial possui duas interações documentadas:

- Sinvastatina e toranja.
- Ciclosporina e erva-de-são-joão.

As fontes são disponibilizadas nos resultados da consulta.

## Fundamentação científica e polifarmácia em idosos

O Kumuã investiga interações envolvendo medicamentos utilizados no tratamento de doenças crônicas, alimentos, suplementos, fitoterápicos e plantas medicinais.

A ampliação da base científica considera a vulnerabilidade da população idosa às interações medicamentosas, especialmente em situações de polifarmácia.

As evidências são organizadas em pares de substâncias, acompanhadas de descrições educacionais e referências rastreáveis.

### Referências científicas e institucionais

- SECOLI, S. R. Polifarmácia: interações e reações adversas no uso de medicamentos por idosos. Revista Brasileira de Enfermagem, v. 63, n. 1, 2010. https://doi.org/10.1590/S0034-71672010000100023
- Manual MSD. Categorias de fármacos de risco em idosos. https://www.msdmanuals.com/pt/profissional/geriatria/terapia-medicamentosa-em-idosos
- National Library of Medicine. DailyMed. https://dailymed.nlm.nih.gov/
- Food and Drug Administration (FDA). https://www.fda.gov/
- National Center for Complementary and Integrative Health (NCCIH). https://www.nccih.nih.gov/
- openFDA. https://open.fda.gov/.
  
A expansão regional para o Piauí e a validação clínica constituem perspectivas futuras do projeto.

## Consultas SQL e desempenho

O arquivo consultas_desempenho.sql contém:

- JOIN entre quatro tabelas.
- Agregação utilizando COUNT e GROUP BY.
- Verificação dos índices.
- EXPLAIN QUERY PLAN antes da indexação.
- Criação de índice.
- EXPLAIN QUERY PLAN depois da indexação.

Índice implementado:

```sql
CREATE INDEX IF NOT EXISTS idx_consultas_criado_em
ON consultas (criado_em DESC);
```

Antes:

```text
SCAN consultas
USE TEMP B-TREE FOR ORDER BY
```

Depois:

```text
SCAN consultas USING INDEX idx_consultas_criado_em
```

A comparação demonstra a eliminação da ordenação temporária
no plano de execução da consulta analisada.

## Rotas da API

| Método | Rota | Finalidade |
| --- | --- | --- |
| GET | /api/consultas | Consultar histórico ou registro |
| POST | /api/consultas | Criar consulta |
| PUT | /api/consultas | Editar consulta |
| DELETE | /api/consultas | Excluir consulta |
| GET | /api/relatorios | Baixar PDF |
| POST | /api/relatorios | Enviar PDF por e-mail |

## Estrutura do projeto

```text
Kumua/
├── app/
│   ├── api/
│   │   ├── consultas/
│   │   │   └── route.ts
│   │   └── relatorios/
│   │       └── route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── lib/
│   ├── acesso.ts
│   ├── d1.ts
│   ├── qwen.ts
│   └── relatorio.ts
├── public/
├── proxy.ts
├── schema.sql
├── evidencias.sql
├── consultas_desempenho.sql
├── package.json
└── README.md
```

## Instalação local

```bash
git clone https://github.com/anaketleyeducacao-png/Kumua.git
cd Kumua
npm ci
```

Configure um banco Cloudflare D1, executando os arquivos
schema.sql e evidencias.sql para uma instalação nova.

Crie um arquivo .env.local com as variáveis necessárias:

```dotenv
CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_DATABASE_ID=
CLOUDFLARE_API_TOKEN=

GROQ_API_KEY=
GROQ_MODEL=qwen/qwen3.8-27b

BREVO_API_KEY=
BREVO_FROM_EMAIL=
BREVO_FROM_NAME=Kumua
BREVO_TEST_EMAIL=

KUMUA_DEMO_PASSWORD=
KUMUA_DEMO_ORIGIN=
```

Nunca publique as credenciais no GitHub.

Execute:

```bash
npm run dev -- --hostname 127.0.0.1
```

Acesse http://127.0.0.1:3000

## Compilação e verificação

```bash
npx tsc --noEmit
npm run build
npm audit
```

## Segurança

- Credenciais armazenadas em variáveis de ambiente.
- Arquivo .env.local protegido pelo .gitignore.
- Integrações externas executadas no servidor.
- Consultas SQL parametrizadas.
- Validação de entradas.
- Autenticação compartilhada para demonstração em produção.
- Restrição do destinatário de e-mail.
- Uso exclusivo de dados fictícios.

A autenticação de demonstração não substitui uma arquitetura
completa de segurança para aplicações clínicas.

## Testes realizados

- Cadastro de consultas.
- Recuperação do histórico.
- Edição de consultas.
- Exclusão de consultas.
- Persistência no Cloudflare D1.
- Recuperação das duas evidências demonstrativas.
- Comportamento sem evidências cadastradas.
- Integração real com Qwen.
- Download de PDF.
- Recebimento de PDF por e-mail.
- Autenticação na Vercel.
- Consultas relacionais e indexação.

## Limitações

O Kumuã é um protótipo acadêmico educacional.

A base de evidências é demonstrativa e não constitui um
catálogo completo de interações.

O sistema não realiza diagnósticos, prescrições ou avaliações
clínicas individualizadas.

A inteligência artificial não foi validada clinicamente.

Não utilizar dados reais de pacientes.

## Trabalhos futuros

- Ampliação e validação científica da base de evidências.
- Reconhecimento de sinônimos e nomes comerciais.
- Contas individuais e controle de permissões.
- Isolamento de dados por instituição.
- Auditoria e monitoramento.
- Avaliação de conformidade com LGPD e requisitos regulatórios.
- Validação com profissionais de saúde.

## Desenvolvimento

Projeto Integrador - Bacharelado em Inteligência Artificial.

Desenvolvimento individual.

2026.
## Atualização da entrega de dezembro de 2026

- `/` é a landing page pública; `/sistema` e APIs exigem autenticação de demonstração em produção.
- O banco contém 22 registros de evidências confirmados em D1 (FDA, NCCIH, DailyMed). Não são evidências clinicamente validadas.
- Resultados e histórico exibem flashcards com referências; PDF conserva formato textual.
- Instalação: executar `schema.sql`, `evidencias.sql`, `evidencias_expansao.sql`, `evidencias_idosos.sql`, depois os blocos de `consultas_desempenho.sql`. Copiar `.env.example` para `.env.local` e preencher com valores próprios.
- Interface principal: `app/sistema/page.tsx`; landing: `app/page.tsx`, `app/landing.css`; cartões: `components/Flashcards.tsx`.
- Relatório, diagramas e capturas identificadas: pasta `docs/`.
- Testes sem autenticação em produção: landing 200; sistema e APIs 401. Build final aprovado.
- Credenciais para avaliação devem ser entregues exclusivamente em canal privado.
