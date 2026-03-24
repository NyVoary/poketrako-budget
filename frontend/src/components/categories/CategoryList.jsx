import CategoryForm from './CategoryForm';

export default function CategoryList({ categories, editingId, onEdit, onCancelEdit, onSaveEdit, onDelete, isSaving }) {
  if (categories.length === 0) {
    return <p className="empty-message">Aucune catégorie pour l'instant.</p>;
  }

  return (
    <div className="table-card">
      <table className="data-table">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Type</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.map(cat => (
            <tr key={cat.id}>
              {editingId === cat.id ? (
                <td colSpan="3">
                  <CategoryForm
                    initial={{ name: cat.name, type: cat.type }}
                    onSave={data => onSaveEdit(cat.id, data)}
                    onCancel={onCancelEdit}
                    isLoading={isSaving}
                  />
                </td>
              ) : (
                <>
                  <td className="table-cell-main">{cat.name}</td>
                  <td>
                    <span className={`badge ${cat.type === 'fixe' ? 'badge-primary' : 'badge-active'}`}>
                      {cat.type === 'fixe' ? 'Fixe' : 'Variable'}
                    </span>
                  </td>
                  <td className="text-right">
                    <div className="action-btns">
                      <button className="icon-btn" onClick={() => onEdit(cat.id)} title="Modifier">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button className="icon-btn icon-btn-danger" onClick={() => onDelete(cat.id)} title="Supprimer">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                          <path d="M10 11v6" />
                          <path d="M14 11v6" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
