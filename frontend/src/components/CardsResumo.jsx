const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export default function CardsResumo({ resumo }) {
  if (!resumo) return null;
  const cards = [
    { titulo: 'Entregas', valor: resumo.total_entregas },
    { titulo: 'Custo total', valor: moeda.format(resumo.custo_total) },
    { titulo: 'No prazo', valor: `${resumo.percentual_no_prazo}%` },
    { titulo: 'Custo por km', valor: moeda.format(resumo.custo_por_km) },
  ];
  return (
    <section className="cards">
      {cards.map((card) => (
        <article className="card" key={card.titulo}>
          <span>{card.titulo}</span>
          <strong>{card.valor}</strong>
        </article>
      ))}
    </section>
  );
}
