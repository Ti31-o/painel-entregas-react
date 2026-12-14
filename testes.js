// Testes da API: sobe o servidor numa porta de teste e confere os endpoints.
import servidor from './backend/server.js';

const PORTA = 3099;
const BASE = `http://localhost:${PORTA}`;
let passaram = 0;
let falharam = 0;

function conferir(nome, condicao, detalhe = '') {
  if (condicao) { passaram++; console.log(`✔ ${nome}`); }
  else { falharam++; console.log(`✘ ${nome} ${detalhe}`); }
}

async function main() {
  await new Promise((resolve) => servidor.listen(PORTA, resolve));
  try {
    const entregas = await (await fetch(`${BASE}/api/entregas`)).json();
    conferir('GET /api/entregas retorna 120 entregas', entregas.total === 120, `total=${entregas.total}`);
    conferir('entrega tem os campos esperados', Boolean(entregas.entregas[0].id_entrega && entregas.entregas[0].custo_total));

    const rotaR1 = await (await fetch(`${BASE}/api/entregas?rota=R1`)).json();
    conferir('filtro rota=R1 só traz R1', rotaR1.total > 0 && rotaR1.entregas.every((e) => e.rota_id === 'R1'));

    const atrasadas = await (await fetch(`${BASE}/api/entregas?status=${encodeURIComponent('Atrasada')}`)).json();
    conferir('filtro status=Atrasada retorna 25', atrasadas.total === 25, `total=${atrasadas.total}`);

    const busca = await (await fetch(`${BASE}/api/entregas?busca=${encodeURIComponent('vitória')}`)).json();
    conferir('busca por cidade funciona', busca.total > 0 && busca.entregas.every((e) => e.cidade_destino === 'Vitória'));

    const resumo = await (await fetch(`${BASE}/api/resumo`)).json();
    conferir('resumo: 120 entregas', resumo.total_entregas === 120);
    conferir('resumo: custo total R$ 92.746,64', resumo.custo_total === 92746.64, `custo=${resumo.custo_total}`);
    conferir('resumo: 79,2% no prazo', resumo.percentual_no_prazo === 79.2, `pct=${resumo.percentual_no_prazo}`);
    conferir('resumo: custo/km R$ 1,98', resumo.custo_por_km === 1.98, `custo_km=${resumo.custo_por_km}`);

    const rotas = await (await fetch(`${BASE}/api/rotas`)).json();
    conferir('GET /api/rotas retorna 5 rotas', rotas.total === 5);
    const vitoria = rotas.rotas.find((r) => r.destino === 'Vitória');
    conferir('Vitória: 11 de 20 atrasadas', vitoria && vitoria.entregas_atrasadas === 11 && vitoria.total_entregas === 20,
      vitoria ? `atrasadas=${vitoria.entregas_atrasadas}/${vitoria.total_entregas}` : 'rota não encontrada');

    const naoExiste = await fetch(`${BASE}/api/inexistente`);
    conferir('rota desconhecida retorna 404', naoExiste.status === 404);
  } finally {
    servidor.close();
  }
  console.log(`\n${passaram} passaram, ${falharam} falharam`);
  process.exit(falharam ? 1 : 0);
}

main().catch((erro) => { console.error(erro); servidor.close(); process.exit(1); });
