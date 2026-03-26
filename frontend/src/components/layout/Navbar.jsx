import { useEffect, useState } from 'react';
import { dashboardService } from '../../services/dashboard';

const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

export default function Navbar() {
  const [monthLabel, setMonthLabel] = useState('');

  useEffect(() => {
    dashboardService.currentMonth()
      .then(data => {
        if (data?.month) {
          setMonthLabel(`${MONTH_NAMES[data.month.month - 1]} ${data.month.year}`);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <header className="navbar">
      {monthLabel && (
        <div className="month-badge">
          <i className="fas fa-calendar-alt" /> Mois actif : {monthLabel}
        </div>
      )}
    </header>
  );
}
