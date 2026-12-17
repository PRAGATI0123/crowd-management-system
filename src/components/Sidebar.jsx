import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from './Logo.jsx';
import { EntriesIcon, HomeIcon, LogoutIcon, MenuIcon } from './Icons.jsx';

// The menu items, kept as data so adding a page later is one line.
const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: <HomeIcon /> },
  { to: '/entries', label: 'Crowd Entries', icon: <EntriesIcon /> },
];

// Left teal sidebar from Figma: logo + menu toggle, navigation links, Logout at the bottom.
// "collapsed" shows icons only; "onToggle" is called by the menu (☰) button.
function Sidebar({ collapsed, onToggle }) {
  const { logout } = useAuth();

  return (
    <aside className={collapsed ? 'sidebar sidebar-collapsed' : 'sidebar'}>
      <div className="sidebar-top">
        {!collapsed && <Logo />}
        <button
          type="button"
          className="icon-button sidebar-toggle"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand menu' : 'Collapse menu'}
        >
          <MenuIcon />
        </button>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'} // "/" should only be active on exactly "/"
            className={({ isActive }) => (isActive ? 'nav-link nav-link-active' : 'nav-link')}
            title={item.label} // tooltip when the sidebar is collapsed
          >
            {item.icon}
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <button type="button" className="nav-link logout-button" onClick={logout} title="Logout">
        <LogoutIcon />
        {!collapsed && <span>Logout</span>}
      </button>
    </aside>
  );
}

export default Sidebar;
