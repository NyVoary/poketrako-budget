import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CategoryChart from '../components/dashboard/CategoryChart';
import ComparisonChart from '../components/dashboard/ComparisonChart';
import EvolutionChart from '../components/dashboard/EvolutionChart';
import StatsCards from '../components/dashboard/StatsCards';
import { useAuth } from '../hooks/useAuth';
import { dashboardService } from '../services/dashboard';
import './DashboardPage.css';

const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();

  const [currentMonth, setCurrentMonth] = useState(null);
  const [evolution,    setEvolution]    = useState([]);
  const [comparison,   setComparison]   = useState([]);
  const [monthCount,   setMonthCount]   = useState(6);
  const [error,        setError]        = useState('');
  const [loading,      setLoading]      = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    dashboardService.evolution(monthCount)
      .then(data => setEvolution(data.data))
      .catch(() => {});
  }, [monthCount]);

  async function loadDashboard() {
    setLoading(true);
    try {
      const [cm, evo, comp] = await Promise.all([
        dashboardService.currentMonth().catch(() => null),
        dashboardService.evolution(monthCount).catch(() => ({ data: [] })),
        dashboardService.comparison().catch(() => ({ data: [] })),
      ]);
      if (cm) setCurrentMonth(cm);
      setEvolution(evo?.data || []);
      setComparison(comp?.data || []);
    } catch {
      setError('Impossible de charger le dashboard.');
    } finally {
      setLoading(false);
    }
  }

  const monthLabel = currentMonth
    ? `${MONTH_NAMES[currentMonth.month.month - 1]} ${currentMonth.month.year}`
    : '';

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          {monthLabel && <p className="dashboard-subtitle">Mois actif : {monthLabel}</p>}
        </div>
        <span>
          {user?.name} —{' '}
          <button onClick={logout}>Déconnexion</button>{' '}
          <button onClick={() => navigate('/')}>Accueil</button>
        </span>
      </div>

      {error && <p className="error-message">{error}</p>}

      {loading ? (
        <p>Chargement...</p>
      ) : !currentMonth ? (
        <p className="empty-message">Aucun mois actif. Créez un mois pour voir vos statistiques.</p>
      ) : (
        <>
          <StatsCards data={currentMonth} />

          <div className="dashboard-charts-row">
            <CategoryChart data={currentMonth.by_category} />
            <ComparisonChart data={comparison} />
          </div>

          <div className="dashboard-evolution-section">
            <div className="evolution-header">
              <h3>Évolution</h3>
              <select value={monthCount} onChange={e => setMonthCount(Number(e.target.value))}>
                <option value={3}>3 mois</option>
                <option value={6}>6 mois</option>
                <option value={12}>12 mois</option>
              </select>
            </div>
            <EvolutionChart data={evolution} />
          </div>
        </>
      )}
    </div>
  );
}
