import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/common/ProtectedRoute';
import { ThemeProvider } from './contexts/ThemeContext';
import AddCategoryPage from './pages/AddCategoryPage';
import AddEventPage from './pages/AddEventPage';
import AddFixedChargePage from './pages/AddFixedChargePage';
import AddGoalPage from './pages/AddGoalPage';
import AddMonthPage from './pages/AddMonthPage';
import AddRevenuePage from './pages/AddRevenuePage';
import AddTransactionPage from './pages/AddTransactionPage';
import CalendarPage from './pages/CalendarPage';
import CategoriesPage from './pages/CategoriesPage';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import MonthDetailPage from './pages/MonthDetailPage';
import FixedChargesPage from './pages/FixedChargesPage';
import EventDetailPage from './pages/EventDetailPage';
import EventsPage from './pages/EventsPage';
import GoalsPage from './pages/GoalsPage';
import MonthsPage from './pages/MonthsPage';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/categories/new" element={<AddCategoryPage />} />
              <Route path="/months" element={<MonthsPage />} />
              <Route path="/months/new" element={<AddMonthPage />} />
              <Route path="/months/:id" element={<MonthDetailPage />} />
              <Route path="/fixed-charges" element={<FixedChargesPage />} />
              <Route path="/fixed-charges/new" element={<AddFixedChargePage />} />
              <Route path="/goals" element={<GoalsPage />} />
              <Route path="/goals/new" element={<AddGoalPage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/events/new" element={<AddEventPage />} />
              <Route path="/events/:id" element={<EventDetailPage />} />
              <Route path="/transactions/new" element={<AddTransactionPage />} />
              <Route path="/revenus/new" element={<AddRevenuePage />} />
              <Route path="/calendar" element={<CalendarPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
