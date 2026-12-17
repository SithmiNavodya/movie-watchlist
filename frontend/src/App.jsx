import { Link, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { EmptyState } from './components/FeedbackStates';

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
  const handleOpenAddModal = () => {
    // Wired to MovieFormModal in Step 6
  };

  return (
    <Layout onAddMovie={handleOpenAddModal}>
      <Routes>
        <Route
          path="/"
          element={
            <PlaceholderPage
              title="Your movie collection"
              description="Dashboard summary and recently added movies will appear here."
            />
          }
        />
        <Route
          path="/movies"
          element={
            <PlaceholderPage
              title="All movies"
              description="Searchable and filterable movie collection."
            />
          }
        />
        <Route
          path="/watchlist"
          element={
            <PlaceholderPage
              title="Watchlist"
              description="Planned and currently watching movies."
            />
          }
        />
        <Route
          path="/watched"
          element={
            <PlaceholderPage
              title="Watched"
              description="Completed movies and watch history."
            />
          }
        />
        <Route
          path="/favorites"
          element={
            <PlaceholderPage
              title="Favorites"
              description="Your favorite movies."
            />
          }
        />
        <Route
          path="/movies/:id"
          element={
            <PlaceholderPage
              title="Movie details"
              description="Detailed movie metadata, rating, and personal review."
            />
          }
        />
        <Route
          path="/statistics"
          element={
            <PlaceholderPage
              title="Statistics"
              description="Charts and viewing insights."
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
    </Layout>
  );
}
