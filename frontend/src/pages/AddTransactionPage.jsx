import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ExpenseForm from '../components/transactions/ExpenseForm';
import { dashboardService } from '../services/dashboard';
import { transactionsService } from '../services/transactions';
import '../assets/css/AddTransactionPage.css';

const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

export default function AddTransactionPage() {
  const [activeMonth, setActiveMonth] = useState(null);
  const [loading, setLoading]         = useState(true);
  const [isSaving, setIsSaving]       = useState(false);
  const [error, setError]             = useState('');
  const [success, setSuccess]         = useState('');

  useEffect(() => {
    dashboardService.currentMonth()
      .then(data => setActiveMonth(data.month))
      .catch(() => setError('Aucun mois actif trouvé. Créez un mois d\'abord.'))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(data) {
    if (!activeMonth) return;
    setIsSaving(true);
    setError('');
    setSuccess('');
    try {
      await transactionsService.create(activeMonth.id, data);
      setSuccess('Dépense ajoutée avec succès !');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de l\'ajout.');
    } finally {
      setIsSaving(false);
    }
  }

  const monthLabel = activeMonth
    ? `${MONTH_NAMES[activeMonth.month - 1]} ${activeMonth.year}`
    : '';

  return (
    <div className="add-transaction-page">
      <div className="page-header">
        <div>
          <h1>Nouvelle dépense</h1>
          {monthLabel && <p className="add-transaction-subtitle">Mois actif : {monthLabel}</p>}
        </div>
        {activeMonth && (
          <Link to={`/months/${activeMonth.id}`} className="btn btn-secondary btn-sm">
            Voir le mois
          </Link>
        )}
      </div>

      {error && <p className="error-message">{error}</p>}
      {success && <p className="success-message">{success}</p>}

      {loading ? (
        <div className="loading-spinner" />
      ) : !activeMonth ? (
        <div className="empty-message">
          Aucun mois actif.{' '}
          <Link to="/months/new" className="link-accent">Créer un mois</Link>
        </div>
      ) : (
        <ExpenseForm onSave={handleSave} isLoading={isSaving} />
      )}
    </div>
  );
}
