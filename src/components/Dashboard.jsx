import { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from '../lib/firebase';
import { collection, query, where, orderBy, limit, getDocs, onSnapshot } from 'firebase/firestore';
import { checkEntitlements } from '../lib/revenuecat';
import { Calendar, Users, DollarSign, TrendingUp, Clock, Star, Lock, Globe } from 'lucide-react';

const Dashboard = () => {
  const [user] = useAuthState(auth);
  const [isPro, setIsPro] = useState(false);
  const [language, setLanguage] = useState('en');
  const [stats, setStats] = useState({
    todayAppointments: 0,
    totalClients: 0,
    monthlyRevenue: 0,
    avgRating: 0
  });
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkPro = async () => {
      if (user) {
        const proStatus = await checkEntitlements();
        setIsPro(proStatus);
      }
    };
    checkPro();
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const fetchDashboardData = async () => {
      try {
        // Fetch today's appointments
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const appointmentsQuery = query(
          collection(db, 'appointments'),
          where('salonId', '==', user.uid),
          where('date', '>=', today),
          where('date', '<', tomorrow)
        );
        
        const appointmentsSnap = await getDocs(appointmentsQuery);
        const todayCount = appointmentsSnap.size;

        // Fetch total clients
        const clientsQuery = query(
          collection(db, 'clients'),
          where('salonId', '==', user.uid)
        );
        const clientsSnap = await getDocs(clientsQuery);
        const clientCount = clientsSnap.size;

        // Fetch recent appointments for timeline
        const recentQuery = query(
          collection(db, 'appointments'),
          where('salonId', '==', user.uid),
          orderBy('createdAt', 'desc'),
          limit(5)
        );
        const recentSnap = await getDocs(recentQuery);
        const recent = recentSnap.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        setStats({
          todayAppointments: todayCount,
          totalClients: clientCount,
          monthlyRevenue: isPro ? 125800 : 0, // Mock data for demo
          avgRating: 4.8
        });
        setRecentAppointments(recent);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user, isPro]);

  const text = {
    en: {
      title: 'Dashboard',
      subtitle: 'ダッシュボード — あなたのサロンの今',
      todayAppointments: 'Today\'s Appointments',
      totalClients: 'Total Clients',
      monthlyRevenue: 'Monthly Revenue',
      avgRating: 'Average Rating',
      recentActivity: 'Recent Activity',
      upgradePrompt: 'Upgrade to Pro for advanced analytics',
      noActivity: 'No recent appointments',
      welcome: 'Welcome to SalonFlow Pro'
    },
    ja: {
      title: 'ダッシュボード',
      subtitle: 'Dashboard — Your salon at a glance',
      todayAppointments: '本日の予約',
      totalClients: '総顧客数',
      monthlyRevenue: '月間売上',
      avgRating: '平均評価',
      recentActivity: '最近のアクティビティ',
      upgradePrompt: 'Proにアップグレードして詳細分析を',
      noActivity: '最近の予約がありません',
      welcome: 'SalonFlow Proへようこそ'
    }
  };

  const t = text[language];

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Background Glow */}
      <div className="background-glow-top"></div>
      
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-text">
            <div className="eyebrow">SalonFlow Pro</div>
            <h1 className="dashboard-title">{t.title}</h1>
            <p className="dashboard-subtitle">{t.subtitle}</p>
          </div>
          
          <div className="header-controls">
            <button 
              className="lang-toggle"
              onClick={() => setLanguage(lang => lang === 'en' ? 'ja' : 'en')}
            >
              <Globe size={16} />
              <span>{language.toUpperCase()}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card animate-fade-1">
          <div className="stat-icon">
            <Calendar size={20} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{stats.todayAppointments}</div>
            <div className="stat-label">{t.todayAppointments}</div>
          </div>
          <div className="stat-border"></div>
        </div>

        <div className="stat-card animate-fade-2">
          <div className="stat-icon">
            <Users size={20} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{stats.totalClients}</div>
            <div className="stat-label">{t.totalClients}</div>
          </div>
          <div className="stat-border"></div>
        </div>

        <div className="stat-card animate-fade-3">
          <div className="stat-icon">
            <DollarSign size={20} />
          </div>
          <div className="stat-content">
            {isPro ? (
              <>
                <div className="stat-value">¥{stats.monthlyRevenue.toLocaleString()}</div>
                <div className="stat-label">{t.monthlyRevenue}</div>
              </>
            ) : (
              <>
                <div className="stat-value locked">
                  <Lock size={16} />
                  Pro
                </div>
                <div className="stat-label">{t.monthlyRevenue}</div>
              </>
            )}
          </div>
          <div className="stat-border"></div>
        </div>

        <div className="stat-card animate-fade-4">
          <div className="stat-icon">
            <Star size={20} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{stats.avgRating}</div>
            <div className="stat-label">{t.avgRating}</div>
          </div>
          <div className="stat-border"></div>
        </div>
      </div>

      {/* Recent Activity */}
      <section className="recent-activity animate-fade-5">
        <div className="section-header">
          <div className="eyebrow">Activity</div>
          <h2>{t.recentActivity}</h2>
        </div>
        
        <div className="activity-list">
          {recentAppointments.length > 0 ? (
            recentAppointments.map((appointment, index) => (
              <div key={appointment.id} className="activity-item">
                <div className="activity-left-border"></div>
                <div className="activity-content">
                  <div className="activity-main">
                    <span className="activity-client">{appointment.clientName || 'Client'}</span>
                    <span className="activity-service">{appointment.service || 'Service'}</span>
                  </div>
                  <div className="activity-meta">
                    <Clock size={12} />
                    <span>{new Date(appointment.date?.seconds * 1000).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="activity-status">
                  <div className={`status-badge ${appointment.status || 'confirmed'}`}>
                    {appointment.status || 'confirmed'}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="empty-state">
              <Clock size={32} />
              <p>{t.noActivity}</p>
            </div>
          )}
        </div>
      </section>

      {/* Pro Upgrade CTA */}
      {!isPro && (
        <div className="upgrade-cta animate-fade-6">
          <div className="cta-content">
            <TrendingUp size={24} />
            <div>
              <h3>{t.upgradePrompt}</h3>
              <p>Revenue tracking, advanced reports, and more</p>
            </div>
          </div>
          <button className="pill-button primary">
            Upgrade to Pro
          </button>
        </div>
      )}
    </div>
  );
};

export default Dashboard;