import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FundGoalForm from '../components/goals/FundGoalForm';
import GoalCard from '../components/goals/GoalCard';
import GoalForm from '../components/goals/GoalForm';
import { useAuth } from '../hooks/useAuth';
import { goalsService } from '../services/goals';
import './GoalsPage.css';

export default function GoalsPage() {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();

  const [goals,    setGoals]    = useState([]);
  const [editing,  setEditing]  = useState(null);
  const [funding,  setFunding]  = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error,    setError]    = useState('');

  useEffect(() => {
    goalsService.list()
      .then(data => setGoals(data.data))
      .catch(() => setError('Impossible de charger les objectifs.'));
  }, []);

  async function handleCreate(data) {
    setIsSaving(true); setError('');
    try {
      const res = await goalsService.create(data);
      setGoals(prev => [...prev, res.data]);
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de la création.');
    } finally { setIsSaving(false); }
  }

  async function handleUpdate(data) {
    if (!editing) return;
    setIsSaving(true); setError('');
    try {
      const res = await goalsService.update(editing.id, data);
      setGoals(prev => prev.map(g => g.id === editing.id ? res.data : g));
      setEditing(null);
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de la modification.');
    } finally { setIsSaving(false); }
  }

  async function handleDelete(id) {
    if (!confirm('Supprimer cet objectif ?')) return;
    try {
      await goalsService.delete(id);
      setGoals(prev => prev.filter(g => g.id !== id));
    } catch { setError('Erreur lors de la suppression.'); }
  }

  async function handleFund(id, amount) {
    setIsSaving(true); setError('');
    try {
      const res = await goalsService.addFunds(id, amount);
      setGoals(prev => prev.map(g => g.id === id ? res.data : g));
      setFunding(null);
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de l\'alimentation.');
    } finally { setIsSaving(false); }
  }

  const activeGoals    = goals.filter(g => g.status === 'active');
  const completedGoals = goals.filter(g => g.status === 'completed');
  const totalSaved     = goals.reduce((sum, g) => sum + Number(g.current_amount), 0);

  return (
    <div className="goals-page">
      <div className="goals-header">
        <h1>Objectifs d'épargne</h1>
        <span>
          {user?.name} —{' '}
          <button onClick={logout}>Déconnexion</button>{' '}
          <button onClick={() => navigate('/')}>Accueil</button>
        </span>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="goals-summary">
        <p>Total épargné : <strong>{totalSaved.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} Ar</strong></p>
        <p>{activeGoals.length} objectif(s) actif(s) — {completedGoals.length} atteint(s)</p>
      </div>

      {funding && (
        <section className="goals-fund-section">
          <FundGoalForm
            goal={funding}
            onFund={handleFund}
            onCancel={() => setFunding(null)}
            isLoading={isSaving}
          />
        </section>
      )}

      <section className="goals-form-section">
        <h2>{editing ? 'Modifier l\'objectif' : 'Nouvel objectif'}</h2>
        <GoalForm
          onSave={editing ? handleUpdate : handleCreate}
          isLoading={isSaving}
          editing={editing}
          onCancelEdit={() => setEditing(null)}
        />
      </section>

      {activeGoals.length > 0 && (
        <section className="goals-list-section">
          <h2>Objectifs actifs ({activeGoals.length})</h2>
          {activeGoals.map(g => (
            <GoalCard
              key={g.id}
              goal={g}
              onEdit={setEditing}
              onDelete={handleDelete}
              onFund={setFunding}
            />
          ))}
        </section>
      )}

      {completedGoals.length > 0 && (
        <section className="goals-list-section">
          <h2>Objectifs atteints ({completedGoals.length})</h2>
          {completedGoals.map(g => (
            <GoalCard
              key={g.id}
              goal={g}
              onEdit={setEditing}
              onDelete={handleDelete}
              onFund={setFunding}
            />
          ))}
        </section>
      )}

      {goals.length === 0 && (
        <p className="empty-message">Aucun objectif d'épargne. Créez-en un ci-dessus.</p>
      )}
    </div>
  );
}
