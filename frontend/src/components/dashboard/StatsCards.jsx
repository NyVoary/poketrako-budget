function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 2 });
}

export default function StatsCards({ data, totalReserved = 0, availableBalance }) {
  if (!data) return null;

  const balance = Number(data.month.balance);
  const revenue = Number(data.month.revenue);
  const expenses = Number(data.total_expenses);
  const hasReservations = totalReserved > 0;

  const cards = [
    {
      label: 'Revenus',
      value: `${formatMoney(revenue)} Ar`,
      valueClass: 'income',
    },
    {
      label: 'Dépenses',
      value: `${formatMoney(expenses)} Ar`,
      valueClass: 'expense',
    },
    {
      label: 'Solde',
      value: `${formatMoney(balance)} Ar`,
      valueClass: balance < 0 ? 'negative' : '',
    },
    {
      label: hasReservations ? 'Solde disponible' : 'Transactions',
      value: hasReservations ? `${formatMoney(availableBalance ?? balance)} Ar` : data.transaction_count,
      valueClass: hasReservations ? (availableBalance < 0 ? 'negative' : 'reserved') : '',
    },
  ];

  return (
    <div className="dashboard-stats">
      {cards.map(card => (
        <div className="stat-card" key={card.label}>
          <span className="stat-label">{card.label}</span>
          <span className={`stat-value ${card.valueClass}`}>{card.value}</span>
        </div>
      ))}
    </div>
  );
}
