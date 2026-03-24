import { Link } from 'react-router-dom';

function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 0 });
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

export default function EventForecastCards({ forecasts, onSetAside, onDefer, deferredIds = [] }) {
  const visible = forecasts.filter(f => !deferredIds.includes(f.id));

  if (visible.length === 0) return null;

  return (
    <div className="event-forecast-section">
      <h3 className="forecast-section-title">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        Prévisions événements
      </h3>
      <div className="forecast-cards-grid">
        {visible.map(forecast => {
          const budget   = forecast.estimated_budget;
          const spent    = forecast.actual_spent;
          const pct      = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;

          return (
            <div key={forecast.id} className="forecast-card">
              <div className="forecast-card-header">
                <Link to={`/events/${forecast.id}`} className="forecast-card-name">
                  {forecast.name}
                </Link>
                <span className="forecast-card-date">
                  {formatDate(forecast.start_date)}
                  {forecast.end_date && ` — ${formatDate(forecast.end_date)}`}
                </span>
              </div>

              <div className="forecast-card-progress">
                <div className="progress-bar-track">
                  <div
                    className={`progress-bar-fill ${pct >= 100 ? 'over-budget' : ''}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="forecast-card-pct">{formatMoney(spent)} / {formatMoney(budget)} Ar</span>
              </div>

              <div className="forecast-card-reservation">
                <span className="forecast-reservation-label">Mettre de côté ce mois</span>
                <span className="forecast-reservation-amount">{formatMoney(forecast.monthly_reservation)} Ar</span>
              </div>

              <div className="forecast-card-actions">
                <button
                  className="btn btn-sm btn-primary"
                  onClick={() => onSetAside(forecast)}
                >
                  Mettre de côté
                </button>
                <button
                  className="btn btn-sm"
                  onClick={() => onDefer(forecast.id)}
                >
                  Reporter
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
