import { useEffect, useState } from 'react';

export default function GoalForm({ onSave, isLoading, editing, onCancelEdit }) {
  const [name,         setName]         = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadline,     setDeadline]     = useState('');

  useEffect(() => {
    if (editing) {
      setName(editing.name);
      setTargetAmount(editing.target_amount);
      setDeadline(editing.deadline || '');
    }
  }, [editing]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!name || !targetAmount) return;

    onSave({
      name,
      target_amount: Number(targetAmount),
      deadline: deadline || null,
    });

    if (!editing) {
      setName('');
      setTargetAmount('');
      setDeadline('');
    }
  }

  function handleCancel() {
    setName('');
    setTargetAmount('');
    setDeadline('');
    onCancelEdit?.();
  }

  return (
    <form onSubmit={handleSubmit} className="goal-form">
      <div className="goal-form-row">
        <div className="form-field">
          <label>Nom de l'objectif</label>
          <input
            type="text"
            placeholder="Ex: Voyage Japon, Fonds d'urgence"
            value={name}
            onChange={e => setName(e.target.value)}
            maxLength={255}
            required
          />
        </div>

        <div className="form-field">
          <label>Montant cible (Ar)</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Ex: 5000000"
            value={targetAmount}
            onChange={e => setTargetAmount(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label>Date limite (optionnel)</label>
          <input
            type="date"
            value={deadline}
            onChange={e => setDeadline(e.target.value)}
          />
        </div>
      </div>

      <div className="goal-form-actions">
        <button type="submit" className="btn btn-primary" disabled={isLoading}>
          {isLoading ? 'Enregistrement...' : editing ? 'Modifier' : 'Créer l\'objectif'}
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
