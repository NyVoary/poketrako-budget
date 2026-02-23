import { useEffect, useState } from 'react';
import { categoriesService } from '../../services/categories';

export default function FixedChargeForm({ onSave, isLoading, editing, onCancelEdit }) {
  const [name, setName]             = useState('');
  const [amount, setAmount]         = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [isActive, setIsActive]     = useState(true);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    categoriesService.list()
      .then(data => {
        const fixeOnly = data.data.filter(c => c.type === 'fixe');
        setCategories(fixeOnly);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (editing) {
      setName(editing.name);
      setAmount(editing.amount);
      setCategoryId(editing.category?.id || '');
      setIsActive(editing.is_active);
    }
  }, [editing]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!name || !amount || !categoryId) return;

    onSave({
      name,
      amount: Number(amount),
      category_id: Number(categoryId),
      is_active: isActive,
    });

    if (!editing) {
      setName('');
      setAmount('');
      setCategoryId('');
      setIsActive(true);
    }
  }

  function handleCancel() {
    setName('');
    setAmount('');
    setCategoryId('');
    setIsActive(true);
    onCancelEdit?.();
  }

  return (
    <form onSubmit={handleSubmit} className="fixed-charge-form">
      <div className="fixed-charge-form-row">
        <div className="form-field">
          <label>Nom</label>
          <input
            type="text"
            placeholder="Ex: Loyer, Netflix"
            value={name}
            onChange={e => setName(e.target.value)}
            maxLength={255}
            required
          />
        </div>

        <div className="form-field">
          <label>Montant (Ar)</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Ex: 300000"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label>Catégorie (fixe)</label>
          <select value={categoryId} onChange={e => setCategoryId(e.target.value)} required>
            <option value="">— Choisir —</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {editing && (
        <div className="form-field" style={{ marginBottom: '0.75rem' }}>
          <label>
            <input
              type="checkbox"
              checked={isActive}
              onChange={e => setIsActive(e.target.checked)}
            />{' '}
            Active
          </label>
        </div>
      )}

      <div className="fixed-charge-form-actions">
        <button type="submit" className="btn btn-primary" disabled={isLoading}>
          {isLoading ? 'Enregistrement...' : editing ? 'Modifier' : 'Ajouter'}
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
