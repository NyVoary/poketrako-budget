import CategoryForm from './CategoryForm';

export default function CategoryList({ categories, editingId, onEdit, onCancelEdit, onSaveEdit, onDelete, isSaving }) {
  if (categories.length === 0) {
    return <p className="empty-message">Aucune catégorie pour l'instant.</p>;
  }

  return (
    <ul className="category-list">
      {categories.map(cat => (
        <li key={cat.id} className="category-item">
          {editingId === cat.id ? (
            <CategoryForm
              initial={{ name: cat.name, type: cat.type }}
              onSave={data => onSaveEdit(cat.id, data)}
              onCancel={onCancelEdit}
              isLoading={isSaving}
            />
          ) : (
            <div className="category-item-row">
              <span className="category-item-info">
                <strong>{cat.name}</strong>
                <span className={`category-type-badge ${cat.type === 'fixe' ? 'type-fixe' : 'type-variable'}`}>
                  {cat.type}
                </span>
              </span>
              <span className="category-item-actions">
                <button className="btn btn-sm" onClick={() => onEdit(cat.id)}>Modifier</button>
                <button className="btn btn-sm btn-danger" onClick={() => onDelete(cat.id)}>Supprimer</button>
              </span>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
