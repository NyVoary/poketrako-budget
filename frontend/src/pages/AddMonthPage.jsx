import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MonthForm from '../components/months/MonthForm';
import { monthsService } from '../services/months';

export default function AddMonthPage() {
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleCreate(data) {
    setIsSaving(true);
    setError('');
    try {
      await monthsService.create(data);
      navigate('/months');
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de la création.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="add-page">
      <div className="page-header">
        <h1>Nouveau mois</h1>
        <Link to="/months" className="btn btn-secondary">Retour</Link>
      </div>

      {error && <p className="error-message">{error}</p>}

      <MonthForm onSave={handleCreate} isLoading={isSaving} />
    </div>
  );
}
