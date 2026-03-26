import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import RevenueModal from '../components/months/RevenueModal';
import { monthsService } from '../services/months';
import '../assets/css/CalendarPage.css';

const MONTH_NAMES = [
  'Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin',
  'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc',
];

const MONTH_FULL = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

export default function CalendarPage() {
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  const [year, setYear]             = useState(currentYear);
  const [months, setMonths]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [showModal, setShowModal]   = useState(false);
  const [modalMode, setModalMode]   = useState(null); // 'activate' | 'close'
  const [selectedCell, setSelectedCell] = useState(null); // { year, month }
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadMonths();
  }, []);

  function loadMonths() {
    setLoading(true);
    monthsService.list()
      .then(data => setMonths(data.data))
      .catch(() => setError('Impossible de charger les mois.'))
      .finally(() => setLoading(false));
  }

  const monthsByIndex = {};
  months.forEach(m => {
    if (m.year === year) {
      monthsByIndex[m.month] = m;
    }
  });

  const activeMonth = months.find(m => m.status === 'active');
  const hasActiveMonth = !!activeMonth;

  const availableYears = [...new Set(months.map(m => m.year))].sort((a, b) => b - a);
  if (!availableYears.includes(currentYear)) {
    availableYears.unshift(currentYear);
  }
  if (!availableYears.includes(currentYear + 1)) {
    availableYears.push(currentYear + 1);
  }

  const yearTotals = {
    revenue: 0,
    expenses: 0,
    balance: 0,
  };
  Object.values(monthsByIndex).forEach(m => {
    yearTotals.revenue += Number(m.revenue || 0);
    yearTotals.expenses += Number(m.total_expenses || 0);
    yearTotals.balance += Number(m.balance || 0);
  });

  function handleActivateClick(monthNum, e) {
    e.stopPropagation();
    setSelectedCell({ year, month: monthNum });
    setModalMode('activate');
    setShowModal(true);
  }

  function handleCloseClick(e) {
    e.stopPropagation();
    setModalMode('close');
    setShowModal(true);
  }

  async function handleConfirm(revenue) {
    setIsSubmitting(true);
    setError('');
    try {
      let res;
      if (modalMode === 'activate') {
        res = await monthsService.activate({
          year: selectedCell.year,
          month: selectedCell.month,
          revenue,
        });
      } else {
        res = await monthsService.close(activeMonth.id, { revenue });
      }
      setShowModal(false);
      loadMonths();
      navigate(`/months/${res.data.id}`);
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de l\'opération.');
    } finally {
      setIsSubmitting(false);
    }
  }

  // Compute next month label for close modal
  const nextMonthLabel = activeMonth
    ? MONTH_FULL[activeMonth.month === 12 ? 0 : activeMonth.month]
      + ' ' + (activeMonth.month === 12 ? activeMonth.year + 1 : activeMonth.year)
    : '';

  return (
    <div className="calendar-page">
      <div className="page-header">
        <h1>Calendrier {year}</h1>
        <div className="page-header-actions">
          <select
            className="year-filter"
            value={year}
            onChange={e => setYear(Number(e.target.value))}
          >
            {availableYears.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      {loading ? (
        <div className="loading-spinner" />
      ) : (
        <>
          <div className="calendar-year-stats">
            <div className="stat-card">
              <span className="stat-label">
                <span className="stat-icon income">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                    <polyline points="17 6 23 6 23 12" />
                  </svg>
                </span>
                Revenus totaux
              </span>
              <span className="stat-value income">{formatMoney(yearTotals.revenue)} Ar</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">
                <span className="stat-icon expense">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
                    <polyline points="17 18 23 18 23 12" />
                  </svg>
                </span>
                Dépenses totales
              </span>
              <span className="stat-value expense">{formatMoney(yearTotals.expenses)} Ar</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">
                <span className="stat-icon balance">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="1" x2="12" y2="23" />
                    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                  </svg>
                </span>
                Solde net
              </span>
              <span className={`stat-value ${yearTotals.balance < 0 ? 'negative' : ''}`}>
                {formatMoney(yearTotals.balance)} Ar
              </span>
            </div>
          </div>

          <div className="calendar-grid">
            {Array.from({ length: 12 }, (_, i) => i + 1).map(monthNum => {
              const m = monthsByIndex[monthNum];
              const isPast = year < currentYear || (year === currentYear && monthNum < new Date().getMonth() + 1);
              const isCurrent = year === currentYear && monthNum === new Date().getMonth() + 1;
              const isActive = m?.status === 'active';

              return (
                <div
                  key={monthNum}
                  className={`calendar-cell${m ? ' has-data' : ''}${isActive ? ' active' : ''}${isCurrent ? ' current' : ''}${isPast && !m ? ' past' : ''}`}
                  onClick={() => m && navigate(`/months/${m.id}`)}
                  role={m ? 'button' : undefined}
                  tabIndex={m ? 0 : undefined}
                  onKeyDown={e => m && e.key === 'Enter' && navigate(`/months/${m.id}`)}
                >
                  <div className="calendar-cell-header">
                    <span className="calendar-month-name">{MONTH_NAMES[monthNum - 1]}</span>
                    {isActive && (
                      <div className="calendar-cell-badges">
                        <span className="calendar-badge-active">Actif</span>
                        <button
                          className="btn btn-sm calendar-close-btn"
                          onClick={handleCloseClick}
                          title="Clôturer ce mois"
                        >
                          Clôturer
                        </button>
                      </div>
                    )}
                    {m?.status === 'closed' && <span className="calendar-badge-closed">Clôturé</span>}
                  </div>

                  {m ? (
                    <div className="calendar-cell-body">
                      <div className="calendar-stat">
                        <span className="calendar-stat-label">Revenu</span>
                        <span className="calendar-stat-value income">{formatMoney(m.revenue)} Ar</span>
                      </div>
                      <div className="calendar-stat">
                        <span className="calendar-stat-label">Dépenses</span>
                        <span className="calendar-stat-value expense">{formatMoney(m.total_expenses || 0)} Ar</span>
                      </div>
                      <div className="calendar-stat calendar-stat-balance">
                        <span className="calendar-stat-label">Solde</span>
                        <span className={`calendar-stat-value ${Number(m.balance) < 0 ? 'negative' : ''}`}>
                          {formatMoney(m.balance)} Ar
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="calendar-cell-empty">
                      <span>{MONTH_FULL[monthNum - 1]}</span>
                      {!hasActiveMonth && (
                        <button
                          className="btn btn-sm btn-primary calendar-start-btn"
                          onClick={(e) => handleActivateClick(monthNum, e)}
                        >
                          Commencer
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      <RevenueModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleConfirm}
        isLoading={isSubmitting}
        title={
          modalMode === 'activate'
            ? `Démarrer ${selectedCell ? MONTH_FULL[selectedCell.month - 1] : ''} ${selectedCell?.year || ''}`
            : `Clôturer et ouvrir ${nextMonthLabel}`
        }
        description={
          modalMode === 'activate'
            ? 'Renseignez le revenu pour ce mois.'
            : 'Renseignez le revenu du mois suivant.'
        }
      />
    </div>
  );
}
