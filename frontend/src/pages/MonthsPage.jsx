import { useEffect, useMemo, useState } from 'react';
import MonthForm from '../components/months/MonthForm';
import MonthList from '../components/months/MonthList';
import { monthsService } from '../services/months';
import './MonthsPage.css';

export default function MonthsPage() {
  const [months,       setMonths]       = useState([]);
  const [isSaving,     setIsSaving]     = useState(false);
  const [error,        setError]        = useState('');
  const [selectedYear, setSelectedYear] = useState(String(new Date().getFullYear()));

  useEffect(() => {
    monthsService.list()
      .then(data => setMonths(data.data))
      .catch(() => setError('Impossible de charger les mois.'));
  }, []);

  const years = useMemo(() => {
    const set = new Set(months.map(m => m.year));
    return [...set].sort((a, b) => b - a);
  }, [months]);

  const filteredMonths = useMemo(() => {
    if (selectedYear === 'all') return months;
    return months.filter(m => String(m.year) === selectedYear);
  }, [months, selectedYear]);

  async function handleCreate(data) {
    setIsSaving(true);
    setError('');
    try {
      const res = await monthsService.create(data);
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
      <div className="page-header">
        <h1>Mes mois</h1>
        {years.length > 0 && (
          <select
            className="year-filter"
            value={selectedYear}
            onChange={e => setSelectedYear(e.target.value)}
          >
            <option value="all">Toutes les années</option>
            {years.map(y => (
              <option key={y} value={String(y)}>{y}</option>
            ))}
          </select>
        )}
      </div>

      {error && <p className="error-message">{error}</p>}

      <section className="months-new">
        <h2 className="section-title">Nouveau mois</h2>
        <MonthForm onSave={handleCreate} isLoading={isSaving} />
      </section>

      <MonthList months={filteredMonths} onDelete={handleDelete} />
    </div>
  );
}
