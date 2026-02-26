import { useEffect, useState } from 'react';
import FixedChargeForm from '../components/fixedCharges/FixedChargeForm';
import FixedChargeList from '../components/fixedCharges/FixedChargeList';
import ExportButton from '../components/common/ExportButton';
import { exportsService } from '../services/exports';
import { fixedChargesService } from '../services/fixedCharges';
import './FixedChargesPage.css';

export default function FixedChargesPage() {

  const [charges,  setCharges]  = useState([]);
  const [editing,  setEditing]  = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error,    setError]    = useState('');

  useEffect(() => {
    fixedChargesService.list()
      .then(data => setCharges(data.data))
      .catch(() => setError('Impossible de charger les charges fixes.'));
  }, []);

  async function handleCreate(data) {
    setIsSaving(true);
    setError('');
    try {
      const res = await fixedChargesService.create(data);
      setCharges(prev => [...prev, res.data]);
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de la création.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleUpdate(data) {
    if (!editing) return;
    setIsSaving(true);
    setError('');
    try {
      const res = await fixedChargesService.update(editing.id, data);
      setCharges(prev => prev.map(c => c.id === editing.id ? res.data : c));
      setEditing(null);
    } catch (err) {
      setError(err.data?.message || 'Erreur lors de la modification.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Supprimer cette charge fixe ?')) return;
    try {
      await fixedChargesService.delete(id);
      setCharges(prev => prev.filter(c => c.id !== id));
    } catch {
      setError('Erreur lors de la suppression.');
    }
  }

  const totalActive = charges
    .filter(c => c.is_active)
    .reduce((sum, c) => sum + Number(c.amount), 0);

  return (
    <div className="fixed-charges-page">
      <div className="page-header">
        <h1>Charges fixes</h1>
        <ExportButton onClick={() => exportsService.chargesFixes()} label="Export PDF" />
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="fixed-charges-summary">
        <p>Total mensuel actif : <strong>{totalActive.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} Ar</strong></p>
        <p className="hint">Ces charges seront automatiquement ajoutées comme dépenses à chaque nouveau mois.</p>
      </div>

      <section className="fixed-charges-new">
        <h2 className="section-title">{editing ? 'Modifier la charge' : 'Nouvelle charge fixe'}</h2>
        <FixedChargeForm
          onSave={editing ? handleUpdate : handleCreate}
          isLoading={isSaving}
          editing={editing}
          onCancelEdit={() => setEditing(null)}
        />
      </section>

      <FixedChargeList
        charges={charges}
        onEdit={setEditing}
        onDelete={handleDelete}
      />
    </div>
  );
}
