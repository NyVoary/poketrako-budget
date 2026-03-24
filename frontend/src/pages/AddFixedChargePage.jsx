import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import FixedChargeForm from '../components/fixedCharges/FixedChargeForm';
import { fixedChargesService } from '../services/fixedCharges';

export default function AddFixedChargePage() {
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleCreate(data) {
    setIsSaving(true);
    setError('');
    try {
      await fixedChargesService.create(data);
      navigate('/fixed-charges');
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de la création.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="add-page">
      <div className="page-header">
        <h1>Nouvelle charge fixe</h1>
        <Link to="/fixed-charges" className="btn btn-secondary">Retour</Link>
      </div>

      {error && <p className="error-message">{error}</p>}

      <FixedChargeForm onSave={handleCreate} isLoading={isSaving} />
    </div>
  );
}
