import { useState } from 'react';

function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 2 });
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
}

export default function StatsCards({ data, totalReserved = 0, availableBalance, revenueDetails }) {
  const [showDetail, setShowDetail] = useState(false);

  if (!data) return null;

  const balance = Number(data.month.balance);
  const revenue = Number(data.month.revenue);
  const expenses = Number(data.total_expenses);
  const hasReservations = totalReserved > 0;

  const cards = [
    {
      key: 'revenue',
      label: 'Revenus',
      value: `${formatMoney(revenue)} Ar`,
      valueClass: 'income',
      clickable: !!revenueDetails,
    },
    {
      key: 'expenses',
      label: 'Dépenses',
      value: `${formatMoney(expenses)} Ar`,
      valueClass: 'expense',
    },
    {
      key: 'balance',
      label: 'Solde',
      value: `${formatMoney(balance)} Ar`,
      valueClass: balance < 0 ? 'negative' : '',
    },
    {
      key: 'available',
      label: hasReservations ? 'Solde disponible' : 'Transactions',
      value: hasReservations ? `${formatMoney(availableBalance ?? balance)} Ar` : data.transaction_count,
      valueClass: hasReservations ? (availableBalance < 0 ? 'negative' : 'reserved') : '',
    },
  ];

  return (
    <>
      <div className="dashboard-stats">
        {cards.map(card => (
          <div
            className={`stat-card ${card.clickable ? 'stat-card--clickable' : ''}`}
            key={card.key}
            onClick={card.clickable ? () => setShowDetail(!showDetail) : undefined}
          >
            <span className="stat-label">
              {card.label}
              {card.clickable && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: 4, opacity: 0.5 }}>
                  <polyline points={showDetail ? '18 15 12 9 6 15' : '6 9 12 15 18 9'} />
                </svg>
              )}
            </span>
            <span className={`stat-value ${card.valueClass}`}>{card.value}</span>
          </div>
        ))}
      </div>

      {showDetail && revenueDetails && (
        <section className="revenue-detail-section">
          <div className="revenue-detail-header">
            <h2 className="section-title">Détail des revenus</h2>
            <button className="btn btn-sm" onClick={() => setShowDetail(false)}>Fermer</button>
          </div>

          <div className="revenue-detail-list">
            <div className="revenue-detail-item">
              <span className="revenue-detail-label">Revenu de base</span>
              <span className="revenue-detail-amount income">
                {formatMoney(revenueDetails.base_revenue)} Ar
              </span>
            </div>

            {revenueDetails.carry_forward.length > 0 && (
              <>
                <div className="revenue-detail-divider" />
                <h3 className="revenue-detail-subtitle">Report du mois précédent</h3>
                {revenueDetails.carry_forward.map(item => (
                  <div key={item.id} className="revenue-detail-item">
                    <div className="revenue-detail-info">
                      <span className="revenue-detail-label">{item.description}</span>
                      {item.date && <span className="revenue-detail-date">{formatDate(item.date)}</span>}
                    </div>
                    <span className="revenue-detail-amount income">
                      +{formatMoney(item.amount)} Ar
                    </span>
                  </div>
                ))}
              </>
            )}

            {revenueDetails.exceptional_incomes.length > 0 && (
              <>
                <div className="revenue-detail-divider" />
                <h3 className="revenue-detail-subtitle">Revenus exceptionnels</h3>
                {revenueDetails.exceptional_incomes.map(item => (
                  <div key={item.id} className="revenue-detail-item">
                    <div className="revenue-detail-info">
                      <span className="revenue-detail-label">{item.description || 'Revenu'}</span>
                      <div className="revenue-detail-meta">
                        {item.category && <span className="badge badge-category">{item.category.name}</span>}
                        {item.date && <span className="revenue-detail-date">{formatDate(item.date)}</span>}
                      </div>
                    </div>
                    <span className="revenue-detail-amount income">
                      +{formatMoney(item.amount)} Ar
                    </span>
                  </div>
                ))}
              </>
            )}

            <div className="revenue-detail-divider" />
            <div className="revenue-detail-item revenue-detail-total">
              <span className="revenue-detail-label">Total des revenus</span>
              <span className="revenue-detail-amount income">
                {formatMoney(
                  Number(revenueDetails.base_revenue)
                  + revenueDetails.carry_forward.reduce((sum, i) => sum + Number(i.amount), 0)
                  + revenueDetails.exceptional_incomes.reduce((sum, i) => sum + Number(i.amount), 0)
                )} Ar
              </span>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
