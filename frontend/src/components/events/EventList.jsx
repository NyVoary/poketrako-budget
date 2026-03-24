import { Link } from 'react-router-dom';
import '../../assets/css/EventDetailPage.css';

const STATUS_BADGES = {
  upcoming:    <span className="badge-upcoming">À venir</span>,
  in_progress: <span className="badge-in-progress">En cours</span>,
  completed:   <span className="badge-completed">Terminé</span>,
};

function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 2 });
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function EventList({ events, onEdit, onDelete, onAddExpense, hasActiveMonth }) {
  if (events.length === 0) {
    return <p className="empty-message">Aucun événement.</p>;
  }

  return (
    <div className="table-card">
      <table className="data-table">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Dates</th>
            <th>Statut</th>
            <th>Catégorie</th>
            <th className="text-right">Budget</th>
            <th className="text-right">Dépensé</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {events.map(evt => {
            const budget = Number(evt.estimated_budget) || 0;
            const spent = Number(evt.actual_spent) || 0;

            return (
              <tr key={evt.id}>
                <td className="table-cell-main">
                  <Link to={`/events/${evt.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                    <span style={{ fontWeight: 600 }}>{evt.name}</span>
                    {evt.description && (
                      <span className="table-cell-sub">{evt.description}</span>
                    )}
                  </Link>
                </td>
                <td className="text-sm text-muted">
                  {formatDate(evt.start_date)}
                  {evt.end_date && <><br />{formatDate(evt.end_date)}</>}
                </td>
                <td>{STATUS_BADGES[evt.status]}</td>
                <td>
                  {evt.category && <span className="badge badge-category">{evt.category.name}</span>}
                  {evt.goal && <span className="badge badge-primary">{evt.goal.name}</span>}
                </td>
                <td className="text-right font-bold">
                  {budget > 0 ? `${formatMoney(budget)} Ar` : '—'}
                </td>
                <td className={`text-right font-bold ${spent > budget && budget > 0 ? 'text-error' : ''}`}>
                  {spent > 0 ? `${formatMoney(spent)} Ar` : '—'}
                </td>
                <td className="text-right">
                  <div className="action-btns">
                    <button
                      className="icon-btn icon-btn-primary"
                      onClick={() => onAddExpense?.(evt)}
                      disabled={!hasActiveMonth}
                      title={!hasActiveMonth ? 'Aucun mois actif' : 'Ajouter une dépense'}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                    </button>
                    <button className="icon-btn" onClick={() => onEdit(evt)} title="Modifier">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>
                    <button className="icon-btn icon-btn-danger" onClick={() => onDelete(evt.id)} title="Supprimer">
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
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
