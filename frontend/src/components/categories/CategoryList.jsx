import CategoryForm from './CategoryForm';

export default function CategoryList({ categories, editingId, onEdit, onCancelEdit, onSaveEdit, onDelete, isSaving }) {
  if (categories.length === 0) {
    return <p>Aucune catégorie pour l'instant.</p>;
  }

  return (
    <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      {categories.map(cat => (
        <li key={cat.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', padding: '0.75rem', border: '1px solid #ccc', borderRadius: '6px' }}>
          {editingId === cat.id ? (
            <CategoryForm
              initial={{ name: cat.name, type: cat.type }}
              onSave={data => onSaveEdit(cat.id, data)}
              onCancel={onCancelEdit}
              isLoading={isSaving}
            />
          ) : (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>
                <strong>{cat.name}</strong>
                <span style={{ marginLeft: '0.5rem', fontSize: '0.8rem', color: cat.type === 'fixe' ? '#2563eb' : '#16a34a' }}>
                  {cat.type}
                </span>
              </span>
              <span style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => onEdit(cat.id)}>Modifier</button>
                <button onClick={() => onDelete(cat.id)} style={{ color: 'red' }}>Supprimer</button>
              </span>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
