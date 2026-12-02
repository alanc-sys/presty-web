import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  CreditCard,
  FileText,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Users,
  type LucideIcon
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export function AppShell({
  title,
  subtitle,
  actions,
  children
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { role, setRole, actorName, actorSubtitle, payments, borrowers, demoMode, logout } = useApp();
  const [navOpen, setNavOpen] = useState(false);
  const navigate = useNavigate();

  const pendingPays = payments.filter((p) => p.status === 'PENDING_VERIFICATION').length;
  const pendingKyc = borrowers.filter((b) => b.status === 'PENDING_VERIFICATION').length;

  const switchRole = (target: 'LENDER' | 'BORROWER') => {
    setRole(target);
    setNavOpen(false);
    navigate(target === 'LENDER' ? '/lender/portfolio' : '/borrower/loans');
  };

  type NavItem = {
    to: string;
    label: string;
    icon: LucideIcon;
    badge?: number;
    alert?: boolean;
  };

  const lenderNav: NavItem[] = [
    { to: '/lender/portfolio', label: 'Portfolio', icon: LayoutDashboard },
    { to: '/lender/loans', label: 'Préstamos y Ledger', icon: FileText },
    { to: '/lender/payments', label: 'Pagos y OCR', icon: CreditCard, badge: pendingPays, alert: pendingPays > 0 },
    { to: '/lender/borrowers', label: 'Clientes y KYC', icon: Users, badge: pendingKyc || borrowers.length, alert: pendingKyc > 0 }
  ];

  const borrowerNav: NavItem[] = [
    { to: '/borrower/loans', label: 'Mis Préstamos', icon: FileText },
    { to: '/borrower/credit-profile', label: 'Mi Perfil Crediticio', icon: ShieldCheck },
    { to: '/borrower/bridge', label: 'Directorio Bridge', icon: Globe }
  ];

  const navItems: NavItem[] = role === 'LENDER' ? lenderNav : borrowerNav;

  return (
    <div className="app-shell">
      <div className={`mobile-backdrop ${navOpen ? 'open' : ''}`} onClick={() => setNavOpen(false)} />

      <aside className={`sidebar ${navOpen ? 'open' : ''}`}>
        <div className="brand-bar">
          <Link to="/" className="brand-mark">
            <span className="brand-logo">P</span>
            <span className="brand-name">Presty</span>
          </Link>
          <span className="pill-tag">{demoMode ? 'DEMO' : 'LIVE'} · ARS</span>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-label">Espacio activo</div>
          <div className="segmented">
            <button type="button" className={role === 'LENDER' ? 'active' : ''} onClick={() => switchRole('LENDER')}>
              Prestamista
            </button>
            <button type="button" className={role === 'BORROWER' ? 'active' : ''} onClick={() => switchRole('BORROWER')}>
              Prestatario
            </button>
          </div>
        </div>

        <nav className="nav-list">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setNavOpen(false)}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <span className="nav-link-left">
                  <Icon size={17} />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className={`nav-badge ${item.alert ? 'alert' : ''}`}>{item.badge}</span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="actor-row">
            <div className="avatar">{role === 'LENDER' ? 'FA' : 'MG'}</div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{actorName}</div>
              <div className="text-muted" style={{ fontSize: 11.5 }}>{actorSubtitle}</div>
            </div>
            <button
              type="button"
              className="btn btn-ghost"
              title="Salir"
              onClick={() => {
                logout();
                navigate('/auth');
              }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
            <button type="button" className="mobile-menu-btn" onClick={() => setNavOpen(true)} aria-label="Menú">
              <Menu size={18} />
            </button>
            <div>
              <h1 className="topbar-title">{title}</h1>
              {subtitle && <div className="topbar-sub">{subtitle}</div>}
            </div>
          </div>
          {actions && <div className="topbar-actions">{actions}</div>}
        </header>

        <main className="page-wrap">{children}</main>
      </div>

      {/* Mobile bottom tab bar for Borrower (matches Stitch mobile screen 69be9b14) */}
      {role === 'BORROWER' && (
        <nav className="mobile-bottom-nav" aria-label="Navegación móvil prestatario">
          {borrowerNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'active' : '')}>
                <Icon size={18} />
                <span>{item.label.replace('Mi ', '').replace('Directorio ', '')}</span>
              </NavLink>
            );
          })}
        </nav>
      )}
    </div>
  );
}
