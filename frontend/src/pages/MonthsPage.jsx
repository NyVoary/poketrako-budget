import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MonthList from '../components/months/MonthList';
import { monthsService } from '../services/months';
import '../assets/css/MonthsPage.css';

export default function MonthsPage() {
  const navigate = useNavigate();
  const [months,       setMonths]       = useState([]);
  const [error,        setError]        = useState('');
  const [selectedYear, setSelectedYear] = useState(String(new Date().getFullYear()));
  const [checked,      setChecked]      = useState(false);

  useEffect(() => {
    monthsService.list()
      .then(data => {
        const list = data.data;
        setMonths(list);
        // Redirect to active month if one exists
        const active = list.find(m => m.status === 'active');
        if (active) {
          navigate(`/months/${active.id}`, { replace: true });
        } else {
          setChecked(true);
        }
      })
      .catch(() => { setError('Impossible de charger les mois.'); setChecked(true); });
  }, []);

  const years = useMemo(() => {
    const set = new Set(months.map(m => m.year));
    return [...set].sort((a, b) => b - a);
  }, [months]);

  const filteredMonths = useMemo(() => {
    if (selectedYear === 'all') return months;
    return months.filter(m => String(m.year) === selectedYear);
  }, [months, selectedYear]);

  async function handleDelete(id) {
    if (!confirm('Supprimer ce mois ?')) return;
    try {
      await monthsService.delete(id);
      setMonths(prev => prev.filter(m => m.id !== id));
    } catch {
      setError('Erreur lors de la suppression.');
    }
  }

  if (!checked) {
    return <div className="months-page"><div className="loading-spinner" /></div>;
  }

  return (
    <div className="months-page">
      <div className="page-header">
        <h1>Mes mois</h1>
        <div className="page-header-actions">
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
          <Link to="/months/new" className="btn btn-primary">Nouveau mois</Link>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      <MonthList months={filteredMonths} onDelete={handleDelete} />
    </div>
  );
}
