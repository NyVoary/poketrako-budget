function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 2 });
}

export default function GoalCard({ goal, onEdit, onDelete, onFund }) {
  const isCompleted = goal.status === 'completed';

  return (
    <div className={`goal-card ${isCompleted ? 'completed' : ''}`}>
      <div className="goal-card-header">
        <div>
          <h3 className="goal-card-name">{goal.name}</h3>
          {isCompleted && <span className="badge badge-active">Atteint</span>}
          {goal.deadline && (
            <span className="goal-deadline">Échéance : {new Date(goal.deadline).toLocaleDateString('fr-FR')}</span>
          )}
        </div>
        <div className="goal-card-actions">
          {!isCompleted && (
            <button className="btn btn-sm btn-primary" onClick={() => onFund(goal)}>
              Alimenter
            </button>
          )}
          <button className="btn btn-sm" onClick={() => onEdit(goal)}>Modifier</button>
          <button className="btn btn-sm btn-danger" onClick={() => onDelete(goal.id)}>Supprimer</button>
        </div>
      </div>

      <div className="goal-card-amounts">
        <span>{formatMoney(goal.current_amount)} Ar</span>
        <span>/ {formatMoney(goal.target_amount)} Ar</span>
      </div>

      <div className="goal-progress-bar">
        <div
          className="goal-progress-fill"
          style={{ width: `${Math.min(100, goal.progress)}%` }}
        />
      </div>
      <div className="goal-progress-label">{goal.progress}%</div>

      {goal.monthly_recommendation != null && !isCompleted && (
        <p className="goal-recommendation">
          Recommandation : {formatMoney(goal.monthly_recommendation)} Ar / mois
        </p>
      )}
    </div>
  );
}
