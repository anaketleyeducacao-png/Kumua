import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { d1, type Statement } from "../../../lib/d1";

import { explicarInteracoes, type Evidencia } from "../../../lib/qwen";

const categorias = ["medicamentos", "alimentos", "fitoterapicos", "chas"];
const habitosPermitidos = ["fumante", "alcool", "vegetariano", "vegano", "ativo", "sedentario", "idoso"];
const normalizar = (s: string) => s.normalize("NFC").trim().toLowerCase().replace(/\s+/g, " ");
const erro = (mensagem: string, status: number) => NextResponse.json({ sucesso: false, erro: mensagem }, { status });

export async function GET(request: Request) {
  // Fase de desenvolvimento local. Antes de publicar, proteger as rotas.
  if (process.env.NODE_ENV !== "development") return erro("Acesso indisponível nesta fase.", 403);
  try {
    const id = new URL(request.url).searchParams.get("id");
    if (id !== null) {
      if (!idValido(id)) return erro("Identificador inválido.", 400);
      const [cabecalho, itens] = await d1([
        { sql: `SELECT c.id, c.resultado, c.resposta_ia, p.nome_ficticio, p.idade, p.sexo_biologico,
          p.etnia, p.condicoes_saude, p.habitos FROM consultas c
          JOIN pacientes p ON p.id=c.paciente_id WHERE c.id=?`, params: [id] },
        { sql: `SELECT s.nome,s.categoria FROM consulta_substancias cs
          JOIN substancias s ON s.id=cs.substancia_id WHERE cs.consulta_id=? ORDER BY s.id`, params: [id] },
      ]);
      const registro = cabecalho.results?.[0];
      if (!registro) return erro("Consulta não encontrada.", 404);
      return NextResponse.json({ sucesso: true, consulta: { ...registro, substancias: itens.results ?? [] } });
    }
    const [result] = await d1([{ sql: `SELECT c.id, p.nome_ficticio, c.resultado, c.resposta_ia, c.criado_em,
      (SELECT COUNT(*) FROM consulta_substancias cs WHERE cs.consulta_id = c.id) AS total_substancias
      FROM consultas c JOIN pacientes p ON p.id = c.paciente_id
      ORDER BY c.criado_em DESC, c.id DESC LIMIT 50` }]);
    return NextResponse.json({ sucesso: true, consultas: result.results ?? [] });
  } catch {
    return erro("Não foi possível consultar o D1. Confira a configuração do servidor.", 502);
  }
}

const idValido = (id: unknown): id is string => typeof id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

export async function POST(request: Request) { return salvar(request, false); }
export async function PUT(request: Request) { return salvar(request, true); }

async function salvar(request: Request, editar: boolean) {
  if (process.env.NODE_ENV !== "development") return erro("Acesso indisponível nesta fase.", 403);
  let body: unknown;
  try { body = await request.json(); } catch { return erro("JSON inválido.", 400); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return erro("Dados inválidos.", 400);
  const { perfil, substancias, id } = body as Record<string, unknown>;
  if (editar && !idValido(id)) return erro("Identificador inválido.", 400);
  if (!perfil || typeof perfil !== "object" || Array.isArray(perfil) || !Array.isArray(substancias) || substancias.length < 2 || substancias.length > 8) return erro("Informe um perfil fictício e de 2 a 8 substâncias.", 400);
  const p = perfil as Record<string, unknown>;
  const nome = typeof p.nome === "string" ? p.nome.trim() : "";
  if (!nome || nome.length > 100) return erro("Informe um nome fictício de até 100 caracteres.", 400);
  const idade = p.idade === undefined || p.idade === "" || p.idade === null ? "" : String(p.idade);
  if (idade !== "" && (!/^\d{1,3}$/.test(idade) || Number(idade) > 120)) return erro("Idade inválida.", 400);
  const campos = ["sexo", "etnia", "condicoes"] as const;
  if (campos.some(k => p[k] !== undefined && (typeof p[k] !== "string" || (p[k] as string).length > 250))) return erro("Perfil inválido.", 400);
  const habitos = p.habitos ?? [];
  if (!Array.isArray(habitos) || habitos.length > 7 || habitos.some(h => typeof h !== "string" || !habitosPermitidos.includes(h))) return erro("Hábitos inválidos.", 400);
  const itens: { nome: string; categoria: string; normalizado: string }[] = [];
  for (const item of substancias) {
    if (!item || typeof item !== "object" || typeof item.nome !== "string" || typeof item.categoria !== "string" || !categorias.includes(item.categoria)) return erro("Substância inválida.", 400);
    const n = item.nome.trim();
    if (!n || n.length > 150) return erro("Nome da substância inválido.", 400);
    itens.push({ nome: n, categoria: item.categoria, normalizado: normalizar(n) });
  }
  if (new Set(itens.map(s => JSON.stringify([s.normalizado, s.categoria]))).size !== itens.length) return erro("Remova substâncias repetidas.", 400);
  const consultaId = editar ? String(id) : randomUUID();
  const pacienteId = randomUUID();
  let resultado: string;
  let resposta_ia = "";
  // Identifica pares por nome normalizado e categoria, sem adivinhar sinônimos.
  try {
    const [r] = await d1([{
      sql: `WITH selecionadas(nome,categoria) AS (VALUES ${itens.map(() => "(?,?)").join(",")})
        SELECT a.nome_normalizado AS a, b.nome_normalizado AS b,
          a.id AS aid, b.id AS bid, i.descricao, i.fonte
        FROM interacoes i JOIN substancias a ON a.id=i.substancia_a_id
        JOIN substancias b ON b.id=i.substancia_b_id
        JOIN selecionadas sa ON sa.nome=a.nome_normalizado AND sa.categoria=a.categoria
        JOIN selecionadas sb ON sb.nome=b.nome_normalizado AND sb.categoria=b.categoria
        ORDER BY a.id,b.id,i.id`,
      params: itens.flatMap(s => [s.normalizado,s.categoria]),
    }]);
    const rows = r.results ?? [];
    const evidencias: Evidencia[] = rows.map(row => ({ a: String(row.a), b: String(row.b), descricao: String(row.descricao), fonte: String(row.fonte) }));
    const totalPares = itens.length * (itens.length - 1) / 2;
    const pares = new Set(rows.map(row => `${row.aid}:${row.bid}`)).size;
    resultado = `Base demonstrativa: ${pares} de ${totalPares} pares com registros documentados.\nA ausência de registro não comprova segurança. A busca não reconhece automaticamente marcas, doses ou sinônimos. Não é uma avaliação clínica individual.`;
    if (evidencias.length) {
      resultado += "\n\n" + evidencias.map(e => `${e.a} + ${e.b}\n${e.descricao}\nFonte: ${e.fonte}`).join("\n\n");
      try { resposta_ia = await explicarInteracoes(evidencias); }
      catch { resultado += "\n\nQwen indisponível neste momento. As evidências do banco foram preservadas; edite e salve novamente para tentar outra vez."; }
    } else {
      resultado += "\n\nNenhum registro encontrado. Dados insuficientes. Qwen não acionado para evitar especulações.";
    }
  } catch { return erro("Não foi possível buscar as evidências no D1.", 502); }
  const perfilParams = [nome,idade,String(p.sexo ?? ""),String(p.etnia ?? ""),String(p.condicoes ?? ""),JSON.stringify(habitos)];
  const batch: Statement[] = editar ? [
    { sql: "UPDATE pacientes SET nome_ficticio=?,idade=CAST(NULLIF(?, '') AS INTEGER),sexo_biologico=NULLIF(?, ''),etnia=NULLIF(?, ''),condicoes_saude=NULLIF(?, ''),habitos=? WHERE id=(SELECT paciente_id FROM consultas WHERE id=?)", params: [...perfilParams,consultaId] },
    { sql: "UPDATE consultas SET resultado=?,resposta_ia=NULLIF(?, ''),atualizado_em=CURRENT_TIMESTAMP WHERE id=?", params: [resultado,resposta_ia,consultaId] },
    { sql: "DELETE FROM consulta_substancias WHERE consulta_id=?", params: [consultaId] },
  ] : [
    { sql: "INSERT INTO pacientes (id,nome_ficticio,idade,sexo_biologico,etnia,condicoes_saude,habitos) VALUES (?,?,CAST(NULLIF(?, '') AS INTEGER),NULLIF(?, ''),NULLIF(?, ''),NULLIF(?, ''),?)", params: [pacienteId,...perfilParams] },
    { sql: "INSERT INTO consultas (id,paciente_id,resultado,resposta_ia) VALUES (?,?,?,NULLIF(?, ''))", params: [consultaId,pacienteId,resultado,resposta_ia] },
  ];
  for (const s of itens) {
    batch.push({ sql: "INSERT INTO substancias (nome,nome_normalizado,categoria) VALUES (?,?,?) ON CONFLICT(nome_normalizado,categoria) DO NOTHING", params: [s.nome,s.normalizado,s.categoria] });
    batch.push({ sql: "INSERT INTO consulta_substancias (consulta_id,substancia_id) SELECT ?,id FROM substancias WHERE nome_normalizado=? AND categoria=?", params: [consultaId,s.normalizado,s.categoria] });
  }
  try {
    if (editar) {
      const [existe] = await d1([{ sql: "SELECT id FROM consultas WHERE id=?", params: [consultaId] }]);
      if (!existe.results?.length) return erro("Consulta não encontrada.", 404);
    }
    await d1(batch);
    return NextResponse.json({ sucesso: true, id: consultaId, resultado, resposta_ia: resposta_ia || null }, { status: editar ? 200 : 201 });
  } catch {
    return erro("Não foi possível salvar a consulta no D1.", 502);
  }
}

export async function DELETE(request: Request) {
  if (process.env.NODE_ENV !== "development") return erro("Acesso indisponível nesta fase.", 403);
  const id = new URL(request.url).searchParams.get("id");
  if (!idValido(id)) return erro("Identificador inválido.", 400);
  try {
    const [registro] = await d1([{ sql: "SELECT paciente_id FROM consultas WHERE id=?", params: [id] }]);
    const pacienteId = registro.results?.[0]?.paciente_id;
    if (typeof pacienteId !== "string") return erro("Consulta não encontrada.", 404);
    await d1([
      { sql: "DELETE FROM consultas WHERE id=?", params: [id] },
      { sql: "DELETE FROM pacientes WHERE id=? AND NOT EXISTS (SELECT 1 FROM consultas WHERE paciente_id=?)", params: [pacienteId,pacienteId] },
    ]);
    return NextResponse.json({ sucesso: true });
  } catch { return erro("Não foi possível excluir a consulta.", 502); }
}
