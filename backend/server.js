// API do Painel de Entregas — Node.js puro (node:http), sem dependências.
// Projeto de estudo: dados fictícios em dados.json.
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const { entregas, rotas } = JSON.parse(readFileSync(new URL('./dados.json', import.meta.url), 'utf8'));

const PORT = process.env.PORT || 3001;

function enviarJson(res, status, objeto) {
  const corpo = JSON.stringify(objeto);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(corpo);
}

function filtrarEntregas(params) {
  const rota = params.get('rota');
  const status = params.get('status');
  const busca = (params.get('busca') || '').toLowerCase();
  return entregas.filter((e) => {
    if (rota && e.rota_id !== rota) return false;
    if (status && e.status !== status) return false;
    if (busca) {
      const texto = `${e.id_entrega} ${e.cidade_destino} ${e.veiculo}`.toLowerCase();
      if (!texto.includes(busca)) return false;
    }
    return true;
  });
}

function resumo(lista) {
  const totalEntregas = lista.length;
  const custoTotal = lista.reduce((s, e) => s + e.custo_total, 0);
  const distanciaTotal = lista.reduce((s, e) => s + e.distancia_km, 0);
  const noPrazo = lista.filter((e) => e.status === 'No prazo').length;
  return {
    total_entregas: totalEntregas,
    custo_total: Number(custoTotal.toFixed(2)),
    distancia_total_km: distanciaTotal,
    entregas_no_prazo: noPrazo,
    entregas_atrasadas: totalEntregas - noPrazo,
    percentual_no_prazo: totalEntregas ? Number(((noPrazo / totalEntregas) * 100).toFixed(1)) : 0,
    custo_por_km: distanciaTotal ? Number((custoTotal / distanciaTotal).toFixed(2)) : 0,
    custo_medio_entrega: totalEntregas ? Number((custoTotal / totalEntregas).toFixed(2)) : 0,
  };
}

function agregadosPorRota() {
  return rotas.map((rota) => {
    const daRota = entregas.filter((e) => e.rota_id === rota.rota_id);
    const r = resumo(daRota);
    return {
      rota_id: rota.rota_id,
      origem: rota.origem,
      destino: rota.destino,
      distancia_km: rota.distancia_km,
      ...r,
    };
  });
}

const servidor = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  if (req.method === 'OPTIONS') return enviarJson(res, 204, {});
  if (req.method !== 'GET') return enviarJson(res, 405, { erro: 'Método não permitido' });

  if (url.pathname === '/api/entregas') {
    const lista = filtrarEntregas(url.searchParams);
    return enviarJson(res, 200, { total: lista.length, entregas: lista });
  }
  if (url.pathname === '/api/resumo') {
    return enviarJson(res, 200, resumo(filtrarEntregas(url.searchParams)));
  }
  if (url.pathname === '/api/rotas') {
    return enviarJson(res, 200, { total: rotas.length, rotas: agregadosPorRota() });
  }
  if (url.pathname === '/') {
    return enviarJson(res, 200, {
      nome: 'API Painel de Entregas (projeto de estudo, dados fictícios)',
      endpoints: ['/api/entregas?rota=R1&status=No prazo&busca=são', '/api/resumo', '/api/rotas'],
    });
  }
  return enviarJson(res, 404, { erro: 'Rota não encontrada' });
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  servidor.listen(PORT, () => console.log(`API rodando em http://localhost:${PORT}`));
}

export default servidor;
