function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 0 });
}

export default function FixedChargesChecklist({ charges, onToggle, isActive }) {
  if (!charges || charges.length === 0) return null;

  const totalAmount = charges.reduce((sum, c) => sum + Number(c.amount), 0);
  const paidAmount  = charges.filter(c => c.is_paid).reduce((sum, c) => sum + Number(c.amount), 0);
  const paidCount   = charges.filter(c => c.is_paid).length;

  return (
    <section className="fixed-charges-section">
      <div className="section-header">
        <h2 className="section-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 11l3 3L22 4" />
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
          </svg>
          Charges fixes
          <span className="section-count">{paidCount}/{charges.length}</span>
        </h2>
        <span className="section-summary">
          {formatMoney(paidAmount)} / {formatMoney(totalAmount)} Ar
        </span>
      </div>

      <div className="fixed-charges-list">
        {charges.map(charge => (
          <div
            key={charge.id}
            className={`fixed-charge-item ${charge.is_paid ? 'fixed-charge-item--paid' : ''}`}
          >
            <label className="fixed-charge-label">
              <input
                type="checkbox"
                checked={charge.is_paid}
                onChange={() => isActive && onToggle(charge.fixed_charge_id, !charge.is_paid)}
                disabled={!isActive}
                className="fixed-charge-checkbox"
              />
              <span className={`fixed-charge-name ${charge.is_paid ? 'line-through' : ''}`}>
                {charge.name}
              </span>
            </label>
            <div className="fixed-charge-right">
              {charge.category && (
                <span className="badge badge-category">{charge.category.name}</span>
              )}
              <span className={`fixed-charge-amount ${charge.is_paid ? 'text-success' : 'text-error'}`}>
                {formatMoney(charge.amount)} Ar
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
