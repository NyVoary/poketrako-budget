import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ExpenseForm from '../components/transactions/ExpenseForm';
import IncomeForm from '../components/transactions/IncomeForm';
import SettleForm from '../components/transactions/SettleForm';
import TransactionList from '../components/transactions/TransactionList';
import { useAuth } from '../hooks/useAuth';
import ExportButton from '../components/common/ExportButton';
import { exportsService } from '../services/exports';
import { monthsService } from '../services/months';
import { transactionsService } from '../services/transactions';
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

  const [month,        setMonth]        = useState(null);
  const [transactions, setTransactions] = useState([]);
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

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const totalIncomes = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  if (error && !month) {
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

  // Quand on édite, on affiche le bon formulaire selon le type
  const editingExpense = editing?.type === 'expense' ? editing : null;
  const editingIncome  = editing?.type === 'income'  ? editing : null;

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
          <ExportButton onClick={() => exportsService.etatDeCaisse(id)} label="Export état de caisse" />
          {' '}
          <ExportButton onClick={() => exportsService.depensesMensuelles(id)} label="Export dépenses" />
          {' '}
          <button onClick={() => navigate('/months')}>Mes mois</button>{' '}
          <button onClick={() => navigate('/')}>Accueil</button>{' '}
          <button onClick={logout}>Déconnexion</button>
        </span>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="month-detail-stats">
        <div className="stat-card">
          <span className="stat-label">Revenu</span>
          {isEditingRev ? (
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
              <button className="btn btn-sm" onClick={() => setIsEditingRev(true)}>Modifier</button>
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

      <section className="month-detail-transactions">
        <h2>{editingExpense ? 'Modifier la dépense' : 'Ajouter une dépense'}</h2>
        <ExpenseForm
          onSave={editingExpense ? handleUpdateTransaction : handleCreateTransaction}
          isLoading={isSaving}
          editing={editingExpense}
          onCancelEdit={() => setEditing(null)}
        />
      </section>

      <section className="month-detail-transactions">
        <h2>{editingIncome ? 'Modifier le revenu' : 'Ajouter un revenu'}</h2>
        <IncomeForm
          onSave={editingIncome ? handleUpdateTransaction : handleCreateTransaction}
          isLoading={isSaving}
          editing={editingIncome}
          onCancelEdit={() => setEditing(null)}
        />
      </section>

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

      <section className="month-detail-transactions">
        <h2>Transactions ({transactions.length})</h2>
        <TransactionList
          transactions={transactions}
          onEdit={setEditing}
          onDelete={handleDeleteTransaction}
          onSettle={setSettling}
        />
      </section>
    </div>
  );
}
