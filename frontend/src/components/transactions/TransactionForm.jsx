import { useEffect, useState } from 'react';
import { categoriesService } from '../../services/categories';

export default function TransactionForm({ onSave, isLoading, editing, onCancelEdit }) {
  const today = new Date().toISOString().split('T')[0];

  const [type, setType]               = useState('expense');
  const [amount, setAmount]           = useState('');
  const [categoryId, setCategoryId]   = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate]               = useState(today);
  const [categories, setCategories]   = useState([]);

  useEffect(() => {
    categoriesService.list()
      .then(data => setCategories(data.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (editing) {
      setType(editing.type);
      setAmount(editing.amount);
      setCategoryId(editing.category?.id || '');
      setDescription(editing.description || '');
      setDate(editing.date);
    }
  }, [editing]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!amount) return;

    const data = {
      type,
      amount: Number(amount),
      category_id: categoryId || null,
      description: description || null,
      date,
    };

    onSave(data);

    if (!editing) {
      setAmount('');
      setCategoryId('');
      setDescription('');
      setDate(today);
    }
  }

  function handleCancel() {
    setType('expense');
    setAmount('');
    setCategoryId('');
    setDescription('');
    setDate(today);
    onCancelEdit?.();
  }

  return (
    <form onSubmit={handleSubmit} className="transaction-form">
      <div className="transaction-form-row">
        <div className="form-field">
          <label>Type</label>
          <select value={type} onChange={e => setType(e.target.value)}>
            <option value="expense">Dépense</option>
            <option value="income">Revenu</option>
          </select>
        </div>

        <div className="form-field">
          <label>Montant (Ar)</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Ex: 50000"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label>Catégorie</label>
          <select value={categoryId} onChange={e => setCategoryId(e.target.value)}>
            <option value="">- Aucune -</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="transaction-form-row">
        <div className="form-field" style={{ flex: 2 }}>
          <label>Description</label>
          <input
            type="text"
            placeholder="Optionnel"
            value={description}
            onChange={e => setDescription(e.target.value)}
            maxLength={255}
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

      <div className="transaction-form-actions">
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
