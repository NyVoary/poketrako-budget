import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { monthsService } from '../services/months';
import './MonthDetailPage.css';

const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 2 });
}

export default function MonthDetailPage() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [month,      setMonth]      = useState(null);
  const [isEditing,  setIsEditing]  = useState(false);
  const [newRevenue, setNewRevenue] = useState('');
  const [error,      setError]      = useState('');

  useEffect(() => {
    monthsService.show(id)
      .then(data => {
        setMonth(data.data);
        setNewRevenue(data.data.revenue);
      })
      .catch(() => setError('Impossible de charger ce mois.'));
  }, [id]);

  async function handleUpdateRevenue(e) {
    e.preventDefault();
    try {
      const res = await monthsService.update(id, { revenue: Number(newRevenue) });
      setMonth(res.data);
      setIsEditing(false);
    } catch {
      setError('Erreur lors de la mise à jour.');
    }
  }

  if (error) {
    return (
      <div className="month-detail-page">
        <p className="error-message">{error}</p>
        <button className="btn" onClick={() => navigate('/months')}>Retour</button>
      </div>
    );
  }

  if (!month) {
    return <div className="month-detail-page"><p>Chargement...</p></div>;
  }

  return (
    <div className="month-detail-page">
      <div className="month-detail-header">
        <div>
          <h1>{MONTH_NAMES[month.month - 1]} {month.year}</h1>
          {month.status === 'active'
            ? <span className="badge badge-active">Actif</span>
            : <span className="badge badge-closed">Clôturé</span>
          }
        </div>
        <span>
          <button onClick={() => navigate('/months')}>Mes mois</button>{' '}
          <button onClick={() => navigate('/')}>Accueil</button>{' '}
          <button onClick={logout}>Déconnexion</button>
        </span>
      </div>

      <div className="month-detail-stats">
        <div className="stat-card">
          <span className="stat-label">Revenu</span>
          {isEditing ? (
            <form onSubmit={handleUpdateRevenue} className="inline-edit">
              <input
                type="number"
                min="0"
                step="0.01"
                value={newRevenue}
                onChange={e => setNewRevenue(e.target.value)}
                required
              />
              <button type="submit" className="btn btn-sm btn-primary">OK</button>
              <button type="button" className="btn btn-sm" onClick={() => setIsEditing(false)}>Annuler</button>
            </form>
          ) : (
            <span className="stat-value">
              {formatMoney(month.revenue)} Ar
              <button className="btn btn-sm" onClick={() => setIsEditing(true)}>Modifier</button>
            </span>
          )}
        </div>

        <div className="stat-card">
          <span className="stat-label">Solde restant</span>
          <span className={`stat-value ${Number(month.balance) < 0 ? 'negative' : ''}`}>
            {formatMoney(month.balance)} Ar
          </span>
        </div>
      </div>

      <section className="month-detail-transactions">
        <h2>Transactions</h2>
        <p className="empty-message">Les transactions seront disponibles au Sprint 4.</p>
      </section>
    </div>
  );
}
