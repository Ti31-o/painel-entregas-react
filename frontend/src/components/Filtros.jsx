export default function Filtros({ rotas, rota, setRota, status, setStatus, busca, setBusca }) {
  return (
    <section className="filtros">
      <label>
        Rota
        <select value={rota} onChange={(e) => setRota(e.target.value)}>
          <option value="">Todas</option>
          {rotas.map((r) => (
            <option key={r.rota_id} value={r.rota_id}>
              {r.origem} → {r.destino}
            </option>
          ))}
        </select>
      </label>
      <label>
        Status
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Todos</option>
          <option value="No prazo">No prazo</option>
          <option value="Atrasada">Atrasada</option>
        </select>
      </label>
      <label className="busca">
        Buscar (cidade, veículo ou código)
        <input
          type="search"
          placeholder="Ex.: Vitória, truck, E001…"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
      </label>
    </section>
  );
}
