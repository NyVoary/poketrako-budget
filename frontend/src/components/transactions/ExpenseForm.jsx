import { useEffect, useState } from 'react';
import { categoriesService } from '../../services/categories';
import { eventsService } from '../../services/events';

export default function ExpenseForm({ onSave, isLoading, editing, onCancelEdit }) {
  const today = new Date().toISOString().split('T')[0];

  const [amount, setAmount]             = useState('');
  const [categoryId, setCategoryId]   = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate]               = useState(today);
  const [isUnexpected, setIsUnexpected] = useState(false);
  const [eventId, setEventId]         = useState('');
  const [categories, setCategories]   = useState([]);
  const [events, setEvents]           = useState([]);

  useEffect(() => {
    categoriesService.list()
      .then(data => setCategories(data.data))
      .catch(() => {});
    eventsService.list()
      .then(data => setEvents(data.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (editing) {
      setAmount(editing.amount);
      setCategoryId(editing.category?.id || '');
      setDescription(editing.description || '');
      setDate(editing.date);
      setIsUnexpected(editing.is_unexpected || false);
      setEventId(editing.event_id || '');
    }
  }, [editing]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!amount || !categoryId) return;

    const data = {
      type: 'expense',
      amount: Number(amount),
      category_id: Number(categoryId),
      description: description || null,
      date,
      event_id: eventId ? Number(eventId) : null,
    };

    if (isUnexpected) {
      data.is_unexpected = true;
      data.is_settled = false;
      data.remaining_amount = Number(amount);
    }

    onSave(data);

    if (!editing) {
      setAmount('');
      setCategoryId('');
      setDescription('');
      setDate(today);
      setIsUnexpected(false);
      setEventId('');
    }
  }

  function handleCancel() {
    setAmount('');
    setCategoryId('');
    setDescription('');
    setDate(today);
    setIsUnexpected(false);
    setEventId('');
    onCancelEdit?.();
  }

  return (
    <form onSubmit={handleSubmit} className="transaction-form">
      <div className="transaction-form-row">
        <div className="form-field">
          <label>Catégorie</label>
          <select value={categoryId} onChange={e => setCategoryId(e.target.value)} required>
            <option value="">— Choisir —</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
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
            placeholder="Ex: Courses au marché"
            value={description}
            onChange={e => setDescription(e.target.value)}
            maxLength={255}
          />
        </div>

        <div className="form-field">
          <label>Événement (optionnel)</label>
          <select value={eventId} onChange={e => setEventId(e.target.value)}>
            <option value="">— Aucun —</option>
            {events.map(evt => (
              <option key={evt.id} value={evt.id}>{evt.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="transaction-form-row">
        <div className="form-field">
          <label>
            <input
              type="checkbox"
              checked={isUnexpected}
              onChange={e => setIsUnexpected(e.target.checked)}
            />{' '}
            Dépense imprévue (non réglée)
          </label>
        </div>
      </div>

      <div className="transaction-form-actions">
        <button type="submit" className="btn btn-primary" disabled={isLoading}>
          {isLoading ? 'Enregistrement...' : editing ? 'Modifier' : 'Ajouter la dépense'}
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
