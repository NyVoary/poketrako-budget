function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 0 });
}

export default function GoalSavingsSection({ goals, monthTransactions, onFund, isActive }) {
  if (!goals || goals.length === 0) return null;

  // Check which goals are already funded this month by matching transaction descriptions
  const fundedGoalNames = (monthTransactions || [])
    .filter(t => t.type === 'expense' && t.description?.startsWith('Épargne :'))
    .map(t => t.description.replace('Épargne :', '').trim());

  return (
    <section className="goal-savings-section">
      <h2 className="section-title">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M8 14s1.5 2 4 2 4-2 4-2" />
          <line x1="9" y1="9" x2="9.01" y2="9" />
          <line x1="15" y1="9" x2="15.01" y2="9" />
        </svg>
        Épargne objectifs
      </h2>

      <div className="goal-savings-list">
        {goals.map(goal => {
          const isFunded = fundedGoalNames.includes(goal.name);
          const pct = Math.min(100, Math.round(goal.progress));

          return (
            <div key={goal.id} className={`goal-savings-item ${isFunded ? 'goal-savings-item--funded' : ''}`}>
              <div className="goal-savings-info">
                <div className="goal-savings-header">
                  <span className="goal-savings-name">{goal.name}</span>
                  {goal.deadline && (
                    <span className="goal-savings-deadline">
                      Échéance : {new Date(goal.deadline + 'T00:00:00').toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })}
                    </span>
                  )}
                </div>
                <div className="goal-savings-progress">
                  <div className="progress-bar-track">
                    <div className="progress-bar-fill" style={{ width: `${pct}%`, background: '#10b981' }} />
                  </div>
                  <span className="goal-savings-pct">
                    {formatMoney(goal.current_amount)} / {formatMoney(goal.target_amount)} Ar ({pct}%)
                  </span>
                </div>
              </div>
              <div className="goal-savings-action">
                {isFunded ? (
                  <span className="badge badge-active">Fait</span>
                ) : (
                  <div className="goal-savings-action-col">
                    <span className="goal-savings-suggestion">{formatMoney(goal.monthly_recommendation)} Ar</span>
                    {isActive && (
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => onFund(goal.id, goal.monthly_recommendation)}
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
