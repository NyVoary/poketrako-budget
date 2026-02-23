import { useNavigate } from 'react-router-dom';

const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 2 });
}

export default function MonthList({ months, onDelete }) {
  const navigate = useNavigate();

  if (months.length === 0) {
    return <p className="empty-message">Aucun mois enregistré.</p>;
  }

  return (
    <ul className="month-list">
      {months.map(m => (
        <li key={m.id} className={`month-card ${m.status === 'active' ? 'month-active' : ''}`}>
          <div className="month-card-header" onClick={() => navigate(`/months/${m.id}`)}>
            <span className="month-name">
              {MONTH_NAMES[m.month - 1]} {m.year}
            </span>
            {m.status === 'active' && <span className="badge badge-active">Actif</span>}
            {m.status === 'closed' && <span className="badge badge-closed">Clôturé</span>}
          </div>

          <div className="month-card-body" onClick={() => navigate(`/months/${m.id}`)}>
            <div className="month-stat">
              <span className="month-stat-label">Revenu</span>
              <span className="month-stat-value">{formatMoney(m.revenue)} Ar</span>
            </div>
            <div className="month-stat">
              <span className="month-stat-label">Solde</span>
              <span className={`month-stat-value ${Number(m.balance) < 0 ? 'negative' : ''}`}>
                {formatMoney(m.balance)} Ar
              </span>
            </div>
          </div>

          <div className="month-card-actions">
            <button className="btn btn-sm btn-danger" onClick={() => onDelete(m.id)}>
              Supprimer
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
