import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import GoalForm from '../components/goals/GoalForm';
import { goalsService } from '../services/goals';

export default function AddGoalPage() {
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleCreate(data) {
    setIsSaving(true);
    setError('');
    try {
      await goalsService.create(data);
      navigate('/goals');
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de la création.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="add-page">
      <div className="page-header">
        <h1>Nouvel objectif</h1>
        <Link to="/goals" className="btn btn-secondary">Retour</Link>
      </div>

      {error && <p className="error-message">{error}</p>}

      <GoalForm onSave={handleCreate} isLoading={isSaving} />
    </div>
  );
}
