import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ExpenseForm from '../components/transactions/ExpenseForm';
import TransactionList from '../components/transactions/TransactionList';
import { eventsService } from '../services/events';
import { transactionsService } from '../services/transactions';
import { dashboardService } from '../services/dashboard';
import '../assets/css/EventDetailPage.css';

function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 0 });
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

const STATUS_LABELS = {
  upcoming:    'À venir',
  in_progress: 'En cours',
  completed:   'Terminé',
};

export default function EventDetailPage() {
  const { id }   = useParams();
  const navigate = useNavigate();

  const [event,       setEvent]       = useState(null);
  const [activeMonth, setActiveMonth] = useState(null);
  const [showForm,    setShowForm]    = useState(false);
  const [editing,     setEditing]     = useState(null);
  const [isSaving,    setIsSaving]    = useState(false);
  const [error,       setError]       = useState('');

  useEffect(() => {
    loadEvent();
    loadActiveMonth();
  }, [id]);

  function loadEvent() {
    eventsService.show(id)
      .then(data => setEvent(data.data))
      .catch(() => setError('Impossible de charger cet événement.'));
  }

  function loadActiveMonth() {
    dashboardService.currentMonth()
      .then(data => setActiveMonth(data.month))
      .catch(() => {});
  }

  async function handleCreateExpense(data) {
    if (!activeMonth) return;
    setIsSaving(true);
    setError('');
    try {
      await transactionsService.create(activeMonth.id, data);
      setShowForm(false);
      loadEvent();
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de l\'ajout.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleUpdateExpense(data) {
    if (!editing) return;
    setIsSaving(true);
    setError('');
    try {
      await transactionsService.update(editing.month_id, editing.id, data);
      setEditing(null);
      setShowForm(false);
      loadEvent();
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de la modification.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteExpense(transactionId) {
    if (!confirm('Supprimer cette dépense ?')) return;
    const tx = event.transactions.find(t => t.id === transactionId);
    if (!tx) return;
    try {
      await transactionsService.delete(tx.month_id, transactionId);
      loadEvent();
    } catch {
      setError('Erreur lors de la suppression.');
    }
  }

  async function handleComplete() {
    if (!confirm('Marquer cet événement comme terminé ? Les sommes réservées seront libérées.')) return;
    try {
      const data = await eventsService.complete(id);
      setEvent(data.data);
    } catch {
      setError('Erreur lors de la finalisation.');
    }
  }

  function handleEdit(transaction) {
    setEditing(transaction);
    setShowForm(true);
  }

  function handleCancelEdit() {
    setEditing(null);
    setShowForm(false);
  }

  if (error && !event) {
    return (
      <div className="event-detail-page">
        <p className="error-message">{error}</p>
        <button className="btn" onClick={() => navigate('/events')}>Retour</button>
      </div>
    );
  }

  if (!event) {
    return <div className="event-detail-page"><div className="loading-spinner" /></div>;
  }

  const budget     = Number(event.estimated_budget) || 0;
  const spent      = Number(event.actual_spent) || 0;
  const remaining  = budget - spent;
  const percentage = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
  const isCompleted = event.status === 'completed';
  const transactions = event.transactions || [];

  return (
    <div className="event-detail-page">
      {/* Header */}
      <div className="page-header">
        <div className="event-detail-header-info">
          <h1>{event.name}</h1>
          <span className={`badge-${event.status === 'in_progress' ? 'in-progress' : event.status}`}>
            {STATUS_LABELS[event.status] || event.status}
          </span>
        </div>
        <button className="btn btn-sm" onClick={() => navigate('/events')}>Retour</button>
      </div>

      {error && <p className="error-message">{error}</p>}

      {/* Stats */}
      <div className="event-detail-stats">
        <div className="stat-card">
          <span className="stat-label">Budget estimé</span>
          <span className="stat-value">{budget > 0 ? `${formatMoney(budget)} Ar` : '—'}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Dépensé</span>
          <span className="stat-value expense">{formatMoney(spent)} Ar</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Restant</span>
          <span className={`stat-value ${remaining < 0 ? 'negative' : ''}`}>
            {budget > 0 ? `${formatMoney(remaining)} Ar` : '—'}
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Dépenses</span>
          <span className="stat-value">{transactions.filter(t => t.type === 'expense').length}</span>
        </div>
      </div>

      {/* Progress bar */}
      {budget > 0 && (
        <div className="event-detail-progress">
          <h3>Progression du budget - {percentage}%</h3>
          <div className="progress-bar-track">
            <div
              className={`progress-bar-fill ${percentage >= 100 ? 'over-budget' : ''}`}
              style={{ width: `${percentage}%` }}
            />
          </div>
          <div className="progress-labels">
            <span>{formatMoney(spent)} Ar dépensé</span>
            <span>{formatMoney(budget)} Ar budget</span>
          </div>
        </div>
      )}

      {/* Event info */}
      <div className="event-detail-info">
        {event.description && (
          <div className="event-info-item">
            <span className="event-info-label">Description</span>
            <span className="event-info-value">{event.description}</span>
          </div>
        )}
        <div className="event-info-item">
          <span className="event-info-label">Début</span>
          <span className="event-info-value">{formatDate(event.start_date)}</span>
        </div>
        <div className="event-info-item">
          <span className="event-info-label">Fin</span>
          <span className="event-info-value">{formatDate(event.end_date)}</span>
        </div>
        {event.category && (
          <div className="event-info-item">
            <span className="event-info-label">Catégorie</span>
            <span className="event-info-value">{event.category.name}</span>
          </div>
        )}
        {event.goal && (
          <div className="event-info-item">
            <span className="event-info-label">Objectif lié</span>
            <span className="event-info-value">{event.goal.name}</span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="event-detail-actions-row">
        <div className="event-detail-actions-left">
          {!isCompleted && activeMonth && (
            <button
              className={`btn btn-sm ${showForm && !editing ? 'btn-primary' : ''}`}
              onClick={() => { setEditing(null); setShowForm(!showForm); }}
            >
              + Dépense
            </button>
          )}
        </div>
        <div className="event-detail-actions-right">
          {!isCompleted && (
            <button className="btn btn-sm btn-primary" onClick={handleComplete}>
              Marquer terminé
            </button>
          )}
        </div>
      </div>

      {!activeMonth && !isCompleted && (
        <p className="warning-message">Aucun mois actif. Créez un mois pour pouvoir ajouter des dépenses.</p>
      )}

      {/* Inline form */}
      {showForm && (
        <section className="event-detail-form-section">
          <h2>{editing ? 'Modifier la dépense' : 'Nouvelle dépense'}</h2>
          <ExpenseForm
            onSave={editing ? handleUpdateExpense : handleCreateExpense}
            isLoading={isSaving}
            editing={editing}
            onCancelEdit={handleCancelEdit}
            defaultEventId={event.id}
            defaultCategoryId={event.category?.id}
          />
        </section>
      )}

      {/* Transaction list */}
      <section className="event-detail-transactions">
        <h2>Dépenses liées ({transactions.length})</h2>
        <TransactionList
          transactions={transactions}
          onEdit={isCompleted ? null : handleEdit}
          onDelete={isCompleted ? null : handleDeleteExpense}
        />
      </section>
    </div>
  );
}
