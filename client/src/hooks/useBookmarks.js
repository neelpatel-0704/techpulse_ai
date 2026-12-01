import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'techpulse_bookmarks_v1';

function readStoredBookmarks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState(readStoredBookmarks);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookmarks]);

  const isBookmarked = useCallback(
    (id) => bookmarks.some((item) => item._id === id),
    [bookmarks]
  );

  const toggleBookmark = useCallback((article) => {
    if (!article?._id) return false;
    let added = false;
    setBookmarks((prev) => {
      const exists = prev.some((item) => item._id === article._id);
      if (exists) {
        added = false;
        return prev.filter((item) => item._id !== article._id);
      }
      added = true;
      return [article, ...prev];
    });
    return added;
  }, []);

  const clearBookmarks = useCallback(() => {
    setBookmarks([]);
  }, []);

  return {
    bookmarks,
    isBookmarked,
    toggleBookmark,
    clearBookmarks,
  };
}
