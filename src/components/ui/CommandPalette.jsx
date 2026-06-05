import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, PlusCircle, MessageCircle, User,
  Moon, Sun, LogOut, Home, Zap
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import './CommandPalette.css';

const ACTIONS = [
  // Navigation
  { id: 'explore', group: 'Navigate', icon: Search, title: 'Explore Listings', desc: 'Browse campus marketplace', shortcut: 'G E', path: '/explore' },
  { id: 'sell', group: 'Navigate', icon: PlusCircle, title: 'Create Listing', desc: 'Sell something new', shortcut: 'G S', path: '/sell' },
  { id: 'inbox', group: 'Navigate', icon: MessageCircle, title: 'Inbox', desc: 'View your conversations', shortcut: 'G I', path: '/inbox' },
  { id: 'profile', group: 'Navigate', icon: User, title: 'Profile', desc: 'Your account & settings', shortcut: 'G P', path: '/profile' },
  { id: 'home', group: 'Navigate', icon: Home, title: 'Home', desc: 'Back to landing page', path: '/' },

  // Actions
  { id: 'toggle-theme', group: 'Actions', icon: Moon, title: 'Toggle Theme', desc: 'Switch light / dark mode', shortcut: 'T', action: 'toggleTheme' },
  { id: 'sign-out', group: 'Actions', icon: LogOut, title: 'Sign Out', desc: 'Log out of your account', action: 'signOut' },
];

export default function CommandPalette({ open, onClose }) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { signOut } = useAuth();

  // Filter actions based on query
  const filtered = query.trim()
    ? ACTIONS.filter(a =>
        a.title.toLowerCase().includes(query.toLowerCase()) ||
        a.desc.toLowerCase().includes(query.toLowerCase())
      )
    : ACTIONS;

  // Group filtered actions
  const groups = {};
  filtered.forEach(item => {
    if (!groups[item.group]) groups[item.group] = [];
    groups[item.group].push(item);
  });

  const flatList = filtered;

  // Reset on open
  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  // Clamp active index
  useEffect(() => {
    if (activeIndex >= flatList.length) setActiveIndex(Math.max(0, flatList.length - 1));
  }, [flatList.length, activeIndex]);

  // Execute action
  const executeItem = useCallback((item) => {
    onClose();
    if (item.path) {
      navigate(item.path);
    } else if (item.action === 'toggleTheme') {
      toggleTheme();
    } else if (item.action === 'signOut') {
      signOut();
      navigate('/');
    }
  }, [navigate, onClose, toggleTheme, signOut]);

  // Keyboard navigation
  const handleKeyDown = useCallback((e) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex(i => Math.min(i + 1, flatList.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex(i => Math.max(i - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (flatList[activeIndex]) executeItem(flatList[activeIndex]);
        break;
      case 'Escape':
        e.preventDefault();
        onClose();
        break;
    }
  }, [activeIndex, flatList, executeItem, onClose]);

  // Scroll active item into view
  useEffect(() => {
    const active = listRef.current?.querySelector('[data-active="true"]');
    active?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  // Update theme icon dynamically
  const getIcon = (item) => {
    if (item.id === 'toggle-theme') {
      return theme === 'dark' ? Sun : Moon;
    }
    return item.icon;
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="cmd-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
        >
          <motion.div
            className="cmd-palette"
            initial={{ opacity: 0, y: -20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 500, damping: 35 }}
            onClick={e => e.stopPropagation()}
            onKeyDown={handleKeyDown}
          >
            {/* Search Input */}
            <div className="cmd-input-wrap">
              <Search size={18} className="cmd-input-icon" />
              <input
                ref={inputRef}
                className="cmd-input"
                placeholder="Search commands, pages..."
                value={query}
                onChange={e => { setQuery(e.target.value); setActiveIndex(0); }}
                spellCheck={false}
              />
              <kbd className="cmd-kbd">ESC</kbd>
            </div>

            {/* Results */}
            <div className="cmd-list" ref={listRef}>
              {flatList.length === 0 ? (
                <div className="cmd-empty">
                  <div className="cmd-empty-icon"><Zap size={24} /></div>
                  No results for &quot;{query}&quot;
                </div>
              ) : (
                Object.entries(groups).map(([group, items]) => (
                  <div key={group}>
                    <div className="cmd-group-label">{group}</div>
                    {items.map(item => {
                      const Icon = getIcon(item);
                      const idx = flatList.indexOf(item);
                      return (
                        <div
                          key={item.id}
                          className="cmd-item"
                          data-active={idx === activeIndex}
                          onClick={() => executeItem(item)}
                          onMouseEnter={() => setActiveIndex(idx)}
                        >
                          <div className="cmd-item-icon"><Icon size={16} /></div>
                          <div className="cmd-item-text">
                            <div className="cmd-item-title">{item.title}</div>
                            <div className="cmd-item-desc">{item.desc}</div>
                          </div>
                          {item.shortcut && (
                            <div className="cmd-item-shortcut">
                              {item.shortcut.split(' ').map((k, i) => (
                                <kbd key={i} className="cmd-kbd">{k}</kbd>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="cmd-footer">
              <div className="cmd-footer-hints">
                <span className="cmd-footer-hint"><kbd className="cmd-kbd">↑↓</kbd> Navigate</span>
                <span className="cmd-footer-hint"><kbd className="cmd-kbd">↵</kbd> Select</span>
                <span className="cmd-footer-hint"><kbd className="cmd-kbd">ESC</kbd> Close</span>
              </div>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Zap size={10} /> CollegeMart
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
