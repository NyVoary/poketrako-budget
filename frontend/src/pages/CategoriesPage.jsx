import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CategoryList from '../components/categories/CategoryList';
import { categoriesService } from '../services/categories';
import '../assets/css/CategoriesPage.css';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [editingId,  setEditingId]  = useState(null);
  const [isSaving,   setIsSaving]   = useState(false);
  const [error,      setError]      = useState('');

  useEffect(() => {
    categoriesService.list()
      .then(data => setCategories(data.data))
      .catch(() => setError('Impossible de charger les catégories.'));
  }, []);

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
    <div className="categories-page">
      <div className="page-header">
        <h1>Catégories</h1>
        <Link to="/categories/new" className="btn btn-primary">Nouvelle catégorie</Link>
      </div>

      {error && <p className="error-message">{error}</p>}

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
