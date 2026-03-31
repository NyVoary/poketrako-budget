import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CategoryChart from '../components/dashboard/CategoryChart';
import ComparisonChart from '../components/dashboard/ComparisonChart';
import StatsCards from '../components/dashboard/StatsCards';
import { dashboardService } from '../services/dashboard';
import { transactionsService } from '../services/transactions';
import '../assets/css/DashboardPage.css';

function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 2 });
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
}

export default function DashboardPage() {
  const navigate = useNavigate();

  const [currentMonth,  setCurrentMonth]  = useState(null);
  const [comparison,    setComparison]    = useState([]);
  const [transactions,  setTransactions]  = useState([]);
  const [error,         setError]         = useState('');
  const [loading,       setLoading]       = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    setLoading(true);
    try {
      const [cm, comp] = await Promise.all([
        dashboardService.currentMonth().catch(() => null),
        dashboardService.comparison().catch(() => ({ data: [] })),
      ]);
      if (cm) {
        setCurrentMonth(cm);
        // Load recent transactions for the active month
        transactionsService.list(cm.month.id)
          .then(data => setTransactions((data.data || []).slice(0, 7)))
          .catch(() => {});
      }
      setComparison(comp?.data || []);
    } catch {
      setError('Impossible de charger le dashboard.');
    } finally {
      setLoading(false);
    }
  }

  const totalReserved  = currentMonth?.total_reserved || 0;
  const availBalance   = currentMonth?.available_balance;

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      {loading ? (
        <div className="loading-spinner" />
      ) : !currentMonth ? (
        <p className="empty-message">Aucun mois actif. Créez un mois pour voir vos statistiques.</p>
      ) : (
        <>
          <StatsCards data={currentMonth} totalReserved={totalReserved} availableBalance={availBalance} revenueDetails={currentMonth?.revenue_details} />

          <div className="dashboard-charts-row">
            <CategoryChart data={currentMonth.by_category} />
            <ComparisonChart data={comparison} />
          </div>

          <div className="dashboard-recent-section">
            <div className="recent-header">
              <h3><i className="fas fa-clock" /> Dernières transactions</h3>
              <button className="btn btn-sm" onClick={() => navigate(`/months/${currentMonth.month.id}`)}>
                Voir tout
              </button>
            </div>
            {transactions.length === 0 ? (
              <p className="empty-message">Aucune transaction ce mois.</p>
            ) : (
              <div className="recent-transactions-list">
                {transactions.map(t => (
                  <div key={t.id} className="recent-transaction-item">
                    <div className="recent-tx-left">
                      <div className={`recent-tx-icon ${t.type}`}>
                        <i className={t.type === 'expense' ? 'fas fa-arrow-down' : 'fas fa-arrow-up'} />
                      </div>
                      <div className="recent-tx-info">
                        <span className="recent-tx-desc">
                          {t.description || t.category?.name || (t.type === 'income' ? 'Revenu' : 'Dépense')}
                        </span>
                        <span className="recent-tx-meta">
                          {formatDate(t.date)}
                          {t.category && <span className="recent-tx-cat">{t.category.name}</span>}
                        </span>
                      </div>
                    </div>
                    <span className={`recent-tx-amount ${t.type}`}>
                      {t.type === 'expense' ? '-' : '+'}{formatMoney(t.amount)} Ar
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
