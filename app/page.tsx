
"use client";

import { useState, type FormEvent } from "react";

type CategoryId =
  | "medicamentos"
  | "alimentos"
  | "fitoterapicos"
  | "chás";

const categories: {
  id: CategoryId;
  title: string;
  placeholder: string;
}[] = [
  {
    id: "medicamentos",
    title: "Medicamentos",
    placeholder: "Ex.: Losartana 50 mg\nMetformina",
  },
  {
    id: "alimentos",
    title: "Alimentos",
    placeholder: "Ex.: Toranja (grapefruit)\nLeite",
  },
  {
    id: "fitoterapicos",
    title: "Fitoterápicos, suplementos e vitaminas",
    placeholder: "Ex.: Ginkgo biloba\nVitamina K",
  },
  {
    id: "chás",
    title: "Chás e plantas medicinais",
    placeholder: "Ex.: Erva-de-são-joão\nChá de alcaçuz",
  },
];

const initialEntries: Record<CategoryId, string> = {
  medicamentos: "",
  alimentos: "",
  fitoterapicos: "",
  "chás": "",
};

export default function Home() {
  const [activeTab, setActiveTab] = useState<"analisar" | "historico">(
    "analisar"
  );
  const [darkMode, setDarkMode] = useState(false);
  const [entries, setEntries] =
    useState<Record<CategoryId, string>>(initialEntries);
  const [message, setMessage] = useState("");

  const selectedCount = Object.values(entries)
    .flatMap((value) => value.split(/\r?\n/))
    .filter((item) => item.trim().length > 0).length;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (selectedCount < 2 || selectedCount > 8) {
      setMessage("Selecione entre 2 e 8 substâncias.");
      return;
    }

    setMessage(
      `Você informou ${selectedCount} substâncias. A consulta real será ativada após a integração com o banco de dados. Nenhuma interação foi analisada ainda.`
    );
  }

  return (
    <div className={`kumua-shell ${darkMode ? "dark" : ""}`}>
      <div className="page-container">
        <header className="topbar">
          <div className="brand">
            <div className="brand-icon">🌿</div>
            <div>
              <h1>Kumuã</h1>
              <p>DETECTOR DE INTERAÇÕES · MEDICAMENTOS · ALIMENTOS · FITOTERÁPICOS</p>
            </div>
          </div>

          <button
            type="button"
            className="theme-button"
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Alternar tema"
            title="Alternar tema"
          >
            {darkMode ? "☀️" : "🌙"}
          </button>
        </header>

        <nav className="tabs" aria-label="Navegação principal">
          <button
            type="button"
            className={activeTab === "analisar" ? "tab active" : "tab"}
            onClick={() => {
              setActiveTab("analisar");
              setMessage("");
            }}
          >
            🔎 Analisar
          </button>

          <button
            type="button"
            className={activeTab === "historico" ? "tab active" : "tab"}
            onClick={() => {
              setActiveTab("historico");
              setMessage("");
            }}
          >
            📋 Histórico
          </button>
        </nav>

        <main>
          {activeTab === "analisar" ? (
            <form onSubmit={handleSubmit}>
              <section className="panel">
                <div className="section-heading">
                  <span>💊</span>
                  <h2>O que você está usando ou quer combinar?</h2>
                </div>

                <p className="section-description">
                  Informe as substâncias que deseja consultar. Digite uma
                  substância por linha.
                </p>

                <div className="category-grid">
                  {categories.map((category) => (
                    <div className="field" key={category.id}>
                      <label htmlFor={category.id}>
                        {category.title}
                      </label>

                      <textarea
                        id={category.id}
                        value={entries[category.id]}
                        onChange={(event) => {
                          setEntries({
                            ...entries,
                            [category.id]: event.target.value,
                          });
                          setMessage("");
                        }}
                        placeholder={category.placeholder}
                        rows={4}
                      />
                    </div>
                  ))}
                </div>

                <div className="selection-info">
                  <span
                    className={
                      selectedCount >= 2 && selectedCount <= 8
                        ? "counter valid"
                        : "counter"
                    }
                  >
                    {selectedCount} de 8 substâncias
                  </span>
                  <span className="selection-help">
                    Selecione no mínimo 2 e no máximo 8.
                  </span>
                </div>

                {message && (
                  <div className="status-message" role="status">
                    {message}
                  </div>
                )}
              </section>

              <button
                type="submit"
                className="analyze-button"
                disabled={selectedCount < 2 || selectedCount > 8}
              >
                🔎 Analisar interações
              </button>
            </form>
          ) : (
            <section className="panel history-panel">
              <div className="section-heading">
                <span>📋</span>
                <h2>Histórico de consultas</h2>
              </div>

              <div className="empty-history">
                <span>🗂️</span>
                <h3>Nenhuma consulta registrada</h3>
                <p>
                  O histórico será disponibilizado depois da integração
                  com o banco de dados.
                </p>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setActiveTab("analisar")}
                >
                  Iniciar consulta
                </button>
              </div>
            </section>
          )}
        </main>

        <footer className="disclaimer">
          <p>
            ⚠️ O Kumuã é uma ferramenta educacional e de apoio. Não substitui
            a orientação de farmacêutico ou médico.
          </p>
          <p>
            A ausência de uma interação cadastrada não garante que a
            combinação seja segura.
          </p>
          <p>
            Sempre consulte um profissional de saúde antes de alterar
            qualquer tratamento.
          </p>
        </footer>
      </div>
    </div>
  );
}
