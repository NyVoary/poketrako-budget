function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 2 });
}

export default function StatsCards({ data }) {
  if (!data) return null;

  const balance = Number(data.month.balance);
  const revenue = Number(data.month.revenue);
  const expenses = Number(data.total_expenses);

  const cards = [
    {
      label: 'Revenus',
      value: `${formatMoney(revenue)} Ar`,
      sub: 'Ce mois',
      valueClass: 'income',
      iconClass: 'income',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="19" x2="12" y2="5" />
          <polyline points="5 12 12 5 19 12" />
        </svg>
      ),
    },
    {
      label: 'Dépenses',
      value: `${formatMoney(expenses)} Ar`,
      sub: `${data.transaction_count} transactions`,
      valueClass: 'expense',
      iconClass: 'expense',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="5" x2="12" y2="19" />
          <polyline points="19 12 12 19 5 12" />
        </svg>
      ),
    },
    {
      label: 'Solde',
      value: `${formatMoney(balance)} Ar`,
      sub: balance >= 0 ? 'Positif' : 'Négatif',
      valueClass: balance < 0 ? 'negative' : '',
      iconClass: 'balance',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="1" x2="12" y2="23" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      ),
    },
    {
      label: 'Transactions',
      value: data.transaction_count,
      sub: 'Total',
      valueClass: '',
      iconClass: 'count',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      ),
    },
  ];

  return (
    <div className="dashboard-stats">
      {cards.map(card => (
        <div className="stat-card" key={card.label}>
          <div className={`stat-card-icon ${card.iconClass}`}>
            {card.icon}
          </div>
          <div className="stat-card-content">
            <span className="stat-label">{card.label}</span>
            <span className={`stat-value ${card.valueClass}`}>{card.value}</span>
            <span className="stat-sub">{card.sub}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
