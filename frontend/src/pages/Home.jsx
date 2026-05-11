import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import StoryCard from '../components/StoryCard';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const [stories, setStories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0, limit: 10 });
  const [bookmarkedIds, setBookmarkedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const { user } = useAuth();

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 2500);
  };

  const fetchStories = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/stories?page=${page}&limit=10`);
      console.log('API Response:', data);
      
      // Handle different response structures from backend
      const storiesArray = data.stories || data.data || [];
      const paginationData = data.pagination || { page: 1, pages: 1, total: 0, limit: 10 };
      
      setStories(Array.isArray(storiesArray) ? storiesArray : []);
      setPagination(paginationData);
    } catch (err) {
      console.error('Error fetching stories:', err);
      showToast('Failed to load stories');
      setStories([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchBookmarks = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await api.get('/stories/bookmarks');
      const bookmarkArray = data.bookmarks || data.data || [];
      setBookmarkedIds(new Set((Array.isArray(bookmarkArray) ? bookmarkArray : []).map((b) => b._id)));
    } catch {
      console.error('Error fetching bookmarks');
      setBookmarkedIds(new Set());
    }
  }, [user]);

  useEffect(() => {
    fetchStories(1);
  }, [fetchStories]);

  useEffect(() => {
    fetchBookmarks();
  }, [fetchBookmarks]);

  const handleToggleBookmark = async (storyId) => {
    if (!user) {
      showToast('Please login to bookmark stories');
      return;
    }
    try {
      const { data } = await api.post(`/stories/${storyId}/bookmark`);
      if (data.bookmarked) {
        setBookmarkedIds((prev) => new Set(prev).add(storyId));
        showToast('Story bookmarked!');
      } else {
        setBookmarkedIds((prev) => {
          const next = new Set(prev);
          next.delete(storyId);
          return next;
        });
        showToast('Bookmark removed');
      }
    } catch (err) {
      console.error('Bookmark error:', err);
      showToast('Please login to bookmark stories');
    }
  };

  const handleDeleteStory = async (storyId) => {
    if (!window.confirm('Delete this story?')) return;
    try {
      await api.delete(`/stories/${storyId}`);
      setStories((prev) => prev.filter((s) => s._id !== storyId));
      showToast('Story deleted');
    } catch (err) {
      console.error('Delete error:', err);
      showToast('Failed to delete story');
    }
  };

  const handleScrape = async () => {
    try {
      setLoading(true);
      await api.post('/scrape');
      showToast('Scraping completed!');
      fetchStories(1);
    } catch (err) {
      console.error('Scrape error:', err);
      showToast('Failed to scrape stories');
      setLoading(false);
    }
  };

  const handleDeleteAll = async () => {
    if (!window.confirm('Delete ALL stories? This cannot be undone.')) return;
    try {
      await api.delete('/stories/all');
      setStories([]);
      setPagination({ page: 1, pages: 1, total: 0, limit: 10 });
      showToast('All stories deleted');
    } catch (err) {
      console.error('Delete all error:', err);
      showToast('Failed to delete stories');
    }
  };

  const handlePageChange = (page) => {
    fetchStories(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="home-page">
      <div className="home-bg-glow" />
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Top Stories</h1>
          <div className="page-actions">
            <button onClick={handleScrape} className="btn-scrape">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="23 4 23 10 17 10" />
                <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" />
              </svg>
              Scrape Stories
            </button>
            {user && Array.isArray(stories) && stories.length > 0 && (
              <button onClick={handleDeleteAll} className="btn-delete-all">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                </svg>
                Delete All
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="loading">
            <div className="spinner" />
            <p>Loading stories...</p>
          </div>
        ) : !Array.isArray(stories) || stories.length === 0 ? (
          <div className="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
            </svg>
            <p>No stories yet. Click "Scrape Stories" to fetch the latest from HackerNews.</p>
          </div>
        ) : (
          <>
            {Array.isArray(stories) && stories.map((story) => (
              <StoryCard
                key={story._id}
                story={story}
                isBookmarked={bookmarkedIds.has(story._id)}
                onToggleBookmark={user ? handleToggleBookmark : null}
                onDelete={user ? handleDeleteStory : null}
              />
            ))}

            {pagination.pages > 1 && (
              <div className="pagination">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="btn-page"
                >
                  &larr; Previous
                </button>

                {Array.from({ length: pagination.pages }, (_, i) => i + 1)
                  .filter((p) => {
                    const cur = pagination.page;
                    return p === 1 || p === pagination.pages || Math.abs(p - cur) <= 1;
                  })
                  .map((p, idx, arr) => (
                    <React.Fragment key={p}>
                      {idx > 0 && arr[idx - 1] !== p - 1 && (
                        <span className="page-ellipsis">...</span>
                      )}
                      <button
                        onClick={() => handlePageChange(p)}
                        className={`btn-page ${p === pagination.page ? 'active' : ''}`}
                      >
                        {p}
                      </button>
                    </React.Fragment>
                  ))}

                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.pages}
                  className="btn-page"
                >
                  Next &rarr;
                </button>

                <span className="page-info">
                  {pagination.total} stories
                </span>
              </div>
            )}
          </>
        )}

        {toast && <div className="toast">{toast}</div>}
      </div>
    </div>
  );
};

export default Home;