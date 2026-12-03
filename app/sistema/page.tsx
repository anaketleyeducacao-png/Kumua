"use client";

import { useState, type FormEvent } from "react";
import Flashcards from "../../components/Flashcards";

const categories = [
  { id: "medicamentos", label: "Medicamentos", example: "Ex.:\nLosartana\nMetformina" },
  { id: "alimentos", label: "Alimentos", example: "Ex.:\nToranja\nCafé" },
  { id: "fitoterapicos", label: "Fitoterápicos / suplementos", example: "Ex.:\nGinkgo biloba\nVitamina K" },
  { id: "chas", label: "Chás / plantas", example: "Ex.:\nErva-de-são-joão\nBoldo" },
] as const;
type CategoryId = (typeof categories)[number]["id"];

const habitOptions = [
  ["fumante", "🚬 Fumante"], ["alcool", "🍺 Bebe álcool"],
  ["vegetariano", "🥬 Vegetariano"], ["vegano", "🌱 Vegano"],
  ["ativo", "🏃 Ativo"], ["sedentario", "🪑 Sedentário"], ["idoso", "👴 Idoso"],
] as const;

type Consulta = {
  id: string;
  nome_ficticio: string;
  resultado: string;
  resposta_ia?: string | null;
  criado_em: string;
  total_substancias: number;
};
type Substance = { nome: string; categoria: CategoryId; label: string };
type SavedResult = { id: string; resultado: string; resposta_ia?: string | null; substances: Substance[] };

export default function Home() {
  const [tab, setTab] = useState<"analisar" | "historico">("analisar");
  const [darkMode, setDarkMode] = useState(false);
  const [profile, setProfile] = useState({ nome: "", idade: "", sexo: "", etnia: "", condicoes: "" });
  const [habits, setHabits] = useState<string[]>([]);
  const [entries, setEntries] = useState<Record<CategoryId, string>>({
    medicamentos: "", alimentos: "", fitoterapicos: "", chas: "",
  });
  const [saved, setSaved] = useState<SavedResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<Consulta[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [historyBusy, setHistoryBusy] = useState(false);
  const [historyMessage, setHistoryMessage] = useState("");
  const [exportBusy, setExportBusy] = useState(false);
  const [exportMessage, setExportMessage] = useState("");
  async function exportar(id: string, emailMode: boolean) {
    if (exportBusy) return;
    const email = emailMode ? window.prompt("Digite o e-mail de teste autorizado. O PDF será enviado como anexo.") : null;
    if (emailMode && (!email || !window.confirm("Confirma o envio do relatório com dados exclusivamente fictícios para " + email + "?"))) return;
    setExportBusy(true); setExportMessage("");
    try {
      const response = emailMode
        ? await fetch("/api/relatorios", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({id,email})})
        : await fetch(`/api/relatorios?id=${encodeURIComponent(id)}`, {cache:"no-store"});
      if (!response.ok) { const data=await response.json(); throw new Error(data.erro || "Falha na exportação."); }
      if (emailMode) { setExportMessage("Envio aceito pelo serviço de e-mail. Confira a caixa de entrada ou spam."); }
      else {
        const url=URL.createObjectURL(await response.blob());
        const a=document.createElement("a"); a.href=url; a.download=`kumua-${id}.pdf`; document.body.appendChild(a); a.click(); a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 10000);
        setExportMessage("PDF gerado. Confira seus downloads.");
      }
    } catch(e) { setExportMessage(e instanceof Error ? e.message : "Falha na exportação."); }
    finally { setExportBusy(false); }
  }

  const substances = categories.flatMap(({ id, label }) =>
    entries[id].split(/\r?\n/).map((name) => name.trim()).filter(Boolean)
      .map((nome) => ({ nome, categoria: id, label }))
  );
  const count = substances.length;
  const valid = count >= 2 && count <= 8;

  function changeProfile(field: keyof typeof profile, value: string) {
    setProfile((prev) => ({ ...prev, [field]: value }));
    setSaved(null); setError("");
  }

  function toggleHabit(habit: string) {
    setHabits((prev) => prev.includes(habit) ? prev.filter((item) => item !== habit) : [...prev, habit]);
    setSaved(null); setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!valid || saving) return;
    if (!profile.nome.trim()) {
      setError("Informe um nome fictício para o paciente.");
      return;
    }
    setSaved(null);
    setError("");
    setSaving(true);
    try {
      const response = await fetch("/api/consultas", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingId ? { id: editingId } : {}),
          perfil: { ...profile, habitos: habits },
          substancias: substances.map(({ nome, categoria }) => ({ nome, categoria })),
        }),
      });
      const data = await response.json();
      if (!response.ok || data.sucesso !== true) {
        throw new Error(typeof data.erro === "string" ? data.erro : "Não foi possível registrar a consulta.");
      }
      setSaved({ id: data.id, resultado: data.resultado, resposta_ia: data.resposta_ia, substances });
      setEditingId(null);
      setHistoryMessage("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha de comunicação com o servidor.");
    } finally {
      setSaving(false);
    }
  }

  async function loadHistory() {
    if (historyLoading) return;
    setHistoryLoading(true);
    setHistoryError("");
    try {
      const response = await fetch("/api/consultas", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || data.sucesso !== true || !Array.isArray(data.consultas)) {
        throw new Error(typeof data.erro === "string" ? data.erro : "Não foi possível carregar o histórico.");
      }
      setHistory(data.consultas);
    } catch (e) {
      setHistoryError(e instanceof Error ? e.message : "Falha de comunicação com o servidor.");
    } finally {
      setHistoryLoading(false);
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setProfile({ nome: "", idade: "", sexo: "", etnia: "", condicoes: "" });
    setHabits([]);
    setEntries({ medicamentos: "", alimentos: "", fitoterapicos: "", chas: "" });
    setSaved(null); setError("");
  }

  async function openEdit(id: string) {
    setHistoryBusy(true); setHistoryError(""); setHistoryMessage("");
    try {
      const response = await fetch(`/api/consultas?id=${encodeURIComponent(id)}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || data.sucesso !== true) throw new Error(data.erro || "Falha ao abrir consulta.");
      const c = data.consulta;
      const nextEntries: Record<CategoryId, string> = { medicamentos: "", alimentos: "", fitoterapicos: "", chas: "" };
      for (const category of categories) {
        nextEntries[category.id] = (c.substancias as Substance[]).filter(s => s.categoria === category.id).map(s => s.nome).join("\n");
      }
      const storedHabits: unknown = JSON.parse(c.habitos || "[]");
      setProfile({ nome: c.nome_ficticio, idade: c.idade == null ? "" : String(c.idade), sexo: c.sexo_biologico ?? "", etnia: c.etnia ?? "", condicoes: c.condicoes_saude ?? "" });
      setHabits(Array.isArray(storedHabits) ? storedHabits.filter(h => typeof h === "string") : []);
      setEntries(nextEntries); setEditingId(id); setSaved(null); setError(""); setTab("analisar");
    } catch (e) { setHistoryError(e instanceof Error ? e.message : "Falha ao abrir consulta."); }
    finally { setHistoryBusy(false); }
  }

  async function deleteConsulta(id: string) {
    if (!window.confirm("Excluir esta consulta do banco de dados? Esta ação não pode ser desfeita.")) return;
    setHistoryBusy(true); setHistoryError(""); setHistoryMessage("");
    try {
      const response = await fetch(`/api/consultas?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok || data.sucesso !== true) throw new Error(data.erro || "Falha ao excluir consulta.");
      if (saved?.id === id) setSaved(null);
      if (editingId === id) cancelEdit();
      setHistoryMessage("Consulta excluída com sucesso.");
      await loadHistory();
    } catch (e) { setHistoryError(e instanceof Error ? e.message : "Falha ao excluir consulta."); }
    finally { setHistoryBusy(false); }
  }

  return (
    <div className={`kumua-shell${darkMode ? " dark" : ""}`}>
      <div className="page-container">
        <header className="topbar">
          <div className="brand">
            <div className="brand-icon" aria-hidden="true">🌿</div>
            <div><h1>Kumuã</h1><p>DETECTOR DE INTERAÇÕES · MEDICAMENTOS · ALIMENTOS · FITOTERÁPICOS</p></div>
          </div>
          <button type="button" className="theme-button" aria-label={darkMode ? "Ativar tema claro" : "Ativar tema escuro"} onClick={() => setDarkMode(!darkMode)}>{darkMode ? "☀️" : "🌙"}</button>
        </header>

        <nav className="tabs" aria-label="Navegação principal">
          <button type="button" className={`tab${tab === "analisar" ? " active" : ""}`} aria-pressed={tab === "analisar"} disabled={historyBusy} onClick={() => setTab("analisar")}>🔍 Analisar</button>
          <button type="button" className={`tab${tab === "historico" ? " active" : ""}`} aria-pressed={tab === "historico"} disabled={saving || historyBusy} onClick={() => { setTab("historico"); void loadHistory(); }}>📋 Histórico</button>
        </nav>

        <main>
          {tab === "analisar" ? (
            <div className="analysis-grid">
              <form className="analysis-form" onSubmit={handleSubmit} aria-busy={saving}>
                {editingId && <div className="result-note" role="status"><strong>Editando uma consulta existente.</strong><p>As alterações serão gravadas no mesmo registro.</p><button type="button" className="secondary-button" disabled={saving} onClick={cancelEdit}>Cancelar edição</button></div>}
                <section className="panel" aria-labelledby="profile-heading">
                  <h2 id="profile-heading">👤 Perfil do Paciente</h2>
                  <p className="demo-note">Projeto acadêmico: utilize somente dados fictícios.</p>
                  <div className="field">
                    <label htmlFor="nome">Nome fictício do paciente</label>
                    <input required disabled={saving} id="nome" value={profile.nome} maxLength={100} placeholder="Ex.: Maria da Silva" onChange={(e) => changeProfile("nome", e.target.value)} />
                  </div>
                  <div className="profile-grid">
                    <div className="field"><label htmlFor="idade">Idade</label><input disabled={saving} id="idade" type="number" min="0" max="120" value={profile.idade} placeholder="Ex.: 45" onChange={(e) => changeProfile("idade", e.target.value)} /></div>
                    <div className="field"><label htmlFor="sexo">Sexo biológico</label><select disabled={saving} id="sexo" value={profile.sexo} onChange={(e) => changeProfile("sexo", e.target.value)}><option value="">Selecione</option><option value="feminino">Feminino</option><option value="masculino">Masculino</option><option value="intersexo">Intersexo</option><option value="nao_informado">Não informado</option></select></div>
                    <div className="field"><label htmlFor="etnia">Etnia / cor (opcional)</label><select disabled={saving} id="etnia" value={profile.etnia} onChange={(e) => changeProfile("etnia", e.target.value)}><option value="">Selecione</option><option>Branca</option><option>Preta</option><option>Parda</option><option>Amarela</option><option>Indígena</option><option>Não informado</option></select></div>
                  </div>
                  <div className="field"><label htmlFor="condicoes">Condições de saúde</label><input disabled={saving} id="condicoes" value={profile.condicoes} maxLength={250} placeholder="Ex.: hipertensão, diabetes tipo 2" onChange={(e) => changeProfile("condicoes", e.target.value)} /></div>
                  <fieldset className="habits"><legend>Hábitos e características</legend><div className="habit-list">{habitOptions.map(([id, label]) => <button type="button" disabled={saving} key={id} aria-pressed={habits.includes(id)} className={`habit${habits.includes(id) ? " selected" : ""}`} onClick={() => toggleHabit(id)}>{label}</button>)}</div></fieldset>
                </section>

                <section className="panel" aria-labelledby="substances-heading">
                  <h2 id="substances-heading">Substâncias</h2>
                  <p className="demo-note">Digite uma substância por linha.</p>
                  <div className="category-grid">{categories.map(({ id, label, example }) => <div className="field" key={id}><label htmlFor={id}>{label}</label><textarea disabled={saving} id={id} rows={3} maxLength={1000} placeholder={example} value={entries[id]} onChange={(e) => { setEntries((prev) => ({ ...prev, [id]: e.target.value })); setSaved(null); setError(""); }} /></div>)}</div>
                  <div className="selection-info"><span className={valid ? "valid" : "counter"} aria-live="polite">{count} de 8 substâncias</span><span>Informe de 2 a 8.</span></div>
                </section>
                <button type="submit" className="analyze-button" disabled={!valid || saving}>{saving ? "Consultando banco e IA…" : editingId ? "Salvar alterações" : "🔍 Analisar interações"}</button>
                {error && <div className="result-note" role="alert">{error}</div>}
              </form>

              <section className={`panel result-panel${saved ? " has-result" : ""}`} aria-label="Resultado da consulta" aria-live="polite">
                {saved ? <>
                  <h2>📋 Resultado da consulta</h2>
                  <div className="result-note"><strong>Consulta salva no Cloudflare D1.</strong><Flashcards key={saved.id} resultado={saved.resultado} /><p>ID: {saved.id}</p></div>
                  {saved.resposta_ia && <div className="result-note"><strong>✨ Explicação educacional do Qwen</strong><p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{saved.resposta_ia}</p><p className="demo-note">Texto gerado por IA, não validado clinicamente. Confira as fontes do banco e consulte um profissional de saúde.</p></div>}
                  <ul className="substance-list">{saved.substances.map(({nome, label}, index) => <li key={`${index}-${nome}`}><strong>{nome}</strong><span>{label}</span></li>)}</ul>
                  <p className="demo-note">Relatório acadêmico. O envio por e-mail é limitado ao destinatário de teste.</p>
                  <div className="export-actions"><button type="button" className="secondary-button" disabled={exportBusy || saving} onClick={() => void exportar(saved.id,false)}>📄 Baixar PDF</button><button type="button" className="secondary-button" disabled={exportBusy || saving} onClick={() => void exportar(saved.id,true)}>✉️ Enviar por e-mail</button></div>
                  {(exportBusy || exportMessage) && <p className="result-note" role="status">{exportBusy ? "Processando relatório…" : exportMessage}</p>}
                </> : <div className="empty-result"><span aria-hidden="true">🌿</span>{saving ? <p>Consultando banco e IA…</p> : <p>Preencha o formulário<br />e clique em Analisar Interações<br />para ver o resultado aqui.</p>}</div>}
              </section>
            </div>
          ) : (
            <section className="panel history-panel" aria-labelledby="history-heading">
              <h2 id="history-heading">📋 Histórico de consultas</h2>
              <button type="button" className="secondary-button" disabled>🗑 Limpar histórico</button>
              <button type="button" className="secondary-button" style={{ marginLeft: 8 }} disabled={historyLoading || historyBusy} onClick={() => void loadHistory()}>↻ Atualizar histórico</button>
              {(exportBusy || exportMessage) && <p className="result-note" role="status">{exportBusy ? "Processando relatório…" : exportMessage}</p>}
              {historyMessage && <p className="result-note" role="status">{historyMessage}</p>}
              {historyError && <div className="result-note" role="alert">{historyError}</div>}
              <div aria-live="polite" aria-busy={historyLoading || historyBusy}>
                {historyLoading ? <div className="empty-history">Carregando consultas…</div>
                  : history.length === 0 ? <div className="empty-history">📭 Nenhuma consulta ainda.</div>
                  : <ul className="substance-list">{history.map((consulta) => (
                    <li key={consulta.id} style={{ display: "block" }}>
                      <strong>{consulta.nome_ficticio}</strong>
                      <p className="demo-note">{consulta.criado_em} UTC · {consulta.total_substancias} substâncias</p>
                      <details><summary>Ver resultado registrado</summary><Flashcards key={consulta.id} resultado={consulta.resultado} />{consulta.resposta_ia && <div className="result-note"><strong>✨ Explicação educacional do Qwen</strong><p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{consulta.resposta_ia}</p><p className="demo-note">Texto gerado por IA, não validado clinicamente.</p></div>}</details>
                      <div className="export-actions" style={{ maxWidth: 340 }}>
                        <button type="button" className="secondary-button" disabled={historyBusy || historyLoading} onClick={() => void openEdit(consulta.id)}>✏️ Editar consulta</button>
                        <button type="button" className="secondary-button" disabled={historyBusy || historyLoading} onClick={() => void deleteConsulta(consulta.id)}>🗑 Excluir consulta</button>
                      </div>
                      <div className="export-actions" style={{ maxWidth: 340 }}>
                        <button type="button" className="secondary-button" disabled={exportBusy || historyBusy} onClick={() => void exportar(consulta.id,false)}>📄 Baixar PDF</button>
                        <button type="button" className="secondary-button" disabled={exportBusy || historyBusy} onClick={() => void exportar(consulta.id,true)}>✉️ Enviar por e-mail</button>
                      </div>
                    </li>
                  ))}</ul>}
              </div>
            </section>
          )}
        </main>
        <footer className="disclaimer"><p>⚠️ Ferramenta educacional. Não substitui orientação de farmacêutico ou médico.</p><p>A ausência de uma interação cadastrada não garante que a combinação seja segura.</p></footer>
      </div>
    </div>
  );
}



