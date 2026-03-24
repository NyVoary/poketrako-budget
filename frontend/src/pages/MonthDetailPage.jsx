import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ExpenseForm from '../components/transactions/ExpenseForm';
import IncomeForm from '../components/transactions/IncomeForm';
import SettleForm from '../components/transactions/SettleForm';
import TransactionCalendar from '../components/transactions/TransactionCalendar';
import TransactionList from '../components/transactions/TransactionList';
import ExportButton from '../components/common/ExportButton';
import { exportsService } from '../services/exports';
import { monthsService } from '../services/months';
import { transactionsService } from '../services/transactions';
import '../assets/css/MonthDetailPage.css';

const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 2 });
}

function formatDateFull(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
}

export default function MonthDetailPage() {
  const { id }   = useParams();
  const navigate = useNavigate();

  const [month,        setMonth]        = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [view,         setView]         = useState('calendar');
  const [selectedDate, setSelectedDate] = useState(null);
  const [showForm,     setShowForm]     = useState(null); // null | 'expense' | 'income'
  const [editing,      setEditing]      = useState(null);
  const [isEditingRev, setIsEditingRev] = useState(false);
  const [newRevenue,   setNewRevenue]   = useState('');
  const [settling,     setSettling]     = useState(null);
  const [isSaving,     setIsSaving]     = useState(false);
  const [error,        setError]        = useState('');

  useEffect(() => {
    loadMonth();
    loadTransactions();
  }, [id]);

  function loadMonth() {
    monthsService.show(id)
      .then(data => {
        setMonth(data.data);
        setNewRevenue(data.data.revenue);
      })
      .catch(() => setError('Impossible de charger ce mois.'));
  }

  function loadTransactions() {
    transactionsService.list(id)
      .then(data => setTransactions(data.data))
      .catch(() => {});
  }

  async function handleUpdateRevenue(e) {
    e.preventDefault();
    try {
      const res = await monthsService.update(id, { revenue: Number(newRevenue) });
      setMonth(res.data);
      setIsEditingRev(false);
    } catch {
      setError('Erreur lors de la mise à jour du revenu.');
    }
  }

  async function handleCreateTransaction(data) {
    setIsSaving(true);
    setError('');
    try {
      const res = await transactionsService.create(id, data);
      setTransactions(prev => [res.data, ...prev]);
      setShowForm(null);
      loadMonth();
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de l\'ajout.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleUpdateTransaction(data) {
    if (!editing) return;
    setIsSaving(true);
    setError('');
    try {
      const res = await transactionsService.update(id, editing.id, data);
      setTransactions(prev => prev.map(t => t.id === editing.id ? res.data : t));
      setEditing(null);
      loadMonth();
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de la modification.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteTransaction(transactionId) {
    if (!confirm('Supprimer cette transaction ?')) return;
    try {
      await transactionsService.delete(id, transactionId);
      setTransactions(prev => prev.filter(t => t.id !== transactionId));
      loadMonth();
    } catch {
      setError('Erreur lors de la suppression.');
    }
  }

  async function handleSettle(transactionId, amount) {
    setIsSaving(true);
    setError('');
    try {
      const res = await transactionsService.settle(id, transactionId, amount);
      setTransactions(prev => prev.map(t => t.id === transactionId ? res.data : t));
      setSettling(null);
      loadMonth();
    } catch (err) {
      setError(err.data?.message || 'Erreur lors du règlement.');
    } finally {
      setIsSaving(false);
    }
  }

  function handleEdit(transaction) {
    setEditing(transaction);
    setShowForm(transaction.type === 'expense' ? 'expense' : 'income');
  }

  function handleCancelEdit() {
    setEditing(null);
    setShowForm(null);
  }

  function handleDateClick(dateStr) {
    const dayTx = transactions.filter(t => t.date === dateStr);
    if (dayTx.length > 0) {
      setSelectedDate(dateStr);
    } else {
      setSelectedDate(selectedDate === dateStr ? null : dateStr);
    }
  }

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const totalIncomes = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const dayTransactions = selectedDate
    ? transactions.filter(t => t.date === selectedDate)
    : [];

  if (error && !month) {
    return (
      <div className="month-detail-page">
        <p className="error-message">{error}</p>
        <button className="btn" onClick={() => navigate('/months')}>Retour</button>
      </div>
    );
  }

  if (!month) {
    return <div className="month-detail-page"><div className="loading-spinner" /></div>;
  }

  const isClosed = month.status === 'closed';

  return (
    <div className="month-detail-page">
      <div className="page-header">
        <div>
          <h1>{MONTH_NAMES[month.month - 1]} {month.year}</h1>
          {month.status === 'active'
            ? <span className="badge badge-active">Actif</span>
            : <span className="badge badge-closed">Clôturé</span>
          }
        </div>
        <span className="month-detail-actions">
          <ExportButton onClick={() => exportsService.etatDeCaisse(id)} label="Export état de caisse" />
          <ExportButton onClick={() => exportsService.depensesMensuelles(id)} label="Export dépenses" />
          <button className="btn btn-sm" onClick={() => navigate('/months')}>Mes mois</button>
        </span>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="month-detail-stats">
        <div className="stat-card">
          <span className="stat-label">Revenu</span>
          {isEditingRev && !isClosed ? (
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
              <button type="button" className="btn btn-sm" onClick={() => setIsEditingRev(false)}>Annuler</button>
            </form>
          ) : (
            <span className="stat-value">
              {formatMoney(month.revenue)} Ar
              {!isClosed && <button className="btn btn-sm" onClick={() => setIsEditingRev(true)}>Modifier</button>}
            </span>
          )}
        </div>

        <div className="stat-card">
          <span className="stat-label">Dépenses</span>
          <span className="stat-value expense">{formatMoney(totalExpenses)} Ar</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Revenus additionnels</span>
          <span className="stat-value income">{formatMoney(totalIncomes)} Ar</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Solde restant</span>
          <span className={`stat-value ${Number(month.balance) < 0 ? 'negative' : ''}`}>
            {formatMoney(month.balance)} Ar
          </span>
        </div>
      </div>

      {/* View toggle + Add buttons */}
      <div className="month-view-toggle">
        <div className="month-view-toggle-left">
          <button
            className={`btn btn-sm ${view === 'calendar' ? 'btn-primary' : ''}`}
            onClick={() => { setView('calendar'); setSelectedDate(null); }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            Calendrier
          </button>
          <button
            className={`btn btn-sm ${view === 'list' ? 'btn-primary' : ''}`}
            onClick={() => { setView('list'); setSelectedDate(null); }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <line x1="3" y1="6" x2="3.01" y2="6" />
              <line x1="3" y1="12" x2="3.01" y2="12" />
              <line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
            Liste
          </button>
        </div>
        {!isClosed && (
          <div className="month-view-toggle-right">
            <button
              className={`btn btn-sm ${showForm === 'expense' && !editing ? 'btn-primary' : ''}`}
              onClick={() => { setEditing(null); setShowForm(showForm === 'expense' ? null : 'expense'); }}
            >
              + Dépense
            </button>
            <button
              className={`btn btn-sm ${showForm === 'income' && !editing ? 'btn-primary' : ''}`}
              onClick={() => { setEditing(null); setShowForm(showForm === 'income' ? null : 'income'); }}
            >
              + Revenu
            </button>
          </div>
        )}
      </div>

      {/* Inline form (add or edit) */}
      {showForm === 'expense' && (
        <section className="month-detail-form-section">
          <h2 className="section-title">{editing ? 'Modifier la dépense' : 'Nouvelle dépense'}</h2>
          <ExpenseForm
            onSave={editing ? handleUpdateTransaction : handleCreateTransaction}
            isLoading={isSaving}
            editing={editing?.type === 'expense' ? editing : null}
            onCancelEdit={handleCancelEdit}
          />
        </section>
      )}

      {showForm === 'income' && (
        <section className="month-detail-form-section">
          <h2 className="section-title">{editing ? 'Modifier le revenu' : 'Nouveau revenu'}</h2>
          <IncomeForm
            onSave={editing ? handleUpdateTransaction : handleCreateTransaction}
            isLoading={isSaving}
            editing={editing?.type === 'income' ? editing : null}
            onCancelEdit={handleCancelEdit}
          />
        </section>
      )}

      {settling && (
        <section className="month-detail-transactions">
          <SettleForm
            transaction={settling}
            onSettle={handleSettle}
            onCancel={() => setSettling(null)}
            isLoading={isSaving}
          />
        </section>
      )}

      {view === 'calendar' && (
        <>
          <section className="month-detail-calendar">
            <TransactionCalendar
              transactions={transactions}
              month={month}
              onDateClick={handleDateClick}
            />
          </section>

          {selectedDate && (
            <section className="month-detail-day">
              <div className="month-day-header">
                <h2 className="section-title">
                  {formatDateFull(selectedDate)}
                  <span className="month-day-count">{dayTransactions.length} transaction{dayTransactions.length !== 1 ? 's' : ''}</span>
                </h2>
                <button className="btn btn-sm" onClick={() => setSelectedDate(null)}>Fermer</button>
              </div>
              {dayTransactions.length > 0 ? (
                <TransactionList
                  transactions={dayTransactions}
                  onEdit={isClosed ? null : handleEdit}
                  onDelete={isClosed ? null : handleDeleteTransaction}
                  onSettle={isClosed ? null : setSettling}
                />
              ) : (
                <p className="empty-message">Aucune transaction ce jour.</p>
              )}
            </section>
          )}
        </>
      )}

      {view === 'list' && (
        <section className="month-detail-transactions">
          <h2 className="section-title">Transactions ({transactions.length})</h2>
          <TransactionList
            transactions={transactions}
            onEdit={isClosed ? null : handleEdit}
            onDelete={isClosed ? null : handleDeleteTransaction}
            onSettle={isClosed ? null : setSettling}
          />
        </section>
      )}
    </div>
  );
}
