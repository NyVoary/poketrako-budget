import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CategoryForm from '../components/categories/CategoryForm';
import CategoryList from '../components/categories/CategoryList';
import { useAuth } from '../hooks/useAuth';
import { categoriesService } from '../services/categories';

export default function CategoriesPage() {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();

  const [categories, setCategories] = useState([]);
  const [editingId,  setEditingId]  = useState(null);
  const [isSaving,   setIsSaving]   = useState(false);
  const [error,      setError]      = useState('');

  useEffect(() => {
    categoriesService.list()
      .then(data => setCategories(data.data))
      .catch(() => setError('Impossible de charger les catégories.'));
  }, []);

  async function handleCreate(data) {
    setIsSaving(true);
    try {
      const res = await categoriesService.create(data);
      setCategories(prev => [...prev, res.data]);
    } catch {
      setError('Erreur lors de la création.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleUpdate(id, data) {
    setIsSaving(true);
    try {
      const res = await categoriesService.update(id, data);
      setCategories(prev => prev.map(c => c.id === id ? res.data : c));
      setEditingId(null);
    } catch {
      setError('Erreur lors de la modification.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Supprimer cette catégorie ?')) return;
    try {
      await categoriesService.delete(id);
      setCategories(prev => prev.filter(c => c.id !== id));
    } catch {
      setError('Erreur lors de la suppression.');
    }
  }

  return (
    <div style={{ maxWidth: '600px', margin: '2rem auto', padding: '0 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1>Catégories</h1>
        <span>
          {user?.name} —{' '}
          <button onClick={logout}>Déconnexion</button>{' '}
          <button onClick={() => navigate('/')}>Accueil</button>
        </span>
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <section style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>Nouvelle catégorie</h2>
        <CategoryForm onSave={handleCreate} isLoading={isSaving} />
      </section>

      <CategoryList
        categories={categories}
        editingId={editingId}
        onEdit={setEditingId}
        onCancelEdit={() => setEditingId(null)}
        onSaveEdit={handleUpdate}
        onDelete={handleDelete}
        isSaving={isSaving}
      />
    </div>
  );
}
