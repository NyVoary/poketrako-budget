function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 2 });
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function EventList({ events, onEdit, onDelete }) {
  if (events.length === 0) {
    return <p className="empty-message">Aucun événement.</p>;
  }

  return (
    <ul className="event-list">
      {events.map(evt => (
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
              {evt.budget && (
                <span className="event-budget">{formatMoney(evt.budget)} Ar</span>
              )}
              <div className="event-actions">
                <button className="btn btn-sm" onClick={() => onEdit(evt)}>Modifier</button>
                <button className="btn btn-sm btn-danger" onClick={() => onDelete(evt.id)}>Supprimer</button>
              </div>
            </div>
          </div>

          {(evt.goal || evt.category || evt.description) && (
            <div className="event-badges">
              {evt.goal && <span className="badge badge-active">{evt.goal.name}</span>}
              {evt.category && <span className="transaction-category">{evt.category.name}</span>}
              {evt.description && <span className="event-description">{evt.description}</span>}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
