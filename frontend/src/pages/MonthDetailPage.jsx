import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ExpenseForm from '../components/transactions/ExpenseForm';
import IncomeForm from '../components/transactions/IncomeForm';
import SettleForm from '../components/transactions/SettleForm';
import TransactionCalendar from '../components/transactions/TransactionCalendar';
import TransactionList from '../components/transactions/TransactionList';
import FixedChargesChecklist from '../components/months/FixedChargesChecklist';
import GoalSavingsSection from '../components/months/GoalSavingsSection';
import EventReservationsSection from '../components/months/EventReservationsSection';
import PreviousDebtsSection from '../components/months/PreviousDebtsSection';
import ExportButton from '../components/common/ExportButton';
import { exportsService } from '../services/exports';
import { monthsService } from '../services/months';
import { transactionsService } from '../services/transactions';
import { dashboardService } from '../services/dashboard';
import { goalsService } from '../services/goals';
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
  const [fixedCharges, setFixedCharges] = useState([]);
  const [goals,        setGoals]        = useState([]);
  const [forecasts,    setForecasts]    = useState([]);
  const [view,         setView]         = useState('calendar');
  const [selectedDate, setSelectedDate] = useState(null);
  const [showForm,     setShowForm]     = useState(null);
  const [editing,      setEditing]      = useState(null);
  const [isEditingRev, setIsEditingRev] = useState(false);
  const [newRevenue,   setNewRevenue]   = useState('');
  const [settling,     setSettling]     = useState(null);
  const [isSaving,     setIsSaving]     = useState(false);
  const [error,        setError]        = useState('');
  const [viewingTransaction, setViewingTransaction] = useState(null);
  const [showRevenueDetail, setShowRevenueDetail] = useState(false);

  useEffect(() => {
    loadMonth();
    loadTransactions();
    loadFixedCharges();
    loadGoals();
    loadForecasts();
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

  function loadFixedCharges() {
    monthsService.fixedCharges(id)
      .then(data => setFixedCharges(data.data))
      .catch(() => {});
  }

  function loadGoals() {
    goalsService.list()
      .then(data => setGoals((data.data || []).filter(g => g.status === 'active' && g.monthly_recommendation > 0)))
      .catch(() => {});
  }

  function loadForecasts() {
    dashboardService.currentMonth()
      .then(data => setForecasts(data.event_forecasts || []))
      .catch(() => {});
  }

  function reloadAll() {
    loadMonth();
    loadTransactions();
    loadFixedCharges();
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

  async function handleToggleCharge(chargeId, shouldPay) {
    try {
      if (shouldPay) {
        await monthsService.payCharge(id, chargeId);
      } else {
        await monthsService.unpayCharge(id, chargeId);
      }
      reloadAll();
    } catch (err) {
      setError(err.data?.message || 'Erreur lors du changement de statut.');
    }
  }

  async function handleFundGoal(goalId, amount) {
    try {
      await goalsService.addFunds(goalId, amount);
      reloadAll();
      loadGoals();
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de l\'épargne.');
    }
  }

  async function handleSetAsideEvent(forecast) {
    const today = new Date().toISOString().split('T')[0];
    try {
      await transactionsService.create(id, {
        type: 'expense',
        amount: forecast.monthly_reservation,
        category_id: forecast.category?.id || null,
        event_id: forecast.id,
        description: `Réservation : ${forecast.name}`,
        date: today,
      });
      reloadAll();
      loadForecasts();
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de la réservation.');
    }
  }

  async function handleSettleDebt(debt) {
    const today = new Date().toISOString().split('T')[0];
    try {
      if (debt.debt_type === 'fixed_charge') {
        // Charge fixe impayée : créer une dépense dans le mois courant
        await transactionsService.create(id, {
          type: 'expense',
          amount: debt.remaining_amount,
          category_id: debt.category?.id || null,
          description: debt.description,
          date: today,
        });
        // Marquer la charge fixe comme payée dans son mois d'origine
        await monthsService.payCharge(debt.month_id, debt.id);
      } else {
        // Imprévu non réglé : créer une dépense + marquer comme settled
        await transactionsService.create(id, {
          type: 'expense',
          amount: debt.remaining_amount,
          category_id: debt.category?.id || null,
          description: debt.description,
          date: today,
        });
        await transactionsService.settle(debt.month_id, debt.id, debt.remaining_amount);
      }

      reloadAll();
    } catch (err) {
      setError(err.data?.message || 'Erreur lors du règlement de la dette.');
    }
  }

  async function handleIgnoreDebt(debt) {
    try {
      if (debt.debt_type === 'fixed_charge') {
        await monthsService.ignoreCharge(debt.month_id, debt.id);
      } else {
        await transactionsService.ignore(debt.month_id, debt.id);
      }
      reloadAll();
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de l\'ignorement de la dette.');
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

  // Compute unpaid charges total
  const unpaidChargesTotal = fixedCharges
    .filter(c => !c.is_paid)
    .reduce((sum, c) => sum + Number(c.amount), 0);

  // Compute unfunded event reservations
  const fundedEventIds = transactions.filter(t => t.type === 'expense' && t.event_id).map(t => t.event_id);
  const unfundedEventsTotal = forecasts
    .filter(f => !fundedEventIds.includes(f.id))
    .reduce((sum, f) => sum + Number(f.monthly_reservation || 0), 0);

  // Compute unfunded goals
  const fundedGoalNames = transactions
    .filter(t => t.type === 'expense' && t.description?.startsWith('Épargne :'))
    .map(t => t.description.replace('Épargne :', '').trim());
  const unfundedGoalsTotal = goals
    .filter(g => !fundedGoalNames.includes(g.name))
    .reduce((sum, g) => sum + Number(g.monthly_recommendation || 0), 0);

  const availableBalance = Number(month?.balance || 0) - unpaidChargesTotal - unfundedEventsTotal - unfundedGoalsTotal;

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
  const hasObligations = unpaidChargesTotal > 0 || unfundedEventsTotal > 0 || unfundedGoalsTotal > 0;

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
          {!isClosed && (
            <>
              <button
                className={`btn btn-sm btn-primary ${showForm === 'expense' && !editing ? 'active' : ''}`}
                onClick={() => { setEditing(null); setShowForm(showForm === 'expense' ? null : 'expense'); }}
              >
                <i className="fas fa-minus-circle" /> Dépense
              </button>
              <button
                className={`btn btn-sm btn-primary ${showForm === 'income' && !editing ? 'active' : ''}`}
                onClick={() => { setEditing(null); setShowForm(showForm === 'income' ? null : 'income'); }}
              >
                <i className="fas fa-plus-circle" /> Revenu
              </button>
            </>
          )}
          <ExportButton onClick={() => exportsService.etatDeCaisse(id)} label="Export état de caisse" />
          <ExportButton onClick={() => exportsService.depensesMensuelles(id)} label="Export dépenses" />
          <button className="btn btn-sm" onClick={() => navigate('/calendar')}>Calendrier</button>
        </span>
      </div>

      {error && <p className="error-message">{error}</p>}

      {/* Stats */}
      <div className={`month-detail-stats ${hasObligations && !isClosed ? 'month-detail-stats--5' : ''}`}>
        <div className="stat-card stat-card--clickable" onClick={() => !isEditingRev && setShowRevenueDetail(!showRevenueDetail)}>
          <span className="stat-label">
            Revenu
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: 4, opacity: 0.5 }}>
              <polyline points={showRevenueDetail ? '18 15 12 9 6 15' : '6 9 12 15 18 9'} />
            </svg>
          </span>
          {isEditingRev && !isClosed ? (
            <form onSubmit={handleUpdateRevenue} className="inline-edit" onClick={e => e.stopPropagation()}>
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
              {!isClosed && <button className="btn btn-sm" onClick={(e) => { e.stopPropagation(); setIsEditingRev(true); }}>Modifier</button>}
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

        {hasObligations && !isClosed && (
          <div className="stat-card stat-card--available">
            <span className="stat-label">Solde disponible</span>
            <span className={`stat-value ${availableBalance < 0 ? 'negative' : 'reserved'}`}>
              {formatMoney(availableBalance)} Ar
            </span>
          </div>
        )}
      </div>

      {/* Revenue Detail Panel */}
      {showRevenueDetail && month.revenue_details && (
        <section className="revenue-detail-section">
          <div className="revenue-detail-header">
            <h2 className="section-title">Détail des revenus</h2>
            <button className="btn btn-sm" onClick={() => setShowRevenueDetail(false)}>Fermer</button>
          </div>

          <div className="revenue-detail-list">
            <div className="revenue-detail-item">
              <span className="revenue-detail-label">Revenu de base</span>
              <span className="revenue-detail-amount income">
                {formatMoney(month.revenue_details.base_revenue)} Ar
              </span>
            </div>

            {month.revenue_details.carry_forward.length > 0 && (
              <>
                <div className="revenue-detail-divider" />
                <h3 className="revenue-detail-subtitle">Report du mois précédent</h3>
                {month.revenue_details.carry_forward.map(item => (
                  <div key={item.id} className="revenue-detail-item">
                    <div className="revenue-detail-info">
                      <span className="revenue-detail-label">{item.description}</span>
                      {item.date && <span className="revenue-detail-date">{new Date(item.date + 'T00:00:00').toLocaleDateString('fr-FR')}</span>}
                    </div>
                    <span className="revenue-detail-amount income">
                      +{formatMoney(item.amount)} Ar
                    </span>
                  </div>
                ))}
              </>
            )}

            {month.revenue_details.exceptional_incomes.length > 0 && (
              <>
                <div className="revenue-detail-divider" />
                <h3 className="revenue-detail-subtitle">Revenus exceptionnels</h3>
                {month.revenue_details.exceptional_incomes.map(item => (
                  <div key={item.id} className="revenue-detail-item">
                    <div className="revenue-detail-info">
                      <span className="revenue-detail-label">{item.description || 'Revenu'}</span>
                      <div className="revenue-detail-meta">
                        {item.category && <span className="badge badge-category">{item.category.name}</span>}
                        {item.date && <span className="revenue-detail-date">{new Date(item.date + 'T00:00:00').toLocaleDateString('fr-FR')}</span>}
                      </div>
                    </div>
                    <span className="revenue-detail-amount income">
                      +{formatMoney(item.amount)} Ar
                    </span>
                  </div>
                ))}
              </>
            )}

            <div className="revenue-detail-divider" />
            <div className="revenue-detail-item revenue-detail-total">
              <span className="revenue-detail-label">Total des revenus</span>
              <span className="revenue-detail-amount income">
                {formatMoney(
                  Number(month.revenue_details.base_revenue)
                  + month.revenue_details.carry_forward.reduce((sum, i) => sum + Number(i.amount), 0)
                  + month.revenue_details.exceptional_incomes.reduce((sum, i) => sum + Number(i.amount), 0)
                )} Ar
              </span>
            </div>
          </div>
        </section>
      )}

      {/* Fixed Charges Checklist */}
      {fixedCharges.length > 0 && (
        <FixedChargesChecklist
          charges={fixedCharges}
          onToggle={handleToggleCharge}
          isActive={!isClosed}
        />
      )}

      {/* Previous Debts Section */}
      <PreviousDebtsSection
        debts={month?.previous_debts}
        onSettle={handleSettleDebt}
        onIgnore={handleIgnoreDebt}
        isActive={!isClosed}
      />

      {/* Event Reservations */}
      {!isClosed && forecasts.length > 0 && (
        <EventReservationsSection
          forecasts={forecasts}
          monthTransactions={transactions}
          onSetAside={handleSetAsideEvent}
          isActive={!isClosed}
        />
      )}

      {/* Goal Savings */}
      {!isClosed && goals.length > 0 && (
        <GoalSavingsSection
          goals={goals}
          monthTransactions={transactions}
          onFund={handleFundGoal}
          isActive={!isClosed}
        />
      )}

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
                  onView={setViewingTransaction}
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
            onView={setViewingTransaction}
          />
        </section>
      )}

      {viewingTransaction && (
        <section className="month-detail-day">
          <div className="month-day-header">
            <h2 className="section-title">Détail de la transaction</h2>
            <button className="btn btn-sm" onClick={() => setViewingTransaction(null)}>Fermer</button>
          </div>
          <div className="transaction-detail-panel">
            <div className="transaction-detail-grid">
              <div className="detail-row">
                <span className="detail-label">Date</span>
                <span className="detail-value">{formatDateFull(viewingTransaction.date)}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Type</span>
                <span className={`detail-value ${viewingTransaction.type === 'expense' ? 'text-error' : 'text-success'}`}>
                  {viewingTransaction.type === 'expense' ? 'Dépense' : 'Revenu'}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Montant</span>
                <span className={`detail-value font-bold ${viewingTransaction.type === 'expense' ? 'text-error' : 'text-success'}`}>
                  {viewingTransaction.type === 'expense' ? '-' : '+'}{formatMoney(viewingTransaction.amount)} Ar
                </span>
              </div>
              {viewingTransaction.category && (
                <div className="detail-row">
                  <span className="detail-label">Catégorie</span>
                  <span className="detail-value">{viewingTransaction.category.name}</span>
                </div>
              )}
              {viewingTransaction.description && (
                <div className="detail-row">
                  <span className="detail-label">Description</span>
                  <span className="detail-value">{viewingTransaction.description}</span>
                </div>
              )}
              <div className="detail-row">
                <span className="detail-label">Statut</span>
                <span className="detail-value">
                  {viewingTransaction.is_unexpected && !viewingTransaction.is_settled ? (
                    <span className="badge badge-warning">
                      Imprévu - {formatMoney(viewingTransaction.remaining_amount)} Ar
                    </span>
                  ) : viewingTransaction.is_unexpected && viewingTransaction.is_settled ? (
                    <span className="badge badge-active">Réglé</span>
                  ) : (
                    <span className="badge badge-primary">Normal</span>
                  )}
                </span>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
