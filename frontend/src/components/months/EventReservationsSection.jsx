import { Link } from 'react-router-dom';

function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 0 });
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

export default function EventReservationsSection({ forecasts, monthTransactions, onSetAside, isActive }) {
  if (!forecasts || forecasts.length === 0) return null;

  // Check which events already have a transaction this month
  const fundedEventIds = (monthTransactions || [])
    .filter(t => t.type === 'expense' && t.event_id)
    .map(t => t.event_id);

  return (
    <section className="event-reservations-section">
      <h2 className="section-title">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
        Réservations événements
      </h2>

      <div className="event-reservations-list">
        {forecasts.map(forecast => {
          const isFunded = fundedEventIds.includes(forecast.id);
          const pct = forecast.estimated_budget > 0
            ? Math.min(100, Math.round((forecast.actual_spent / forecast.estimated_budget) * 100))
            : 0;

          return (
            <div key={forecast.id} className={`event-reservation-item ${isFunded ? 'event-reservation-item--funded' : ''}`}>
              <div className="event-reservation-info">
                <div className="event-reservation-header">
                  <Link to={`/events/${forecast.id}`} className="event-reservation-name">
                    {forecast.name}
                  </Link>
                  <span className="event-reservation-date">
                    {formatDate(forecast.start_date)}
                    {forecast.end_date && ` — ${formatDate(forecast.end_date)}`}
                  </span>
                </div>
                <div className="event-reservation-progress">
                  <div className="progress-bar-track">
                    <div
                      className={`progress-bar-fill ${pct >= 100 ? 'over-budget' : ''}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="event-reservation-pct">
                    {formatMoney(forecast.actual_spent)} / {formatMoney(forecast.estimated_budget)} Ar
                  </span>
                </div>
              </div>
              <div className="event-reservation-action">
                {isFunded ? (
                  <span className="badge badge-active">Fait</span>
                ) : (
                  <div className="event-reservation-action-col">
                    <span className="event-reservation-suggestion">{formatMoney(forecast.monthly_reservation)} Ar</span>
                    {isActive && (
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => onSetAside(forecast)}
                      >
                        Mettre de côté
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
