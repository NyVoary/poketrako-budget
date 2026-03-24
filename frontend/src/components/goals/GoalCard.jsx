function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 2 });
}

export default function GoalCard({ goal, onEdit, onDelete, onFund }) {
  const isCompleted = goal.status === 'completed';
  const pct = Math.min(100, goal.progress);
  const r = 36;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <div className={`goal-card ${isCompleted ? 'completed' : ''}`}>
      <div className="goal-card-top">
        <div className="goal-card-progress-ring">
          <svg width="90" height="90" viewBox="0 0 90 90">
            <circle cx="45" cy="45" r={r} fill="none" stroke="var(--color-primary-50)" strokeWidth="6" />
            <circle
              cx="45" cy="45" r={r}
              fill="none"
              stroke={isCompleted ? 'var(--color-success)' : 'url(#goalGrad)'}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={offset}
              transform="rotate(-90 45 45)"
              style={{ transition: 'stroke-dashoffset 0.6s ease' }}
            />
            <defs>
              <linearGradient id="goalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--color-primary)" />
                <stop offset="100%" stopColor="var(--color-accent)" />
              </linearGradient>
            </defs>
          </svg>
          <span className="goal-card-pct">{pct}%</span>
        </div>

        <div className="goal-card-info">
          <h3 className="goal-card-name">{goal.name}</h3>
          {isCompleted && <span className="badge badge-active">Atteint</span>}
          {goal.deadline && (
            <span className="goal-deadline">
              Échéance : {new Date(goal.deadline).toLocaleDateString('fr-FR')}
            </span>
          )}
          <div className="goal-card-amounts">
            <span className="goal-amount-current">{formatMoney(goal.current_amount)} Ar</span>
            <span className="goal-amount-sep">/</span>
            <span className="goal-amount-target">{formatMoney(goal.target_amount)} Ar</span>
          </div>
          {goal.monthly_recommendation != null && !isCompleted && (
            <p className="goal-recommendation">
              Recommandation : {formatMoney(goal.monthly_recommendation)} Ar / mois
            </p>
          )}
        </div>
      </div>

      <div className="goal-card-actions">
        {!isCompleted && (
          <button className="icon-btn icon-btn-primary" onClick={() => onFund(goal)} title="Alimenter">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        )}
        <button className="icon-btn" onClick={() => onEdit(goal)} title="Modifier">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
        </button>
        <button className="icon-btn icon-btn-danger" onClick={() => onDelete(goal.id)} title="Supprimer">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6" />
            <path d="M14 11v6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
