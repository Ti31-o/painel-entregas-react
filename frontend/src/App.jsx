import { useEffect, useMemo, useState } from 'react';
import CardsResumo from './components/CardsResumo.jsx';
import Filtros from './components/Filtros.jsx';
import GraficoRotas from './components/GraficoRotas.jsx';
import TabelaEntregas from './components/TabelaEntregas.jsx';
import amostra from './data/amostra.json';

function calcularResumo(lista) {
  const custoTotal = lista.reduce((s, e) => s + e.custo_total, 0);
  const distancia = lista.reduce((s, e) => s + e.distancia_km, 0);
  const noPrazo = lista.filter((e) => e.status === 'No prazo').length;
  return {
    total_entregas: lista.length,
    custo_total: custoTotal,
    percentual_no_prazo: lista.length ? Number(((noPrazo / lista.length) * 100).toFixed(1)) : 0,
    custo_por_km: distancia ? custoTotal / distancia : 0,
  };
}

export default function App() {
  const [entregas, setEntregas] = useState([]);
  const [rotas, setRotas] = useState([]);
  const [apiOnline, setApiOnline] = useState(null);
  const [rota, setRota] = useState('');
  const [status, setStatus] = useState('');
  const [busca, setBusca] = useState('');

  // Busca os dados na API Node; se ela estiver offline, usa a amostra embutida.
  useEffect(() => {
    async function carregar() {
      try {
        const [respEntregas, respRotas] = await Promise.all([
          fetch('/api/entregas'),
          fetch('/api/rotas'),
        ]);
        if (!respEntregas.ok || !respRotas.ok) throw new Error('API indisponível');
        const dadosEntregas = await respEntregas.json();
        const dadosRotas = await respRotas.json();
        setEntregas(dadosEntregas.entregas);
        setRotas(dadosRotas.rotas);
        setApiOnline(true);
      } catch {
        setEntregas(amostra.entregas);
        setRotas(amostra.rotas.map((r) => ({
          ...r,
          ...calcularResumo(amostra.entregas.filter((e) => e.rota_id === r.rota_id)),
          entregas_atrasadas: amostra.entregas.filter(
            (e) => e.rota_id === r.rota_id && e.status === 'Atrasada',
          ).length,
        })));
        setApiOnline(false);
      }
    }
    carregar();
  }, []);

  const filtradas = useMemo(() => entregas.filter((e) => {
    if (rota && e.rota_id !== rota) return false;
    if (status && e.status !== status) return false;
    if (busca) {
      const texto = `${e.id_entrega} ${e.cidade_destino} ${e.veiculo}`.toLowerCase();
      if (!texto.includes(busca.toLowerCase())) return false;
    }
    return true;
  }), [entregas, rota, status, busca]);

  const resumo = useMemo(() => calcularResumo(filtradas), [filtradas]);

  return (
    <main className="app">
      <header>
        <h1>🚚 Painel de Entregas</h1>
        <p>React + Node.js · projeto de estudo com dados fictícios (120 entregas, 5 rotas a partir do Rio de Janeiro)</p>
        {apiOnline === false && (
          <p className="aviso">
            ⚠️ API offline — mostrando amostra embutida de {amostra.entregas.length} entregas.
            Inicie o backend com <code>npm run api</code> para ver os dados completos.
          </p>
        )}
      </header>

      <CardsResumo resumo={resumo} />
      <Filtros
        rotas={rotas}
        rota={rota} setRota={setRota}
        status={status} setStatus={setStatus}
        busca={busca} setBusca={setBusca}
      />
      <GraficoRotas rotas={rotas} />
      <TabelaEntregas entregas={filtradas} />
    </main>
  );
}
