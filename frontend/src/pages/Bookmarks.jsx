import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import StoryCard from '../components/StoryCard';
import { useAuth } from '../context/AuthContext';

const Bookmarks = () => {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 2500);
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    const fetchBookmarks = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/stories/bookmarks');
        setBookmarks(data.bookmarks);
      } catch (err) {
        showToast('Failed to load bookmarks');
      } finally {
        setLoading(false);
      }
    };
    fetchBookmarks();
  }, [user, navigate]);

  const handleToggleBookmark = async (storyId) => {
    try {
      const { data } = await api.post(`/stories/${storyId}/bookmark`);
      if (!data.bookmarked) {
        setBookmarks((prev) => prev.filter((b) => b._id !== storyId));
        showToast('Bookmark removed');
      }
    } catch (err) {
      showToast('Failed to update bookmark');
    }
  };

  const handleDeleteStory = async (storyId) => {
    if (!window.confirm('Delete this story?')) return;
    try {
      await api.delete(`/stories/${storyId}`);
      setBookmarks((prev) => prev.filter((s) => s._id !== storyId));
      showToast('Story deleted');
    } catch {
      showToast('Failed to delete story');
    }
  };

  const handleDeleteAll = async () => {
    if (!window.confirm('Delete ALL stories? This cannot be undone.')) return;
    try {
      await api.delete('/stories/all');
      setBookmarks([]);
      showToast('All stories deleted');
    } catch {
      showToast('Failed to delete stories');
    }
  };

  return (
    <div className="home-page">
      <div className="home-bg-glow" />
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">My Bookmarks</h1>
          {bookmarks.length > 0 && (
            <button onClick={handleDeleteAll} className="btn-delete-all">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
              </svg>
              Delete All
            </button>
          )}
        </div>
        {loading ? (
          <div className="loading">
            <div className="spinner" />
            <p>Loading bookmarks...</p>
          </div>
        ) : bookmarks.length === 0 ? (
          <div className="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
            </svg>
            <p>No bookmarks yet.</p>
            <p style={{ marginTop: 8, fontSize: 13, color: '#999' }}>
              Browse stories and click "Save" to bookmark them.
            </p>
          </div>
        ) : (
          bookmarks.map((story) => (
            <StoryCard
              key={story._id}
              story={story}
              isBookmarked={true}
              onToggleBookmark={handleToggleBookmark}
              onDelete={handleDeleteStory}
            />
          ))
        )}
        {toast && <div className="toast">{toast}</div>}
      </div>
    </div>
  );
};

export default Bookmarks;