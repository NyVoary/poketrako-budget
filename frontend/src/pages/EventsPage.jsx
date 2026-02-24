import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import EventCalendar from '../components/events/EventCalendar';
import EventForm from '../components/events/EventForm';
import EventList from '../components/events/EventList';
import { useAuth } from '../hooks/useAuth';
import { categoriesService } from '../services/categories';
import { eventsService } from '../services/events';
import { goalsService } from '../services/goals';
import './EventsPage.css';

export default function EventsPage() {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();

  const [events,     setEvents]     = useState([]);
  const [goals,      setGoals]      = useState([]);
  const [categories, setCategories] = useState([]);
  const [editing,    setEditing]    = useState(null);
  const [isSaving,   setIsSaving]   = useState(false);
  const [error,      setError]      = useState('');

  useEffect(() => {
    eventsService.list()
      .then(data => setEvents(data.data))
      .catch(() => setError('Impossible de charger les événements.'));
    goalsService.list()
      .then(data => setGoals(data.data))
      .catch(() => {});
    categoriesService.list()
      .then(data => setCategories(data.data))
      .catch(() => {});
  }, []);

  async function handleCreate(data) {
    setIsSaving(true); setError('');
    try {
      const res = await eventsService.create(data);
      setEvents(prev => [...prev, res.data]);
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de la création.');
    } finally { setIsSaving(false); }
  }

  async function handleUpdate(data) {
    if (!editing) return;
    setIsSaving(true); setError('');
    try {
      const res = await eventsService.update(editing.id, data);
      setEvents(prev => prev.map(e => e.id === editing.id ? res.data : e));
      setEditing(null);
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de la modification.');
    } finally { setIsSaving(false); }
  }

  async function handleDelete(id) {
    if (!confirm('Supprimer cet événement ?')) return;
    try {
      await eventsService.delete(id);
      setEvents(prev => prev.filter(e => e.id !== id));
    } catch { setError('Erreur lors de la suppression.'); }
  }

  return (
    <div className="events-page">
      <div className="events-header">
        <h1>Événements</h1>
        <span>
          {user?.name} —{' '}
          <button onClick={logout}>Déconnexion</button>{' '}
          <button onClick={() => navigate('/')}>Accueil</button>
        </span>
      </div>

      {error && <p className="error-message">{error}</p>}

      <section className="events-calendar-section">
        <EventCalendar events={events} onEventClick={setEditing} />
      </section>

      <section className="events-form-section">
        <h2>{editing ? 'Modifier l\'événement' : 'Nouvel événement'}</h2>
        <EventForm
          onSave={editing ? handleUpdate : handleCreate}
          isLoading={isSaving}
          editing={editing}
          onCancelEdit={() => setEditing(null)}
          goals={goals}
          categories={categories}
        />
      </section>

      <section className="events-list-section">
        <h2>Tous les événements ({events.length})</h2>
        <EventList
          events={events}
          onEdit={setEditing}
          onDelete={handleDelete}
        />
      </section>
    </div>
  );
}
