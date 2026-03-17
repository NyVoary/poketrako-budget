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
    <div className="table-card">
      <table className="data-table">
        <thead>
          <tr>
            <th>Mois</th>
            <th>Statut</th>
            <th className="text-right">Revenu</th>
            <th className="text-right">Solde</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {months.map(m => (
            <tr key={m.id} className="table-row-clickable" onClick={() => navigate(`/months/${m.id}`)}>
              <td className="table-cell-main">
                {MONTH_NAMES[m.month - 1]} {m.year}
              </td>
              <td>
                {m.status === 'active' && <span className="badge badge-active">Actif</span>}
                {m.status === 'closed' && <span className="badge badge-closed">Clôturé</span>}
              </td>
              <td className="text-right font-bold">{formatMoney(m.revenue)} Ar</td>
              <td className={`text-right font-bold ${Number(m.balance) < 0 ? 'text-error' : 'text-success'}`}>
                {formatMoney(m.balance)} Ar
              </td>
              <td className="text-right" onClick={e => e.stopPropagation()}>
                <div className="action-btns">
                  <button className="icon-btn" onClick={() => navigate(`/months/${m.id}`)} title="Voir">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </button>
                  <button className="icon-btn icon-btn-danger" onClick={() => onDelete(m.id)} title="Supprimer">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                      <path d="M10 11v6" />
                      <path d="M14 11v6" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
