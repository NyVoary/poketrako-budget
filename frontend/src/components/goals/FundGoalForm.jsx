import { useState } from 'react';

function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 2 });
}

export default function FundGoalForm({ goal, onFund, onCancel, isLoading }) {
  const [amount, setAmount] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!amount) return;
    onFund(goal.id, Number(amount));
    setAmount('');
  }

  const remaining = goal.target_amount - goal.current_amount;

  return (
    <div className="fund-goal-form">
      <h3>Alimenter : {goal.name}</h3>
      <p className="fund-goal-info">
        Reste à épargner : <strong>{formatMoney(remaining)} Ar</strong>
      </p>
      <form onSubmit={handleSubmit}>
        <div className="fund-goal-row">
          <div className="form-field">
            <label>Montant (Ar)</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Ex: 100000"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={isLoading}>
            {isLoading ? 'Envoi...' : 'Alimenter'}
          </button>
          <button type="button" className="btn" onClick={onCancel}>
            Annuler
          </button>
        </div>
      </form>
    </div>
  );
}
