// GET /api/dados -> { formato, versao, save, tabelas }: o pacote de dados publicado mais novo.
// Público e igual para todos (qualquer origem pode ler), então fica 5 minutos no cache da Vercel: o banco quase não é consultado.
import { sql, json, preflight, semBanco } from './_db.js';
import { setupDados, pacoteAtual } from './_dados.js';

export const OPTIONS = preflight;
export async function GET(req) {
  if (!sql) return semBanco(req);
  try {
    await setupDados();
    const p = await pacoteAtual();
    if (!p) return json(req, { erro: 'Nenhum pacote publicado' }, 404);
    return new Response(JSON.stringify(p), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=600' } });
  } catch (e) {
    console.error('dados', e);
    return json(req, { erro: 'Não foi possível ler os dados do jogo' }, 500);
  }
}
