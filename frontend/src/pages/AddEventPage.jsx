import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import EventForm from '../components/events/EventForm';
import { categoriesService } from '../services/categories';
import { eventsService } from '../services/events';
import { goalsService } from '../services/goals';

export default function AddEventPage() {
  const navigate = useNavigate();
  const [goals, setGoals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    goalsService.list().then(data => setGoals(data.data)).catch(() => {});
    categoriesService.list().then(data => setCategories(data.data)).catch(() => {});
  }, []);

  async function handleCreate(data) {
    setIsSaving(true);
    setError('');
    try {
      await eventsService.create(data);
      navigate('/events');
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de la création.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="add-page">
      <div className="page-header">
        <h1>Nouvel événement</h1>
        <Link to="/events" className="btn btn-secondary">Retour</Link>
      </div>

      {error && <p className="error-message">{error}</p>}

      <EventForm
        onSave={handleCreate}
        isLoading={isSaving}
        goals={goals}
        categories={categories}
      />
    </div>
  );
}
