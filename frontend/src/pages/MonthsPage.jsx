import { useEffect, useState } from 'react';
import MonthForm from '../components/months/MonthForm';
import MonthList from '../components/months/MonthList';
import { monthsService } from '../services/months';
import './MonthsPage.css';

export default function MonthsPage() {

  const [months,   setMonths]   = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error,    setError]    = useState('');

  useEffect(() => {
    monthsService.list()
      .then(data => setMonths(data.data))
      .catch(() => setError('Impossible de charger les mois.'));
  }, []);

  async function handleCreate(data) {
    setIsSaving(true);
    setError('');
    try {
      const res = await monthsService.create(data);
      // Le nouveau mois est actif, les anciens passent à "closed"
      setMonths(prev => [
        res.data,
        ...prev.map(m => m.status === 'active' ? { ...m, status: 'closed' } : m),
      ]);
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de la création.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Supprimer ce mois ?')) return;
    try {
      await monthsService.delete(id);
      setMonths(prev => prev.filter(m => m.id !== id));
    } catch {
      setError('Erreur lors de la suppression.');
    }
  }

  return (
    <div className="months-page">
      <div className="months-header">
        <h1>Mes mois</h1>
      </div>

      {error && <p className="error-message">{error}</p>}

      <section className="months-new">
        <h2>Nouveau mois</h2>
        <MonthForm onSave={handleCreate} isLoading={isSaving} />
      </section>

      <MonthList months={months} onDelete={handleDelete} />
    </div>
  );
}
