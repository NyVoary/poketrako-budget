import '../../assets/css/PreviousDebtsSection.css';

function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 2 });
}

export default function PreviousDebtsSection({ debts, onSettle, isActive }) {
  if (!debts || debts.length === 0) {
    return null;
  }

  return (
    <section className="previous-debts-section">
      <div className="section-header">
        <h2 className="section-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          Dettes à régler ({debts.length})
        </h2>
        <span className="badge badge-warning">Impayé</span>
      </div>

      <p className="previous-debts-info">
        Vous avez des dépenses imprevues du mois précédent qui n'ont pas été réglées. Sélectionnez une dette ci-dessous pour la régler maintenant.
      </p>

      <div className="previous-debts-list">
        {debts.map(debt => (
          <div key={`${debt.month_id}-${debt.id}`} className="debt-card">
            <div className="debt-header">
              <div className="debt-title">
                <h3>{debt.description}</h3>
                <span className="debt-month">{debt.month_label}</span>
              </div>
              <span className="debt-amount text-error">
                {formatMoney(debt.remaining_amount)} Ar
              </span>
            </div>
            {debt.category && (
              <div className="debt-category">
                <span className="badge badge-category">{debt.category.name}</span>
              </div>
            )}
            {isActive && (
              <button
                className="btn btn-sm btn-primary"
                onClick={() => onSettle(debt)}
                title="Régler cette dette"
              >
                Régler maintenant
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
