## Atualização da entrega de dezembro de 2026

- `/` é a landing page pública; `/sistema` e APIs exigem autenticação de demonstração em produção.
- O banco contém 22 registros de evidências confirmados em D1 (FDA, NCCIH, DailyMed). Não são evidências clinicamente validadas.
- Resultados e histórico exibem flashcards com referências; PDF conserva formato textual.
- Instalação: executar `schema.sql`, `evidencias.sql`, `evidencias_expansao.sql`, `evidencias_idosos.sql`, depois os blocos de `consultas_desempenho.sql`. Copiar `.env.example` para `.env.local` e preencher com valores próprios.
- Interface principal: `app/sistema/page.tsx`; landing: `app/page.tsx`, `app/landing.css`; cartões: `components/Flashcards.tsx`.
- Relatório, diagramas e capturas identificadas: pasta `docs/`.
- Testes sem autenticação em produção: landing 200; sistema e APIs 401. Build final aprovado.
- Credenciais para avaliação devem ser entregues exclusivamente em canal privado.
