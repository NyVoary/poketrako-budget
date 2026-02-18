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
    <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
      <input
        name="name"
        placeholder="Nom de la catégorie"
        value={form.name}
        onChange={handleChange}
        required
        style={{ flex: 1, minWidth: '160px' }}
      />
      <select name="type" value={form.type} onChange={handleChange}>
        <option value="variable">Variable</option>
        <option value="fixe">Fixe</option>
      </select>
      <button type="submit" disabled={isLoading}>
        {initial ? 'Enregistrer' : 'Ajouter'}
      </button>
      {onCancel && (
        <button type="button" onClick={onCancel} disabled={isLoading}>
          Annuler
        </button>
      )}
    </form>
  );
}
