function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 2 });
}

export default function StatsCards({ data }) {
  if (!data) return null;

  const balance = Number(data.month.balance);

  return (
    <div className="dashboard-stats">
      <div className="stat-card">
        <span className="stat-label">Revenus</span>
        <span className="stat-value income">{formatMoney(data.month.revenue)} Ar</span>
      </div>
      <div className="stat-card">
        <span className="stat-label">Dépenses</span>
        <span className="stat-value expense">{formatMoney(data.total_expenses)} Ar</span>
      </div>
      <div className="stat-card">
        <span className="stat-label">Solde</span>
        <span className={`stat-value ${balance < 0 ? 'negative' : ''}`}>
          {formatMoney(balance)} Ar
        </span>
      </div>
      <div className="stat-card">
        <span className="stat-label">Transactions</span>
        <span className="stat-value">{data.transaction_count}</span>
      </div>
    </div>
  );
}
