"use client";

import { useState } from "react";

export default function Flashcards({
  resultado
}: {
  resultado: string;
}) {
  const [abertos, setAbertos] = useState<number[]>([]);

  const blocos = resultado.trim().split(/\r?\n\s*\r?\n/);
  const resumo = blocos.shift() || "";
  const evidencias = [];
  const avisos = [];

  for (const bloco of blocos) {
    const linhas = bloco.trim().split(/\r?\n/);
    const indice = linhas.findIndex(
      linha => linha.startsWith("Fonte: ")
    );

    if (indice > 1 && linhas[0].includes(" + ") &&
        indice === linhas.length - 1) {
      evidencias.push({
        titulo: linhas[0],
        descricao: linhas.slice(1, indice).join("\n"),
        fonte: linhas[indice].replace(/^Fonte:\s*/, "")
      });
    } else {
      avisos.push(bloco);
    }
  }

  function alternar(index: number) {
    setAbertos(prev =>
      prev.includes(index)
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  }

  function linkSeguro(fonte: string) {
    try {
      const url = new URL(fonte);
      return url.protocol === "https:" ? url.href : null;
    } catch {
      return null;
    }
  }

  return (
    <div className="flashcards-section">
      <div className="flashcard-resumo">{resumo}</div>

      {evidencias.length > 0 && (
        <h3 className="flashcards-title">
          Interações documentadas
        </h3>
      )}

      <div className="flashcards-grid">
        {evidencias.map((item, index) => {
          const aberto = abertos.includes(index);
          const link = linkSeguro(item.fonte);

          return (
            <article className="flashcard" key={index}>
              <div className="flashcard-label">
                Evidência {index + 1}
              </div>

              <button
                type="button"
                className="flashcard-button"
                aria-expanded={aberto}
                onClick={() => alternar(index)}
              >
                <strong>{item.titulo}</strong>
                <span>
                  {aberto
                    ? "Ocultar evidência"
                    : "Clique para revelar"}
                </span>
              </button>

              {aberto && (
                <div className="flashcard-content">
                  <strong>Possível efeito documentado</strong>
                  <p>{item.descricao}</p>

                  {link ? (
                    <a href={link}
                       target="_blank"
                       rel="noopener noreferrer">
                      Consultar fonte original
                    </a>
                  ) : (
                    <p>Fonte: {item.fonte}</p>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {avisos.map((aviso, index) => (
        <p className="flashcard-resumo" key={index}>
          {aviso}
        </p>
      ))}
    </div>
  );
}
