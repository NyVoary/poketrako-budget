function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 2 });
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
}

export default function TransactionList({ transactions, onEdit, onDelete, onSettle, onView }) {
  if (transactions.length === 0) {
    return <p className="empty-message">Aucune transaction pour ce mois.</p>;
  }

  return (
    <div className="table-card">
      <table className="data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Description</th>
            <th>Catégorie</th>
            <th>Statut</th>
            <th className="text-right">Montant</th>
            {(onEdit || onDelete || onSettle || onView) && <th className="text-right">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {transactions.map(t => (
            <tr key={t.id} className={`${t.is_unexpected && !t.is_settled ? 'row-warning' : ''} ${onView ? 'table-row-clickable' : ''}`} onClick={onView ? () => onView(t) : undefined}>
              <td className="text-muted text-sm">{formatDate(t.date)}</td>
              <td className="table-cell-main">
                {t.description || t.category?.name || (t.type === 'income' ? 'Revenu' : 'Dépense')}
              </td>
              <td>
                {t.category && <span className="badge badge-category">{t.category.name}</span>}
              </td>
              <td>
                {t.is_unexpected && !t.is_settled && (
                  <span className="badge badge-warning">
                    Imprévu - {formatMoney(t.remaining_amount)} Ar
                  </span>
                )}
                {t.is_unexpected && t.is_settled && (
                  <span className="badge badge-active">Réglé</span>
                )}
              </td>
              <td className={`text-right font-bold ${t.type === 'expense' ? 'text-error' : 'text-success'}`}>
                {t.type === 'expense' ? '-' : '+'}{formatMoney(t.amount)} Ar
              </td>
              {(onEdit || onDelete || onSettle || onView) && (
              <td className="text-right" onClick={e => e.stopPropagation()}>
                <div className="action-btns">
                  {t.is_unexpected && !t.is_settled && onSettle && (
                    <button className="icon-btn icon-btn-primary" onClick={() => onSettle(t)} title="Régler">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </button>
                  )}
                  {onEdit && (
                  <button className="icon-btn" onClick={() => onEdit(t)} title="Modifier">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                  </button>
                  )}
                  {onDelete && (
                  <button className="icon-btn icon-btn-danger" onClick={() => onDelete(t.id)} title="Supprimer">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                      <path d="M10 11v6" />
                      <path d="M14 11v6" />
                    </svg>
                  </button>
                  )}
                </div>
              </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
