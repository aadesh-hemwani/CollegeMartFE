import { NavLink, Outlet } from 'react-router-dom';
import { Search, PlusCircle, MessageCircle, User, Sun, Moon, ShoppingBag } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import './AppShell.css';

const navItems = [
  { to: '/explore', icon: Search, label: 'Explore' },
  { to: '/sell', icon: PlusCircle, label: 'Sell' },
  { to: '/inbox', icon: MessageCircle, label: 'Inbox' },
  { to: '/profile', icon: User, label: 'Profile' },
];

export default function AppShell() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  const initials = user?.user_metadata?.full_name
    ? user.user_metadata.full_name.split(' ').map(n => n[0]).join('').toUpperCase()
    : user?.email?.[0]?.toUpperCase() || '?';

  return (
    <div className="app-shell">
      {/* Desktop Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <ShoppingBag size={20} />
          </div>
          <span className="sidebar-title">CollegeMart</span>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
              }
            >
              <item.icon size={20} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">{initials}</div>
            <span className="sidebar-username">{user?.email?.split('@')[0] || 'Student'}</span>
          </div>
          <button className="btn-icon" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <Outlet />
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="bottom-nav">
        <div className="bottom-nav-inner">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `bottom-nav-link ${isActive ? 'bottom-nav-link-active' : ''}`
              }
            >
              <item.icon size={22} />
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
