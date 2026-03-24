import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CategoryForm from '../components/categories/CategoryForm';
import { categoriesService } from '../services/categories';

export default function AddCategoryPage() {
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleCreate(data) {
    setIsSaving(true);
    setError('');
    try {
      await categoriesService.create(data);
      navigate('/categories');
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de la création.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="add-page">
      <div className="page-header">
        <h1>Nouvelle catégorie</h1>
        <Link to="/categories" className="btn btn-secondary">Retour</Link>
      </div>

      {error && <p className="error-message">{error}</p>}

      <CategoryForm onSave={handleCreate} isLoading={isSaving} />
    </div>
  );
}
