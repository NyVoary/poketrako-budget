import { useEffect, useState } from 'react';

const EMPTY = { name: '', type: 'variable' };

export default function CategoryForm({ initial, onSave, onCancel, isLoading }) {
  const [form, setForm] = useState(initial ?? EMPTY);

  useEffect(() => {
    setForm(initial ?? EMPTY);
  }, [initial]);

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSave(form);
  }

  return (
    <form onSubmit={handleSubmit} className="category-form">
      <input
        name="name"
        placeholder="Nom de la catégorie"
        value={form.name}
        onChange={handleChange}
        required
        className="category-form-input"
      />
      <select name="type" value={form.type} onChange={handleChange} className="category-form-select">
        <option value="variable">Variable</option>
        <option value="fixe">Fixe</option>
      </select>
      <button type="submit" className="btn btn-primary btn-sm" disabled={isLoading}>
        {initial ? 'Enregistrer' : 'Ajouter'}
      </button>
      {onCancel && (
        <button type="button" className="btn btn-sm" onClick={onCancel} disabled={isLoading}>
          Annuler
        </button>
      )}
    </form>
  );
}
