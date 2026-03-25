import { useState, useEffect } from 'react';

export default function RevenueModal({ isOpen, onClose, onConfirm, title, description, isLoading }) {
  const [revenue, setRevenue] = useState('');

  useEffect(() => {
    if (isOpen) setRevenue('');
  }, [isOpen]);

  if (!isOpen) return null;

  function handleSubmit(e) {
    e.preventDefault();
    if (Number(revenue) > 0) {
      onConfirm(Number(revenue));
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <h2 className="modal-title">{title}</h2>
        {description && <p className="modal-description">{description}</p>}
        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label>Revenu du mois (Ar)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={revenue}
              onChange={e => setRevenue(e.target.value)}
              placeholder="Ex: 1 500 000"
              required
              autoFocus
            />
          </div>
          <div className="modal-actions">
            <button type="submit" className="btn btn-primary" disabled={isLoading || !revenue}>
              {isLoading ? 'Chargement...' : 'Confirmer'}
            </button>
            <button type="button" className="btn" onClick={onClose} disabled={isLoading}>
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
