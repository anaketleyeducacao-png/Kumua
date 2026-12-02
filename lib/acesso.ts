import { createHash, timingSafeEqual } from "node:crypto";

export function proteger(request: Request): Response | null {
  if (process.env.NODE_ENV === "development") return null;

  const senha = process.env.KUMUA_DEMO_PASSWORD;
  const origem = process.env.KUMUA_DEMO_ORIGIN;

  const headers = {
    "Cache-Control": "private, no-store",
  };

  if (!senha || senha.length < 20 || !origem) {
    return Response.json(
      { erro: "Acesso ainda nao configurado." },
      { status: 503, headers }
    );
  }

  const esperado = "Basic " +
    Buffer.from("kumua:" + senha).toString("base64");

  const recebido = request.headers.get("authorization") || "";

  const hash = (v: string) =>
    createHash("sha256").update(v).digest();

  if (!timingSafeEqual(hash(recebido), hash(esperado))) {
    return Response.json(
      { erro: "Autenticacao necessaria." },
      {
        status: 401,
        headers: {
          ...headers,
          "WWW-Authenticate": 'Basic realm="Kumua"',
        },
      }
    );
  }

  if (
    ["POST", "PUT", "PATCH", "DELETE"].includes(request.method) &&
    request.headers.get("origin") !== origem
  ) {
    return Response.json(
      { erro: "Origem nao autorizada." },
      { status: 403, headers }
    );
  }

  return null;
}
