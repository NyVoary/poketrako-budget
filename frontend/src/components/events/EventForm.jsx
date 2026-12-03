import { useEffect, useState } from 'react';

export default function EventForm({ onSave, isLoading, editing, onCancelEdit, goals, categories }) {
  const [name,            setName]            = useState('');
  const [description,     setDescription]     = useState('');
  const [estimatedBudget, setEstimatedBudget] = useState('');
  const [startDate,       setStartDate]       = useState('');
  const [endDate,         setEndDate]         = useState('');
  const [goalId,          setGoalId]          = useState('');
  const [categoryId,      setCategoryId]      = useState('');

  useEffect(() => {
    if (editing) {
      setName(editing.name);
      setDescription(editing.description || '');
      setEstimatedBudget(editing.estimated_budget || '');
      setStartDate(editing.start_date || '');
      setEndDate(editing.end_date || '');
      setGoalId(editing.goal?.id || '');
      setCategoryId(editing.category?.id || '');
    }
  }, [editing]);

  function resetForm() {
    setName('');
    setDescription('');
    setEstimatedBudget('');
    setStartDate('');
    setEndDate('');
    setGoalId('');
    setCategoryId('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!name || !startDate) return;

    onSave({
      name,
      description: description || null,
      estimated_budget: estimatedBudget ? Number(estimatedBudget) : null,
      start_date: startDate,
      end_date: endDate || null,
      goal_id: goalId || null,
      category_id: categoryId || null,
    });

    if (!editing) resetForm();
  }

  function handleCancel() {
    resetForm();
    onCancelEdit?.();
  }

  return (
    <form onSubmit={handleSubmit} className="event-form">
      <div className="event-form-row">
        <div className="form-field">
          <label>Nom</label>
          <input
            type="text"
            placeholder="Ex: Vacances, Anniversaire"
            value={name}
            onChange={e => setName(e.target.value)}
            maxLength={255}
            required
          />
        </div>

        <div className="form-field">
          <label>Budget estimé (Ar)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="Optionnel"
            value={estimatedBudget}
            onChange={e => setEstimatedBudget(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label>Date de début</label>
          <input
            type="date"
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label>Date de fin</label>
          <input
            type="date"
            value={endDate}
            onChange={e => setEndDate(e.target.value)}
          />
        </div>
      </div>

      <div className="event-form-row">
        <div className="form-field" style={{ flex: 2 }}>
          <label>Description</label>
          <input
            type="text"
            placeholder="Optionnel"
            value={description}
            onChange={e => setDescription(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label>Objectif lié</label>
          <select value={goalId} onChange={e => setGoalId(e.target.value)}>
            <option value="">- Aucun -</option>
            {goals.map(g => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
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

      <div className="event-form-actions">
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
