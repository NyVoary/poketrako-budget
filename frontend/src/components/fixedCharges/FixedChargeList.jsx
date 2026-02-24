function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 2 });
}

export default function FixedChargeList({ charges, onEdit, onDelete }) {
  if (charges.length === 0) {
    return <p className="empty-message">Aucune charge fixe enregistrée.</p>;
  }

  return (
    <ul className="fixed-charge-list">
      {charges.map(c => (
        <li key={c.id} className={`fixed-charge-item ${!c.is_active ? 'inactive' : ''}`}>
          <div className="fixed-charge-info">
            <span className="fixed-charge-name">{c.name}</span>
            {c.category && (
              <span className="fixed-charge-category">{c.category.name}</span>
            )}
            {!c.is_active && <span className="badge badge-closed">Inactive</span>}
          </div>
          <div className="fixed-charge-right">
            <span className="fixed-charge-amount">{formatMoney(c.amount)} Ar</span>
            <div className="fixed-charge-actions">
              <button className="btn btn-sm" onClick={() => onEdit(c)}>Modifier</button>
              <button className="btn btn-sm btn-danger" onClick={() => onDelete(c.id)}>Supprimer</button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
