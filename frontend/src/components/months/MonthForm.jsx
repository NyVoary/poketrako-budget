import { useState } from 'react';

const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

export default function MonthForm({ onSave, isLoading }) {
  const now = new Date();
  const [year, setYear]       = useState(now.getFullYear());
  const [month, setMonth]     = useState(now.getMonth() + 1);
  const [revenue, setRevenue] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!revenue) return;
    onSave({ year: Number(year), month: Number(month), revenue: Number(revenue) });
    setRevenue('');
  }

  return (
    <form onSubmit={handleSubmit} className="month-form">
      <div className="month-form-row">
        <div className="form-field">
          <label>Mois</label>
          <select value={month} onChange={e => setMonth(e.target.value)}>
            {MONTH_NAMES.map((name, i) => (
              <option key={i + 1} value={i + 1}>{name}</option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label>Année</label>
          <input
            type="number"
            min="2020"
            max="2100"
            value={year}
            onChange={e => setYear(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label>Revenu (Ar)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="Ex: 1500000"
            value={revenue}
            onChange={e => setRevenue(e.target.value)}
            required
          />
        </div>
      </div>

      <button type="submit" className="btn btn-primary" disabled={isLoading}>
        {isLoading ? 'Création...' : 'Créer le mois'}
      </button>
    </form>
  );
}
