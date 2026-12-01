import { useCallback, useEffect, useState } from 'react';
import { Route, Routes, useNavigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import FeedPage from './pages/FeedPage';
import ExplorePage from './pages/ExplorePage';
import BookmarksPage from './pages/BookmarksPage';
import AboutPage from './pages/AboutPage';
import ArticleModal from './components/ArticleModal';
import Toast from './components/Toast';
import { useDebounce } from './hooks/useDebounce';
import { useBookmarks } from './hooks/useBookmarks';
import { useNewsFeed } from './hooks/useNewsFeed';
import { fetchSources, fetchStats, triggerNewsRefresh } from './services/api';

export default function App() {
  const navigate = useNavigate();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSource, setSelectedSource] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 350);

  const [sources, setSources] = useState([]);
  const [stats, setStats] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [toast, setToast] = useState(null);

  const { bookmarks, isBookmarked, toggleBookmark, clearBookmarks } = useBookmarks();

  const {
    articles,
    pagination,
    loading,
    loadingMore,
    error,
    loadMore,
    reload,
  } = useNewsFeed({
    category: selectedCategory,
    source: selectedSource,
    search: debouncedSearch,
    limit: 12,
  });

  const showToast = useCallback((message, type = 'info') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadPublicationMeta = useCallback(async () => {
    try {
      const [sourcesRes, statsRes] = await Promise.all([fetchSources(), fetchStats()]);
      setSources(sourcesRes?.data || []);
      setStats(statsRes?.data || null);
    } catch {
      // Non-critical publication metadata
    }
  }, []);

  useEffect(() => {
    loadPublicationMeta();
  }, [loadPublicationMeta]);

  const handleSelectCategory = useCallback(
    (category) => {
      setSelectedCategory(category);
      navigate('/');
    },
    [navigate]
  );

  const handleSelectSource = useCallback(
    (sourceId) => {
      setSelectedSource(sourceId);
      navigate('/');
    },
    [navigate]
  );

  const handleResetFilters = useCallback(() => {
    setSelectedCategory('All');
    setSelectedSource('all');
    setSearchQuery('');
  }, []);

  const handleRefresh = useCallback(async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      const res = await triggerNewsRefresh();
      showToast(res?.message || 'Edition updated with latest stories.', 'success');
      reload();
      loadPublicationMeta();
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        'Refresh failed. Please try again in a moment.';
      showToast(msg, 'error');
    } finally {
      setIsRefreshing(false);
    }
  }, [isRefreshing, reload, loadPublicationMeta, showToast]);

  const handleToggleBookmark = useCallback(
    (article) => {
      const added = toggleBookmark(article);
      showToast(
        added ? 'Saved to reading archive' : 'Removed from reading archive',
        added ? 'success' : 'info'
      );
    },
    [toggleBookmark, showToast]
  );

  const handleShare = useCallback(
    async (article) => {
      const shareData = {
        title: article.title,
        text: article.summary,
        url: article.originalUrl,
      };

      try {
        if (navigator.share) {
          await navigator.share(shareData);
          return;
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }

      try {
        await navigator.clipboard.writeText(article.originalUrl);
        showToast('Article link copied to clipboard', 'success');
      } catch {
        showToast('Unable to copy link', 'error');
      }
    },
    [showToast]
  );

  return (
    <>
      <MainLayout
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          if (window.location.pathname !== '/') navigate('/');
        }}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        bookmarkCount={bookmarks.length}
      >
        <Routes>
          <Route
            path="/"
            element={
              <FeedPage
                articles={articles}
                pagination={pagination}
                loading={loading}
                loadingMore={loadingMore}
                error={error}
                loadMore={loadMore}
                reload={reload}
                selectedCategory={selectedCategory}
                onSelectCategory={handleSelectCategory}
                selectedSource={selectedSource}
                sources={sources}
                onSelectSource={handleSelectSource}
                onClearSource={() => setSelectedSource('all')}
                onResetFilters={handleResetFilters}
                onRefresh={handleRefresh}
                isRefreshing={isRefreshing}
                isBookmarked={isBookmarked}
                onToggleBookmark={handleToggleBookmark}
                onShare={handleShare}
                onSelectArticle={setSelectedArticle}
                searchQuery={debouncedSearch}
              />
            }
          />
          <Route
            path="/explore"
            element={
              <ExplorePage
                sources={sources}
                stats={stats}
                latestArticles={articles}
                onExploreCategory={handleSelectCategory}
                onExploreSource={handleSelectSource}
                isBookmarked={isBookmarked}
                onToggleBookmark={handleToggleBookmark}
                onShare={handleShare}
                onSelectArticle={setSelectedArticle}
              />
            }
          />
          <Route
            path="/bookmarks"
            element={
              <BookmarksPage
                bookmarks={bookmarks}
                isBookmarked={isBookmarked}
                onToggleBookmark={handleToggleBookmark}
                onClearBookmarks={() => {
                  clearBookmarks();
                  showToast('Reading archive cleared', 'info');
                }}
                onShare={handleShare}
                onSelectArticle={setSelectedArticle}
                onGoHome={() => navigate('/')}
              />
            }
          />
          <Route path="/about" element={<AboutPage />} />
        </Routes>
      </MainLayout>

      <ArticleModal
        article={selectedArticle}
        onClose={() => setSelectedArticle(null)}
        isBookmarked={selectedArticle ? isBookmarked(selectedArticle._id) : false}
        onToggleBookmark={handleToggleBookmark}
        onShare={handleShare}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
