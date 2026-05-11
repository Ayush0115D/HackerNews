import React from 'react';

const timeAgo = (dateStr) => {
  if (!dateStr) return '';

  let unixTs;
  const spaceIdx = dateStr.indexOf(' ');
  const firstPart = spaceIdx !== -1 ? dateStr.slice(0, spaceIdx) : dateStr;

  if (dateStr.includes('unix')) {
    const match = dateStr.match(/(\d+)/);
    unixTs = match ? parseInt(match[1]) : null;
  } else if (/^\d+$/.test(firstPart)) {
    unixTs = parseInt(firstPart, 10);
  } else {
    unixTs = new Date(firstPart).getTime() / 1000;
  }

  if (!unixTs || isNaN(unixTs)) return dateStr;

  const now = Math.floor(Date.now() / 1000);
  const diff = now - unixTs;

  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 2592000) return `${Math.floor(diff / 86400)}d ago`;
  return dateStr;
};

const getDomain = (url) => {
  try {
    return new URL(url).hostname.replace('www.', '');
  } catch {
    return '';
  }
};

const StoryCard = ({ story, isBookmarked, onToggleBookmark, onDelete, showBookmark = true }) => {
  return (
    <article className="story-card">
      <div className="story-card-body">
        <div className="story-card-top">
          <h3 className="story-title">
            <a
              href={story.url}
              target="_blank"
              rel="noopener noreferrer"
              className="story-link"
            >
              {story.title}
            </a>
            {story.url && (
              <span className="story-domain">({getDomain(story.url)})</span>
            )}
          </h3>
          {onDelete && (
            <button
              onClick={() => onDelete(story._id)}
              className="btn-delete"
              title="Delete story"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                <line x1="10" y1="11" x2="10" y2="17" />
                <line x1="14" y1="11" x2="14" y2="17" />
              </svg>
            </button>
          )}
        </div>
        <div className="story-meta">
          <span className="meta-points">{story.points} points</span>
          <span className="meta-sep">by</span>
          <span className="meta-author">{story.author}</span>
          <span className="meta-sep">|</span>
          <span className="meta-time">{timeAgo(story.postedAt)}</span>
          {showBookmark && onToggleBookmark && (
            <>
              <span className="meta-sep">|</span>
              <button
                onClick={() => onToggleBookmark(story._id)}
                className={`btn-bookmark ${isBookmarked ? 'bookmarked' : ''}`}
                title={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
              >
                {isBookmarked ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
                  </svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
                  </svg>
                )}
                {isBookmarked ? 'Saved' : 'Save'}
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
};

export default StoryCard;
