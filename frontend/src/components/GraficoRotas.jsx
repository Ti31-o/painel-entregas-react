const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

// Gráfico de barras simples com divs: custo total por rota, com os atrasos indicados.
export default function GraficoRotas({ rotas }) {
  if (!rotas.length) return null;
  const maiorCusto = Math.max(...rotas.map((r) => r.custo_total));
  return (
    <section className="grafico">
      <h2>Custo e atrasos por rota</h2>
      {rotas.map((r) => (
        <div className="barra-linha" key={r.rota_id}>
          <span className="barra-rotulo">{r.destino}</span>
          <div className="barra-trilho">
            <div className="barra" style={{ width: `${(r.custo_total / maiorCusto) * 100}%` }} />
          </div>
          <span className="barra-valor">
            {moeda.format(r.custo_total)} · {r.entregas_atrasadas}/{r.total_entregas} atrasadas
          </span>
        </div>
      ))}
    </section>
  );
}
