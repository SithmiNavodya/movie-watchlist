import { useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import MovieFormModal from './components/MovieFormModal';
import { EmptyState } from './components/FeedbackStates';
import DashboardPage from './pages/DashboardPage';
import AllMoviesPage from './pages/AllMoviesPage';
import WatchlistPage from './pages/WatchlistPage';
import WatchedPage from './pages/WatchedPage';
import FavoritesPage from './pages/FavoritesPage';

function PlaceholderPage({ title, description }) {
  return (
    <section>
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-main">{title}</h1>
      <p className="text-sm text-slate-400 mt-1">{description}</p>
    </section>
  );
}

function NotFoundPage() {
  return (
    <EmptyState
      title="Page not found"
      description="The page you are looking for does not exist in your movie collection."
      actionLabel="Back to Dashboard"
      onAction={() => {
        window.location.href = '/';
      }}
    />
  );
}

export default function App() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const openAddModal = () => {
    setEditingMovie(null);
    setModalOpen(true);
  };

  const openEditModal = (movie) => {
    setEditingMovie(movie);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingMovie(null);
  };

  const handleMovieSaved = () => {
    setRefreshKey((k) => k + 1);
  };

  return (
    <Layout onAddMovie={openAddModal}>
      <Routes>
        <Route
          path="/"
          element={
            <DashboardPage
              refreshKey={refreshKey}
              onAddMovie={openAddModal}
              onEditMovie={openEditModal}
            />
          }
        />
        <Route
          path="/movies"
          element={
            <AllMoviesPage
              refreshKey={refreshKey}
              onAddMovie={openAddModal}
              onEditMovie={openEditModal}
            />
          }
        />
        <Route
          path="/watchlist"
          element={
            <WatchlistPage
              refreshKey={refreshKey}
              onAddMovie={openAddModal}
              onEditMovie={openEditModal}
            />
          }
        />
        <Route
          path="/watched"
          element={
            <WatchedPage
              refreshKey={refreshKey}
              onAddMovie={openAddModal}
              onEditMovie={openEditModal}
            />
          }
        />
        <Route
          path="/favorites"
          element={
            <FavoritesPage
              refreshKey={refreshKey}
              onEditMovie={openEditModal}
            />
          }
        />
        <Route
          path="/movies/:id"
          element={
            <PlaceholderPage
              title="Movie details"
              description="Detailed movie metadata, rating, and personal review."
              refreshKey={refreshKey}
              onEditMovie={openEditModal}
            />
          }
        />
        <Route
          path="/statistics"
          element={
            <PlaceholderPage
              title="Statistics"
              description="Charts and viewing insights."
              refreshKey={refreshKey}
            />
          }
        />
        <Route
          path="*"
          element={
            <div>
              <NotFoundPage />
              <div className="text-center">
                <Link to="/" className="text-sm text-primary hover:underline">
                  Return to Dashboard
                </Link>
              </div>
            </div>
          }
        />
      </Routes>

      <MovieFormModal
        isOpen={modalOpen}
        initialMovie={editingMovie}
        onClose={handleCloseModal}
        onSaved={handleMovieSaved}
      />
    </Layout>
  );
}
