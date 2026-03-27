import { useState } from 'react';
import '../../assets/css/PreviousDebtsSection.css';

function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 2 });
}

export default function PreviousDebtsSection({ debts, onSettle, onIgnore, isActive }) {
  const [reported, setReported] = useState([]);

  if (!debts || debts.length === 0) {
    return null;
  }

  // Filtrer les dettes reportées (masquées côté client pour ce mois)
  const visibleDebts = debts.filter(d => {
    const key = `${d.debt_type || 'unexpected'}-${d.id}`;
    return !reported.includes(key);
  });

  if (visibleDebts.length === 0) {
    return null;
  }

  function handleReport(debt) {
    const key = `${debt.debt_type || 'unexpected'}-${debt.id}`;
    setReported(prev => [...prev, key]);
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
          Avertissements ({visibleDebts.length})
        </h2>
        <span className="badge badge-warning">Non réglé</span>
      </div>

      <p className="previous-debts-info">
        Ces dépenses des mois précédents n'ont pas encore été réglées. Vous pouvez les régler maintenant, les ignorer, ou les reporter au mois suivant.
      </p>

      <div className="previous-debts-list">
        {visibleDebts.map(debt => (
          <div key={`${debt.debt_type || 'unexpected'}-${debt.id}`} className="debt-card">
            <div className="debt-header">
              <div className="debt-title">
                <h3>{debt.description}</h3>
                <span className="debt-month">
                  {debt.month_label}
                  {debt.debt_type === 'fixed_charge' && (
                    <span className="badge badge-category" style={{ marginLeft: 8 }}>Charge fixe</span>
                  )}
                </span>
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
              <div className="debt-actions">
                <button
                  className="btn btn-sm btn-primary"
                  onClick={() => onSettle(debt)}
                  title="Régler cette dette maintenant"
                >
                  Régler
                </button>
                <button
                  className="btn btn-sm btn-outline-warning"
                  onClick={() => onIgnore(debt)}
                  title="Ignorer cette dette (ne pas payer)"
                >
                  Ignorer
                </button>
                <button
                  className="btn btn-sm btn-outline"
                  onClick={() => handleReport(debt)}
                  title="Reporter au mois suivant"
                >
                  Reporter
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
