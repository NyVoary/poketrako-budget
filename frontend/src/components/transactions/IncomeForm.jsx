import { useEffect, useState } from 'react';

export default function IncomeForm({ onSave, isLoading, editing, onCancelEdit }) {
  const today = new Date().toISOString().split('T')[0];

  const [amount, setAmount]           = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate]               = useState(today);

  useEffect(() => {
    if (editing) {
      setAmount(editing.amount);
      setDescription(editing.description || '');
      setDate(editing.date);
    }
  }, [editing]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!amount) return;

    onSave({
      type: 'income',
      amount: Number(amount),
      category_id: null,
      description: description || null,
      date,
    });

    if (!editing) {
      setAmount('');
      setDescription('');
      setDate(today);
    }
  }

  function handleCancel() {
    setAmount('');
    setDescription('');
    setDate(today);
    onCancelEdit?.();
  }

  return (
    <form onSubmit={handleSubmit} className="transaction-form">
      <div className="transaction-form-row">
        <div className="form-field">
          <label>Montant (Ar)</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Ex: 200000"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label>Date</label>
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="transaction-form-row">
        <div className="form-field" style={{ flex: 1 }}>
          <label>Description (optionnel)</label>
          <input
            type="text"
            placeholder="Ex: Freelance, Bonus"
            value={description}
            onChange={e => setDescription(e.target.value)}
            maxLength={255}
          />
        </div>
      </div>

      <div className="transaction-form-actions">
        <button type="submit" className="btn btn-primary" disabled={isLoading}>
          {isLoading ? 'Enregistrement...' : editing ? 'Modifier' : 'Ajouter le revenu'}
        </button>
        {editing && (
          <button type="button" className="btn" onClick={handleCancel}>
            Annuler
          </button>
        )}
      </div>
    </form>
  );
}
