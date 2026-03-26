import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const NAV_SECTIONS = [
  {
    label: 'Aperçu',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: 'fas fa-chart-pie' },
      { to: '/months', label: 'Mois', icon: 'fas fa-calendar-alt' },
    ],
  },
  {
    label: 'Actions rapides',
    items: [
      { to: '/transactions/new', label: 'Nouvelle dépense', icon: 'fas fa-minus-circle' },
      { to: '/revenus/new', label: 'Nouveau revenu', icon: 'fas fa-plus-circle' },
      { to: '/calendar', label: 'Calendrier', icon: 'fas fa-calendar-week' },
    ],
  },
  {
    label: 'Gestion',
    items: [
      { to: '/categories', label: 'Catégories', icon: 'fas fa-tags' },
      { to: '/fixed-charges', label: 'Charges fixes', icon: 'fas fa-receipt' },
      { to: '/goals', label: 'Objectifs', icon: 'fas fa-bullseye' },
      { to: '/events', label: 'Événements', icon: 'fas fa-star' },
    ],
  },
];

export default function Sidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className="sidebar-logo">
          <img src="/icon.svg" alt="Poketrako" className="sidebar-logo-img" />
          <span>Poketrako</span>
        </div>

        <nav className="sidebar-nav">
          {NAV_SECTIONS.map(section => (
            <div key={section.label}>
              <div className="sidebar-section-label">{section.label}</div>
              {section.items.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
                >
                  <i className={item.icon} />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </div>

      <div className="sidebar-footer">
        <button className="sidebar-link" onClick={handleLogout}>
          <i className="fas fa-sign-out-alt" />
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>
  );
}
