function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 2 });
}

export default function FixedChargeList({ charges, onEdit, onDelete }) {
  if (charges.length === 0) {
    return <p className="empty-message">Aucune charge fixe enregistrée.</p>;
  }

  return (
    <div className="table-card">
      <table className="data-table">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Catégorie</th>
            <th>Statut</th>
            <th className="text-right">Montant</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {charges.map(c => (
            <tr key={c.id} className={!c.is_active ? 'row-inactive' : ''}>
              <td className="table-cell-main">{c.name}</td>
              <td>
                {c.category && <span className="badge badge-category">{c.category.name}</span>}
              </td>
              <td>
                {c.is_active
                  ? <span className="badge badge-active">Active</span>
                  : <span className="badge badge-closed">Inactive</span>
                }
              </td>
              <td className="text-right font-bold text-error">{formatMoney(c.amount)} Ar</td>
              <td className="text-right">
                <div className="action-btns">
                  <button className="icon-btn" onClick={() => onEdit(c)} title="Modifier">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                  </button>
                  <button className="icon-btn icon-btn-danger" onClick={() => onDelete(c.id)} title="Supprimer">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                      <path d="M10 11v6" />
                      <path d="M14 11v6" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
