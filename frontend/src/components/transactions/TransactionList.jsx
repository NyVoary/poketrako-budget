function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 2 });
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
}

export default function TransactionList({ transactions, onEdit, onDelete }) {
  if (transactions.length === 0) {
    return <p className="empty-message">Aucune transaction pour ce mois.</p>;
  }

  return (
    <ul className="transaction-list">
      {transactions.map(t => (
        <li key={t.id} className="transaction-item">
          <div className="transaction-info">
            <span className="transaction-date">{formatDate(t.date)}</span>
            <span className="transaction-desc">
              {t.description || t.category?.name || (t.type === 'income' ? 'Revenu' : 'Dépense')}
            </span>
            {t.category && (
              <span className="transaction-category">{t.category.name}</span>
            )}
          </div>
          <div className="transaction-right">
            <span className={`transaction-amount ${t.type === 'expense' ? 'expense' : 'income'}`}>
              {t.type === 'expense' ? '-' : '+'}{formatMoney(t.amount)} Ar
            </span>
            <div className="transaction-actions">
              <button className="btn btn-sm" onClick={() => onEdit(t)}>Modifier</button>
              <button className="btn btn-sm btn-danger" onClick={() => onDelete(t.id)}>Supprimer</button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
