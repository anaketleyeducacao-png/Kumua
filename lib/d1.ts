// Acesso ao D1 exclusivamente no servidor.
export type Statement = { sql: string; params?: string[] };
type Row = Record<string, unknown>;
type QueryResult = { success: boolean; results?: Row[] };

export async function d1(statements: Statement[]): Promise<QueryResult[]> {
  if (typeof window !== "undefined") throw new Error("Acesso apenas no servidor.");
  const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_DATABASE_ID: database, CLOUDFLARE_API_TOKEN: token } = process.env;
  if (!account || !database || !token) throw new Error("Variáveis do D1 ausentes.");
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(account)}/d1/database/${encodeURIComponent(database)}/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(statements.length === 1 ? statements[0] : { batch: statements }),
    cache: "no-store",
    signal: AbortSignal.timeout(20000),
  });
  const data = await response.json() as { success?: boolean; result?: QueryResult[] };
  if (!response.ok || !data.success || !Array.isArray(data.result) || data.result.length !== statements.length || data.result.some(r => !r.success)) {
    throw new Error(`Falha na consulta D1 (HTTP ${response.status}).`);
  }
  return data.result;
}
