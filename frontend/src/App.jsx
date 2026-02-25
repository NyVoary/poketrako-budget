import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import ProtectedRoute from './components/common/ProtectedRoute';
import { useAuth } from './hooks/useAuth';
import CategoriesPage from './pages/CategoriesPage';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import MonthDetailPage from './pages/MonthDetailPage';
import FixedChargesPage from './pages/FixedChargesPage';
import EventsPage from './pages/EventsPage';
import GoalsPage from './pages/GoalsPage';
import MonthsPage from './pages/MonthsPage';

function HomePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div style={{ padding: '2rem' }}>
      <h1>Poketrako</h1>
      <p>Bienvenue, {user?.name} !</p>
      <nav style={{ display: 'flex', gap: '0.5rem' }}>
        <button onClick={() => navigate('/dashboard')}>Dashboard</button>
        <button onClick={() => navigate('/months')}>Mois</button>
        <button onClick={() => navigate('/categories')}>Catégories</button>
        <button onClick={() => navigate('/fixed-charges')}>Charges fixes</button>
        <button onClick={() => navigate('/goals')}>Objectifs</button>
        <button onClick={() => navigate('/events')}>Événements</button>
        <button onClick={logout}>Se déconnecter</button>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/"            element={<HomePage />} />
          <Route path="/dashboard"   element={<DashboardPage />} />
          <Route path="/categories"  element={<CategoriesPage />} />
          <Route path="/months"      element={<MonthsPage />} />
          <Route path="/months/:id"  element={<MonthDetailPage />} />
          <Route path="/fixed-charges" element={<FixedChargesPage />} />
          <Route path="/goals"         element={<GoalsPage />} />
          <Route path="/events"        element={<EventsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
