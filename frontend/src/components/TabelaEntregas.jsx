const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export default function TabelaEntregas({ entregas }) {
  return (
    <section className="tabela">
      <h2>Entregas ({entregas.length})</h2>
      <div className="tabela-rolagem">
        <table>
          <thead>
            <tr>
              <th>Código</th><th>Data</th><th>Destino</th><th>Veículo</th>
              <th>Distância</th><th>Custo</th><th>Prazo</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {entregas.map((e) => (
              <tr key={e.id_entrega}>
                <td>{e.id_entrega}</td>
                <td>{new Date(`${e.data}T12:00:00`).toLocaleDateString('pt-BR')}</td>
                <td>{e.cidade_destino}</td>
                <td>{e.veiculo}</td>
                <td>{e.distancia_km} km</td>
                <td>{moeda.format(e.custo_total)}</td>
                <td>{e.dias_reais}/{e.prazo_dias} dias</td>
                <td>
                  <span className={e.status === 'No prazo' ? 'selo ok' : 'selo atraso'}>{e.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {entregas.length === 0 && <p>Nenhuma entrega encontrada com esses filtros.</p>}
    </section>
  );
}
