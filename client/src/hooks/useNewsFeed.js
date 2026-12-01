import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchNews } from '../services/api';

export function useNewsFeed({ category, source, search, limit = 10 }) {
  const [articles, setArticles] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
  });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const requestIdRef = useRef(0);

  const loadPage = useCallback(
    async (targetPage, append = false) => {
      const currentRequestId = ++requestIdRef.current;
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const res = await fetchNews({
          page: targetPage,
          limit,
          category,
          source,
          search,
        });

        if (currentRequestId !== requestIdRef.current) return;

        const nextArticles = res?.data || [];
        setArticles((prev) => {
          if (!append) return nextArticles;
          const seen = new Set(prev.map((item) => item._id));
          const unique = nextArticles.filter((item) => !seen.has(item._id));
          return [...prev, ...unique];
        });
        setPagination(
          res?.pagination || {
            page: targetPage,
            limit,
            total: nextArticles.length,
            totalPages: 1,
            hasNextPage: false,
          }
        );
        setPage(targetPage);
      } catch (err) {
        if (currentRequestId !== requestIdRef.current) return;
        const message =
          err?.response?.data?.error ||
          err?.message ||
          'Unable to load news feed. Please check your connection.';
        setError(message);
      } finally {
        if (currentRequestId === requestIdRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [category, source, search, limit]
  );

  // Reset to page 1 whenever filters change
  useEffect(() => {
    loadPage(1, false);
  }, [loadPage]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !pagination.hasNextPage) return;
    loadPage(page + 1, true);
  }, [loading, loadingMore, pagination.hasNextPage, page, loadPage]);

  const reload = useCallback(() => {
    loadPage(1, false);
  }, [loadPage]);

  return {
    articles,
    pagination,
    loading,
    loadingMore,
    error,
    loadMore,
    reload,
  };
}
