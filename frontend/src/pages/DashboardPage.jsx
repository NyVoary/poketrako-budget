import { useEffect, useState } from 'react';
import CategoryChart from '../components/dashboard/CategoryChart';
import ComparisonChart from '../components/dashboard/ComparisonChart';
import EvolutionChart from '../components/dashboard/EvolutionChart';
import EventForecastCards from '../components/dashboard/EventForecastCards';
import StatsCards from '../components/dashboard/StatsCards';
import { dashboardService } from '../services/dashboard';
import { transactionsService } from '../services/transactions';
import '../assets/css/DashboardPage.css';

const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

export default function DashboardPage() {

  const [currentMonth, setCurrentMonth] = useState(null);
  const [evolution,    setEvolution]    = useState([]);
  const [comparison,   setComparison]   = useState([]);
  const [monthCount,   setMonthCount]   = useState(6);
  const [deferredIds,  setDeferredIds]  = useState([]);
  const [error,        setError]        = useState('');
  const [loading,      setLoading]      = useState(true);

  useEffect(() => {
    loadDashboard();
    // Load deferred forecasts from localStorage
    try {
      const stored = localStorage.getItem('deferred_forecasts');
      if (stored) setDeferredIds(JSON.parse(stored));
    } catch {}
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

  async function handleSetAside(forecast) {
    if (!currentMonth) return;
    const today = new Date().toISOString().split('T')[0];
    try {
      await transactionsService.create(currentMonth.month.id, {
        type: 'expense',
        amount: forecast.monthly_reservation,
        category_id: forecast.category?.id || null,
        event_id: forecast.id,
        description: `Réservation : ${forecast.name}`,
        date: today,
      });
      loadDashboard();
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de la réservation.');
    }
  }

  function handleDefer(eventId) {
    const updated = [...deferredIds, eventId];
    setDeferredIds(updated);
    localStorage.setItem('deferred_forecasts', JSON.stringify(updated));
  }

  const monthLabel = currentMonth
    ? `${MONTH_NAMES[currentMonth.month.month - 1]} ${currentMonth.month.year}`
    : '';

  const forecasts      = currentMonth?.event_forecasts || [];
  const totalReserved  = currentMonth?.total_reserved || 0;
  const availBalance   = currentMonth?.available_balance;

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          {monthLabel && <p className="dashboard-subtitle">Mois actif : {monthLabel}</p>}
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      {loading ? (
        <div className="loading-spinner" />
      ) : !currentMonth ? (
        <p className="empty-message">Aucun mois actif. Créez un mois pour voir vos statistiques.</p>
      ) : (
        <>
          <StatsCards data={currentMonth} totalReserved={totalReserved} availableBalance={availBalance} />

          {forecasts.length > 0 && (
            <EventForecastCards
              forecasts={forecasts}
              onSetAside={handleSetAside}
              onDefer={handleDefer}
              deferredIds={deferredIds}
            />
          )}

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
