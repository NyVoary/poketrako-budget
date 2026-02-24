import { useState } from 'react';

function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 2 });
}

export default function SettleForm({ transaction, onSettle, onCancel, isLoading }) {
  const [amount, setAmount] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!amount) return;
    onSettle(transaction.id, Number(amount));
    setAmount('');
  }

  return (
    <div className="settle-form">
      <h3>Régler : {transaction.description || 'Imprévu'}</h3>
      <p className="settle-info">
        Reste à régler : <strong>{formatMoney(transaction.remaining_amount)} Ar</strong>
      </p>
      <form onSubmit={handleSubmit}>
        <div className="settle-form-row">
          <div className="form-field">
            <label>Montant à régler (Ar)</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              max={transaction.remaining_amount}
              placeholder="Ex: 50000"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={isLoading}>
            {isLoading ? 'Envoi...' : 'Régler'}
          </button>
          <button type="button" className="btn" onClick={onCancel}>
            Annuler
          </button>
        </div>
      </form>
    </div>
  );
}
