import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MagnifyingGlass,
  X,
  UserCircle,
  GraduationCap,
  CheckSquare,
  Clock,
  PaperPlaneTilt,
  CalendarBlank,
  Bell,
  ClockCounterClockwise,
} from '@phosphor-icons/react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useNotifications } from '../../context/NotificationContext';
import {
  SUGGESTED_SEARCHES,
  buildStudentSearchIndex,
  searchStudentItems,
  normalizeSearchTokens,
} from '../../utils/studentSearch';

const RECENT_KEY = 'campuscore_student_recent_searches_v1';

const CATEGORY_ICONS = {
  'Student Information': UserCircle,
  'Academic Information': GraduationCap,
  Attendance: CheckSquare,
  Timetable: Clock,
  'Leave Applications': PaperPlaneTilt,
  'Academic Calendar': CalendarBlank,
  Notifications: Bell,
};

function HighlightText({ text, query }) {
  const tokens = normalizeSearchTokens(query);
  if (!query.trim() || tokens.length === 0) return text;
  const escaped = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = String(text).split(regex);
  return parts.map((part, idx) =>
    regex.test(part) ? (
      <mark key={idx} className="sg-highlight">
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

export default function StudentGlobalSearch() {
  const { user } = useAuth();
  const { db } = useData();
  const { notifications } = useNotifications();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const [recent, setRecent] = useState(() => {
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const rootRef = useRef(null);
  const desktopInputRef = useRef(null);
  const mobileInputRef = useRef(null);

  const index = useMemo(
    () => buildStudentSearchIndex({ db, studentId: user?.linked_id, notifications }),
    [db, user?.linked_id, notifications]
  );

  const results = useMemo(() => searchStudentItems(index, query).slice(0, 16), [index, query]);

  const grouped = useMemo(() => {
    const groups = new Map();
    results.forEach((item) => {
      const arr = groups.get(item.category) || [];
      arr.push(item);
      groups.set(item.category, arr);
    });
    return Array.from(groups.entries());
  }, [results]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  // Ctrl + K / Cmd + K global shortcut & Escape to close
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(true);
        setTimeout(() => {
          desktopInputRef.current?.focus();
          mobileInputRef.current?.focus();
        }, 20);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  // Outside click closes dropdown
  useEffect(() => {
    const onDocClick = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const saveRecent = useCallback((term) => {
    const clean = term.trim();
    if (!clean) return;
    setRecent((prev) => {
      const next = [clean, ...prev.filter((x) => x.toLowerCase() !== clean.toLowerCase())].slice(0, 5);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const handleSelect = useCallback(
    (item) => {
      if (query.trim()) saveRecent(query);
      setOpen(false);
      navigate(item.to);
    },
    [navigate, query, saveRecent]
  );

  const handleKeyNav = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const target = results[activeIdx] || results[0];
      if (target) {
        handleSelect(target);
      }
      return;
    }
    if (!open || results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (i + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (i - 1 + results.length) % results.length);
    }
  };

  let flatIndex = -1;

  return (
    <div className="sg-search-root" ref={rootRef}>
      {/* Desktop / Tablet Input Bar */}
      <div className={`sg-trigger-box ${open ? 'open' : ''}`}>
        <span className="sg-search-icon" aria-hidden="true">
          <MagnifyingGlass size={16} weight="bold" />
        </span>
        <input
          ref={desktopInputRef}
          type="text"
          className="sg-input"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!open) setOpen(true);
          }}
          onKeyDown={handleKeyNav}
          placeholder="Search anything in your student portal..."
          aria-label="Search anything in your student portal"
        />
        {query && (
          <button
            type="button"
            className="sg-clear-btn"
            aria-label="Clear search"
            onClick={() => {
              setQuery('');
              desktopInputRef.current?.focus();
            }}
          >
            <X size={14} weight="bold" />
          </button>
        )}
      </div>

      {/* Mobile Search Trigger Button */}
      <button
        type="button"
        className="icon-btn sg-mobile-btn"
        aria-label="Open student portal search"
        onClick={() => {
          setOpen((v) => !v);
          setTimeout(() => mobileInputRef.current?.focus(), 30);
        }}
      >
        <MagnifyingGlass size={18} weight="bold" />
      </button>

      {/* Dropdown / Overlay Results */}
      {open && (
        <div className="sg-dropdown" role="region" aria-label="Search results">
          {/* Mobile Input Inside Overlay */}
          <div className="sg-mobile-input-bar">
            <MagnifyingGlass size={16} weight="bold" className="sg-search-icon" />
            <input
              ref={mobileInputRef}
              type="text"
              className="sg-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyNav}
              placeholder="Search anything in your student portal..."
              aria-label="Mobile student portal search"
            />
            {query ? (
              <button
                type="button"
                className="sg-clear-btn"
                aria-label="Clear search"
                onClick={() => setQuery('')}
              >
                <X size={15} weight="bold" />
              </button>
            ) : (
              <button
                type="button"
                className="sg-clear-btn"
                aria-label="Close search"
                onClick={() => setOpen(false)}
              >
                <X size={15} weight="bold" />
              </button>
            )}
          </div>

          <div className="sg-dropdown-body">
            {!query.trim() ? (
              <>
                {recent.length > 0 && (
                  <div>
                    <div className="sg-section-label">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <ClockCounterClockwise size={13} /> Recent Searches
                      </span>
                      <button
                        type="button"
                        className="link-btn"
                        style={{ fontSize: 11 }}
                        onClick={() => {
                          setRecent([]);
                          localStorage.removeItem(RECENT_KEY);
                        }}
                      >
                        Clear
                      </button>
                    </div>
                    <div className="sg-chips-wrap">
                      {recent.map((term) => (
                        <button
                          key={term}
                          type="button"
                          className="sg-chip-btn"
                          onClick={() => setQuery(term)}
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <div className="sg-section-label">Suggested Searches</div>
                  <div className="sg-chips-wrap">
                    {SUGGESTED_SEARCHES.map((term) => (
                      <button
                        key={term}
                        type="button"
                        className="sg-chip-btn"
                        onClick={() => setQuery(term)}
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : grouped.length === 0 ? (
              <div className="sg-empty">
                No results found for <strong>&ldquo;{query}&rdquo;</strong>. Try searching for
                attendance, timetable, exams, leave status, or course codes.
              </div>
            ) : (
              grouped.map(([category, items]) => {
                const Icon = CATEGORY_ICONS[category] || MagnifyingGlass;
                return (
                  <div key={category}>
                    <div className="sg-section-label">
                      <span>{category}</span>
                      <span>{items.length}</span>
                    </div>
                    {items.map((item) => {
                      flatIndex += 1;
                      const isActive = flatIndex === activeIdx;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={`sg-result-item ${isActive ? 'active' : ''}`}
                          onClick={() => handleSelect(item)}
                        >
                          <span className="sg-result-icon" aria-hidden="true">
                            <Icon size={16} />
                          </span>
                          <div style={{ minWidth: 0 }}>
                            <div className="sg-result-title">
                              <HighlightText text={item.title} query={query} />
                            </div>
                            <div className="sg-result-desc">
                              <HighlightText text={item.description} query={query} />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                );
              })
            )}
          </div>

          <div className="sg-footer-hint">
            <span>↑↓ Navigate · Enter Open · Esc Close</span>
            <span>Student Portal Search</span>
          </div>
        </div>
      )}
    </div>
  );
}
