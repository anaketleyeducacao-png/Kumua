import { proteger } from "../../../lib/acesso";
import { NextResponse } from "next/server";
import { gerarRelatorio } from "../../../lib/relatorio";

const headers = { "Cache-Control": "private, no-store" };

const erro = (mensagem: string, status: number) =>
  NextResponse.json(
    { sucesso: false, erro: mensagem },
    { status, headers }
  );

const idValido = (id: unknown): id is string =>
  typeof id === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

export async function GET(request: Request) {
  const bloqueio = proteger(request); if (bloqueio) return bloqueio;

  const id = new URL(request.url).searchParams.get("id");

  if (!idValido(id))
    return erro("Identificador inválido.", 400);

  try {
    const pdf = await gerarRelatorio(id);

    if (!pdf)
      return erro("Consulta não encontrada.", 404);

    return new Response(new Uint8Array(pdf), {
      headers: {
        ...headers,
        "Content-Type": "application/pdf",
        "Content-Disposition":
          `attachment; filename="kumua-${id}.pdf"`,
      },
    });
  } catch {
    return erro("Não foi possível gerar o PDF.", 502);
  }
}

export async function POST(request: Request) {
  const bloqueio = proteger(request); if (bloqueio) return bloqueio;

  const origin = request.headers.get("origin");

  if (process.env.NODE_ENV === "development" && origin && origin !== new URL(request.url).origin)
    return erro("Origem não autorizada.", 403);

  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return erro("Envie JSON.", 415);

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return erro("JSON inválido.", 400);
  }

  if (!body || typeof body !== "object")
    return erro("Dados inválidos.", 400);

  const { id, email } = body as Record<string, unknown>;

  if (!idValido(id) || typeof email !== "string" || email.length > 254)
    return erro("Dados inválidos.", 400);

  const key = process.env.BREVO_API_KEY;
  const from = process.env.BREVO_FROM_EMAIL;
  const name = process.env.BREVO_FROM_NAME || "Kumua";
  const to = process.env.BREVO_TEST_EMAIL;

  if (!key || !from || !to)
    return erro("Brevo ainda não configurado.", 503);

  if (email.trim().toLowerCase() !== to.trim().toLowerCase())
    return erro("Use o e-mail de teste configurado.", 403);

  try {
    const pdf = await gerarRelatorio(id);

    if (!pdf)
      return erro("Consulta não encontrada.", 404);

    const response = await fetch(
      "https://api.brevo.com/v3/smtp/email",
      {
        method: "POST",
        headers: {
          "api-key": key,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(20000),
        body: JSON.stringify({
          sender: {
            name,
            email: from,
          },
          to: [{ email: to.trim() }],
          subject: "Kumuã - Relatório educacional",
          textContent:
            "Segue em anexo o relatório educacional do projeto Kumuã. Não constitui orientação clínica.",
          attachment: [
            {
              name: `kumua-${id}.pdf`,
              content: pdf.toString("base64"),
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      console.error("Brevo HTTP:", response.status);

      return erro(
        `Brevo recusou o envio (HTTP ${response.status}).`,
        502
      );
    }

    const result = await response.json();

    if (!result.messageId)
      return erro("O serviço não confirmou o envio.", 502);

    return NextResponse.json(
      { sucesso: true },
      { headers }
    );
  } catch {
    return erro("Não foi possível enviar o relatório.", 502);
  }
}

