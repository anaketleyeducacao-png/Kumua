"use client";

import Link from "next/link";
import { useState } from "react";
import "./landing.css";

export default function LandingPage() {
  const [dark, setDark] = useState(false);

  return (
    <div className={`landing${dark ? " landing-dark" : ""}`}>
      <header className="landing-header">
        <Link href="/" className="landing-brand">
          <span className="landing-logo">🌿</span>
          <strong>Kumuã</strong>
        </Link>

        <button
          className="landing-theme"
          onClick={() => setDark(!dark)}
          aria-label={dark ? "Ativar tema claro" : "Ativar tema escuro"}
        >
          {dark ? "☀️" : "🌙"}
        </button>
      </header>

      <main className="landing-main">
        <div className="landing-symbol" aria-hidden="true">
          🌿
        </div>

        <h1>Inteligência para o cuidado.</h1>

        <p className="landing-description">
          Consulte interações entre medicamentos,
          alimentos e plantas medicinais com informações
          fundamentadas em evidências científicas.
        </p>

        <a href="/sistema" className="landing-cta">
          Acessar Kumuã <span>→</span>
        </a>

        <div className="landing-features">
          <span>📚 Evidências científicas</span>
          <span>✦ Inteligência artificial</span>
        </div>
      </main>

      <footer className="landing-footer">
        <p>
          Ferramenta educacional.
          Não substitui orientação profissional.
        </p>
        <p>© 2026 Kumuã</p>
      </footer>
    </div>
  );
}
