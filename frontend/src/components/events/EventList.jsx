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
    <ul className="event-list">
      {events.map(evt => {
        const budget = Number(evt.estimated_budget) || 0;
        const spent = Number(evt.actual_spent) || 0;
        const saved = evt.goal ? Number(evt.goal.current_amount) || 0 : 0;
        const spentPct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;

        return (
          <li key={evt.id} className="event-item">
            <div className="event-main-row">
              <div className="event-info">
                <span className="event-name">{evt.name}</span>
                <span className="event-dates">
                  {formatDate(evt.start_date)}
                  {evt.end_date && ` → ${formatDate(evt.end_date)}`}
                </span>
              </div>
              <div className="event-right">
                <div className="event-actions">
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => onAddExpense?.(evt)}
                    disabled={!hasActiveMonth}
                    title={!hasActiveMonth ? 'Aucun mois actif' : 'Ajouter une dépense'}
                  >
                    + Dépense
                  </button>
                  <button className="btn btn-sm" onClick={() => onEdit(evt)}>Modifier</button>
                  <button className="btn btn-sm btn-danger" onClick={() => onDelete(evt.id)}>Supprimer</button>
                </div>
              </div>
            </div>

            {budget > 0 && (
              <div className="event-budget-section">
                <div className="event-budget-header">
                  <span>Budget estimé : <strong>{formatMoney(budget)} Ar</strong></span>
                  <span>Dépensé : <strong className={spent > budget ? 'over-budget' : ''}>{formatMoney(spent)} Ar</strong></span>
                </div>
                <div className="event-progress-bar">
                  <div
                    className={`event-progress-fill ${spent > budget ? 'over-budget' : ''}`}
                    style={{ width: `${Math.min(100, spentPct)}%` }}
                  />
                </div>
                {evt.goal && (
                  <div className="event-goal-info">
                    Épargné via « {evt.goal.name} » : <strong>{formatMoney(saved)} Ar</strong> / {formatMoney(evt.goal.target_amount)} Ar
                  </div>
                )}
              </div>
            )}

            {(evt.goal || evt.category || evt.description) && !budget && (
              <div className="event-badges">
                {evt.goal && <span className="badge badge-active">Objectif : {evt.goal.name}</span>}
                {evt.category && <span className="transaction-category">{evt.category.name}</span>}
                {evt.description && <span className="event-description">{evt.description}</span>}
              </div>
            )}

            {budget > 0 && (evt.category || evt.description) && (
              <div className="event-badges">
                {evt.category && <span className="transaction-category">{evt.category.name}</span>}
                {evt.description && <span className="event-description">{evt.description}</span>}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
