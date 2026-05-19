import React, { useState, useEffect } from 'react';
import { Calendar, Users, BarChart3, Package, Settings, LogOut, Crown, Sparkles, Menu, X, Globe } from 'lucide-react';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { checkEntitlements } from '../lib/revenuecat';

export default function Sidebar({ currentPage, onNavigate, language = 'ja', onLanguageChange }) {
  const [user, setUser] = useState(null);
  const [isProUser, setIsProUser] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      setUser(user);
      if (user) {
        const hasPro = await checkEntitlements();
        setIsProUser(hasPro);
      }
      setIsLoading(false);
    });
    
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const text = {
    ja: {
      dashboard: 'ダッシュボード',
      calendar: 'カレンダー', 
      clients: 'クライアント',
      analytics: 'アナリティクス',
      inventory: '在庫管理',
      settings: '設定',
      upgrade: 'プロにアップグレード',
      logout: 'ログアウト',
      welcome: 'おかえりなさい',
      proUser: 'プロユーザー',
      freeUser: 'フリーユーザー',
      tagline: '美しさを、データで支える'
    },
    en: {
      dashboard: 'Dashboard',
      calendar: 'Calendar',
      clients: 'Clients', 
      analytics: 'Analytics',
      inventory: 'Inventory',
      settings: 'Settings',
      upgrade: 'Upgrade to Pro',
      logout: 'Logout',
      welcome: 'Welcome back',
      proUser: 'Pro User',
      freeUser: 'Free User',
      tagline: 'Beauty backed by data'
    }
  };

  const t = text[language];

  const menuItems = [
    { id: 'dashboard', label: t.dashboard, icon: BarChart3, premium: false },
    { id: 'calendar', label: t.calendar, icon: Calendar, premium: false },
    { id: 'clients', label: t.clients, icon: Users, premium: false },
    { id: 'analytics', label: t.analytics, icon: BarChart3, premium: true },
    { id: 'inventory', label: t.inventory, icon: Package, premium: true },
    { id: 'settings', label: t.settings, icon: Settings, premium: false }
  ];

  const handleMenuClick = (itemId) => {
    const item = menuItems.find(m => m.id === itemId);
    if (item && item.premium && !isProUser) {
      // Show upgrade prompt instead of navigating
      return;
    }
    onNavigate(itemId);
    setIsOpen(false); // Close mobile menu
  };

  if (isLoading) {
    return (
      <div className="sidebar loading">
        <div className="loading-content">
          <Sparkles className="spinner" size={24} />
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Mobile Menu Button */}
      <button className="mobile-menu-btn" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Overlay for mobile */}
      {isOpen && <div className="sidebar-overlay" onClick={() => setIsOpen(false)} />}

      {/* Sidebar */}
      <div className={`sidebar ${isOpen ? 'open' : ''}`}>
        {/* Background glow */}
        <div className="sidebar-glow" />
        
        {/* Header */}
        <div className="sidebar-header">
          <div className="logo-section">
            <div className="logo-icon">
              <Sparkles size={24} />
            </div>
            <div className="logo-text">
              <div className="app-name">SalonFlow Pro</div>
              <div className="tagline">{t.tagline}</div>
            </div>
          </div>
        </div>

        {/* User Profile */}
        {user && (
          <div className="user-profile">
            <div className="user-avatar">
              {user.photoURL ? (
                <img src={user.photoURL} alt="Avatar" />
              ) : (
                <div className="avatar-placeholder">
                  {user.displayName?.[0] || user.email?.[0] || 'U'}
                </div>
              )}
            </div>
            <div className="user-info">
              <div className="user-name">
                {user.displayName || user.email?.split('@')[0] || 'User'}
              </div>
              <div className="user-status">
                <div className={`status-badge ${isProUser ? 'pro' : 'free'}`}>
                  {isProUser && <Crown size={10} />}
                  <span>{isProUser ? t.proUser : t.freeUser}</span>
                </div>
              </div>
              <div className="welcome-text">{t.welcome}</div>
            </div>
          </div>
        )}

        {/* Navigation Menu */}
        <nav className="sidebar-nav">
          <div className="nav-section">
            <div className="nav-label">WORKSPACE</div>
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              const isLocked = item.premium && !isProUser;
              
              return (
                <button
                  key={item.id}
                  className={`nav-item ${isActive ? 'active' : ''} ${isLocked ? 'locked' : ''}`}
                  onClick={() => handleMenuClick(item.id)}
                  disabled={isLocked}
                >
                  <div className="nav-icon">
                    <Icon size={18} />
                  </div>
                  <span className="nav-text">{item.label}</span>
                  {isLocked && (
                    <div className="lock-badge">
                      <Crown size={10} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Upgrade Section */}
        {!isProUser && (
          <div className="upgrade-section">
            <div className="upgrade-card">
              <div className="upgrade-icon">
                <Crown size={20} />
              </div>
              <div className="upgrade-content">
                <div className="upgrade-title">{t.upgrade}</div>
                <div className="upgrade-desc">
                  {language === 'ja' ? '無制限のクライアント管理と高度な分析機能' : 'Unlimited clients & advanced analytics'}
                </div>
              </div>
              <button className="upgrade-btn">
                <Sparkles size={12} />
                <span>{language === 'ja' ? '今すぐ' : 'Upgrade'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Language & Actions */}
        <div className="sidebar-footer">
          {/* Language Toggle */}
          <div className="language-section">
            <div className="section-label">LANGUAGE</div>
            <div className="language-toggle">
              <button
                className={`lang-btn ${language === 'ja' ? 'active' : ''}`}
                onClick={() => onLanguageChange('ja')}
              >
                <Globe size={12} />
                <span>日本語</span>
              </button>
              <button
                className={`lang-btn ${language === 'en' ? 'active' : ''}`}
                onClick={() => onLanguageChange('en')}
              >
                <Globe size={12} />
                <span>English</span>
              </button>
            </div>
          </div>

          {/* Logout */}
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={16} />
            <span>{t.logout}</span>
          </button>
        </div>
      </div>

      <style jsx>{`
        .mobile-menu-btn {
          display: none;
          position: fixed;
          top: 20px;
          left: 20px;
          z-index: 1001;
          padding: 12px;
          background: rgba(158, 196, 168, 0.1);
          border: 0.5px solid rgba(158, 196, 168, 0.25);
          border-radius: 12px;
          color: #9ec4a8;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .mobile-menu-btn:hover {
          background: rgba(158, 196, 168, 0.18);
          border-color: rgba(158, 196, 168, 0.4);
        }

        .sidebar-overlay {
          display: none;
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(11, 11, 15, 0.8);
          backdrop-filter: blur(4px);
          z-index: 999;
        }

        .sidebar {
          position: fixed;
          top: 0;
          left: 0;
          width: 320px;
          height: 100vh;
          background: rgba(11, 11, 15, 0.95);
          border-right: 0.5px solid rgba(158, 196, 168, 0.18);
          backdrop-filter: blur(20px);
          display: flex;
          flex-direction: column;
          z-index: 1000;
          overflow-y: auto;
          transition: transform 0.3s ease;
        }

        .sidebar.loading {
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .loading-content {
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .spinner {
          color: #9ec4a8;
          animation: spin 2s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .sidebar-glow {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 200px;
          background: radial-gradient(ellipse at center top, rgba(158, 196, 168, 0.08) 0%, transparent 70%);
          pointer-events: none;
        }

        .sidebar-header {
          position: relative;
          padding: 32px 24px;
          border-bottom: 0.5px solid rgba(158, 196, 168, 0.1);
        }

        .logo-section {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .logo-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 48px;
          height: 48px;
          background: rgba(158, 196, 168, 0.1);
          border: 0.5px solid rgba(158, 196, 168, 0.25);
          border-radius: 12px;
          color: #9ec4a8;
        }

        .logo-text {
          flex: 1;
        }

        .app-name {
          font-family: 'Cormorant Garamond', serif;
          font-size: 20px;
          font-weight: 300;
          color: rgba(245, 240, 250, 0.92);
          margin-bottom: 2px;
        }

        .tagline {
          font-family: 'Zen Kaku Gothic New', sans-serif;
          font-size: 12px;
          color: rgba(245, 240, 250, 0.45);
          line-height: 1.4;
        }

        .user-profile {
          padding: 24px;
          border-bottom: 0.5px solid rgba(158, 196, 168, 0.1);
        }

        .user-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          margin-bottom: 12px;
          overflow: hidden;
          border: 0.5px solid rgba(158, 196, 168, 0.25);
        }

        .user-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .avatar-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(158, 196, 168, 0.1);
          color: #9ec4a8;
          font-family: 'Space Mono', monospace;
          font-size: 14px;
          font-weight: bold;
        }

        .user-name {
          font-size: 16px;
          font-weight: 400;
          color: rgba(245, 240, 250, 0.92);
          margin-bottom: 6px;
        }

        .user-status {
          margin-bottom: 8px;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          border-radius: 40px;
          font-family: 'Space Mono', monospace;
          font-size: 9px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }

        .status-badge.pro {
          background: rgba(255, 215, 0, 0.1);
          border: 0.5px solid rgba(255, 215, 0, 0.25);
          color: #ffd700;
        }

        .status-badge.free {
          background: rgba(158, 196, 168, 0.06);
          border: 0.5px solid rgba(158, 196, 168, 0.15);
          color: rgba(158, 196, 168, 0.7);
        }

        .welcome-text {
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          color: rgba(245, 240, 250, 0.2);
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }

        .sidebar-nav {
          flex: 1;
          padding: 16px 0;
        }

        .nav-section {
          padding: 0 24px;
        }

        .nav-label {
          font-family: 'Space Mono', monospace;
          font-size: 9px;
          letter-spacing: 0.2em;
          color: rgba(245, 240, 250, 0.2);
          text-transform: uppercase;
          margin: 16px 0 12px 0;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 12px 16px;
          margin-bottom: 4px;
          background: transparent;
          border: none;
          border-radius: 12px;
          color: rgba(245, 240, 250, 0.45);
          cursor: pointer;
          transition: all 0.2s ease;
          text-align: left;
          position: relative;
          overflow: hidden;
        }

        .nav-item:hover:not(.locked) {
          background: rgba(158, 196, 168, 0.06);
          color: rgba(245, 240, 250, 0.7);
        }

        .nav-item.active {
          background: rgba(158, 196, 168, 0.1);
          border: 0.5px solid rgba(158, 196, 168, 0.25);
          color: #9ec4a8;
        }

        .nav-item.active::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 2px;
          height: 100%;
          background: linear-gradient(to bottom, #9ec4a8, #f07a6a);
        }

        .nav-item.locked {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .nav-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 18px;
        }

        .nav-text {
          flex: 1;
          font-size: 14px;
        }

        .lock-badge {
          color: #f07a6a;
          opacity: 0.7;
        }

        .upgrade-section {
          padding: 24px;
          border-top: 0.5px solid rgba(158, 196, 168, 0.1);
        }

        .upgrade-card {
          background: rgba(240, 122, 106, 0.04);
          border: 0.5px solid rgba(240, 122, 106, 0.18);
          border-radius: 16px;
          padding: 20px;
          text-align: center;
        }

        .upgrade-icon {
          display: flex;
          justify-content: center;
          margin-bottom: 12px;
          color: #f07a6a;
        }

        .upgrade-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 16px;
          font-weight: 300;
          color: rgba(245, 240, 250, 0.92);
          margin-bottom: 8px;
        }

        .upgrade-desc {
          font-size: 12px;
          color: rgba(245, 240, 250, 0.45);
          line-height: 1.4;
          margin-bottom: 16px;
        }

        .upgrade-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          background: rgba(240, 122, 106, 0.1);
          border: 0.5px solid rgba(240, 122, 106, 0.35);
          border-radius: 40px;
          color: #f07a6a;
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .upgrade-btn:hover {
          background: rgba(240, 122, 106, 0.18);
          border-color: rgba(240, 122, 106, 0.6);
          transform: translateY(-1px);
        }

        .sidebar-footer {
          padding: 24px;
          border-top: 0.5px solid rgba(158, 196, 168, 0.1);
        }

        .language-section {
          margin-bottom: 20px;
        }

        .section-label {
          font-family: 'Space Mono', monospace;
          font-size: 9px;
          letter-spacing: 0.2em;
          color: rgba(245, 240, 250, 0.2);
          text-transform: uppercase;
          margin-bottom: 12px;
        }

        .language-toggle {
          display: flex;
          gap: 4px;
        }

        .lang-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 8px 12px;
          background: rgba(158, 196, 168, 0.04);
          border: 0.5px solid rgba(158, 196, 168, 0.15);
          border-radius: 8px;
          color: rgba(245, 240, 250, 0.45);
          font-size: 11px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .lang-btn:hover {
          background: rgba(158, 196, 168, 0.08);
          color: rgba(245, 240, 250, 0.7);
        }

        .lang-btn.active {
          background: rgba(158, 196, 168, 0.1);
          border-color: rgba(158, 196, 168, 0.35);
          color: #9ec4a8;
        }

        .logout-btn {
          display: flex;
          align-items: center;
          gap: 10px;
          width: 100%;
          padding: 12px 16px;
          background: rgba(240, 122, 106, 0.04);
          border: 0.5px solid rgba(240, 122, 106, 0.15);
          border-radius: 12px;
          color: rgba(240, 122, 106, 0.8);
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .logout-btn:hover {
          background: rgba(240, 122, 106, 0.1);
          border-color: rgba(240, 122, 106, 0.35);
          color: #f07a6a;
        }

        /* Mobile responsive */
        @media (max-width: 768px) {
          .mobile-menu-btn {
            display: block;
          }

          .sidebar-overlay {
            display: block;
          }

          .sidebar {
            transform: translateX(-100%);
            width: 280px;
          }

          .sidebar.open {
            transform: translateX(0);
          }
        }

        /* Custom scrollbar */
        .sidebar::-webkit-scrollbar {
          width: 4px;
        }

        .sidebar::-webkit-scrollbar-track {
          background: transparent;
        }

        .sidebar::-webkit-scrollbar-thumb {
          background: rgba(158, 196, 168, 0.2);
          border-radius: 2px;
        }

        .sidebar::-webkit-scrollbar-thumb:hover {
          background: rgba(158, 196, 168, 0.3);
        }
      `}</style>
    </>
  );
}