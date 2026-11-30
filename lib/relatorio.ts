import { jsPDF } from "jspdf";
import { d1 } from "./d1";

export async function gerarRelatorio(id: string) {
  const [registros, itens] = await d1([
    { sql: `SELECT c.id,c.criado_em,c.atualizado_em,c.resultado,c.resposta_ia,p.nome_ficticio,p.idade
      FROM consultas c JOIN pacientes p ON p.id=c.paciente_id WHERE c.id=?`, params: [id] },
    { sql: `SELECT s.nome,s.categoria FROM consulta_substancias cs JOIN substancias s
      ON s.id=cs.substancia_id WHERE cs.consulta_id=? ORDER BY s.id`, params: [id] },
  ]);
  const c = registros.results?.[0];
  if (!c) return null;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  doc.setProperties({ title: "Kumuã - Relatório educacional", author: "Kumuã" });
  let y = 22;
  function header() {
    doc.setFillColor(20, 118, 155); doc.rect(0, 0, 210, 14, "F");
    doc.setTextColor(255,255,255); doc.setFont("helvetica", "bold"); doc.setFontSize(12);
    doc.text("KUMUÃ  |  Projeto integrador", 15, 9);
    doc.setTextColor(28,48,63);
  }
  header();
  function room(h: number) { if (y+h > 276) { doc.addPage(); header(); y=22; } }
  function paragraph(value: unknown) {
    doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(28,48,63);
    // Standard PDF font supports Portuguese Latin characters; strip unsupported controls.
    const text = String(value ?? "Não informado").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "");
    const lines = doc.splitTextToSize(text, 180) as string[];
    for (const line of lines) { room(5); doc.text(line,15,y); y+=5; }
    y+=3;
  }
  function section(title: string) {
    room(15); y+=3; doc.setFont("helvetica","bold"); doc.setFontSize(12); doc.setTextColor(20,118,155);
    doc.text(title,15,y); y+=7;
  }
  section("Relatório educacional de interações");
  paragraph("Demonstração acadêmica. Somente dados fictícios.");
  paragraph(`Consulta: ${id}\nCriada em: ${c.criado_em} UTC\nAtualizada em: ${c.atualizado_em} UTC`);
  section("01. Perfil fictício");
  paragraph(`Nome fictício: ${c.nome_ficticio}\nIdade: ${c.idade ?? "Não informada"}\nOs demais dados do perfil não são usados para avaliação clínica.`);
  section("02. Substâncias informadas");
  const labels: Record<string,string> = { medicamentos:"Medicamentos", alimentos:"Alimentos", fitoterapicos:"Fitoterápicos / suplementos", chas:"Chás / plantas" };
  for (const s of itens.results ?? []) paragraph(`${s.nome} (${labels[String(s.categoria)] ?? s.categoria})`);
  section("03. Evidências e referências registradas");
  paragraph(c.resultado);
  section("04. Explicação educacional do Qwen");
  paragraph(c.resposta_ia || "Nenhuma resposta de IA registrada para esta consulta.");
  section("05. Limitações e segurança");
  paragraph("Base demonstrativa e incompleta. A ausência de registro não comprova segurança. Texto de IA não validado clinicamente. Não constitui diagnóstico, prescrição ou orientação para alterar tratamentos. Consulte um farmacêutico ou médico.");
  const n=doc.getNumberOfPages();
  for(let i=1;i<=n;i++){doc.setPage(i);doc.setDrawColor(170,200,215);doc.line(15,283,195,283);doc.setFont("helvetica","normal");doc.setFontSize(9);doc.setTextColor(70,95,110);doc.text(`Kumuã | Uso educacional | ${i}/${n}`,15,289);}
  return Buffer.from(doc.output("arraybuffer"));
}
