import React, { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Users, Calendar, DollarSign, Filter, Lock, Zap } from 'lucide-react';
import { auth } from '../lib/firebase';
import { checkEntitlements } from '../lib/revenuecat';

export default function Analytics() {
  const [isProUser, setIsProUser] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [language, setLanguage] = useState('ja');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadUserStatus() {
      if (auth.currentUser) {
        const hasPro = await checkEntitlements();
        setIsProUser(hasPro);
      }
      setIsLoading(false);
    }
    loadUserStatus();
  }, []);

  // Mock data for demo
  const revenueData = [
    { date: '月', amount: 45000, appointments: 28 },
    { date: '火', amount: 38000, appointments: 24 },
    { date: '水', amount: 52000, appointments: 31 },
    { date: '木', amount: 41000, appointments: 26 },
    { date: '金', amount: 67000, appointments: 39 },
    { date: '土', amount: 89000, appointments: 52 },
    { date: '日', amount: 73000, appointments: 43 }
  ];

  const serviceData = [
    { name: 'アイラッシュ', value: 45, revenue: 180000, color: '#9ec4a8' },
    { name: 'ネイル', value: 25, revenue: 95000, color: '#f07a6a' },
    { name: 'フェイシャル', value: 20, revenue: 120000, color: '#c9a8e0' },
    { name: 'その他', value: 10, revenue: 45000, color: '#7de8e8' }
  ];

  const text = {
    ja: {
      title: 'アナリティクス',
      subtitle: 'サロンの成長を数字で見つめる',
      revenue: '売上高',
      appointments: '予約数',
      clients: 'クライアント',
      growth: '成長率',
      revenueChart: '売上推移',
      serviceBreakdown: 'サービス別売上',
      period: {
        week: '週',
        month: '月',
        year: '年'
      },
      premiumFeature: 'プレミアム機能',
      upgradePrompt: 'プランをアップグレードして詳細分析を解除',
      upgrade: 'アップグレード'
    },
    en: {
      title: 'Analytics',
      subtitle: 'Track your salon\'s growth through data',
      revenue: 'Revenue',
      appointments: 'Appointments',
      clients: 'Clients',
      growth: 'Growth',
      revenueChart: 'Revenue Trends',
      serviceBreakdown: 'Service Breakdown',
      period: {
        week: 'Week',
        month: 'Month',
        year: 'Year'
      },
      premiumFeature: 'Premium Feature',
      upgradePrompt: 'Upgrade your plan to unlock detailed analytics',
      upgrade: 'Upgrade'
    }
  };

  const t = text[language];

  const StatCard = ({ icon: Icon, title, value, change, premium = false }) => (
    <div className="stat-card">
      <div className="stat-header">
        <div className="stat-icon">
          <Icon size={18} />
        </div>
        <div className="stat-meta">{title}</div>
        {premium && !isProUser && (
          <div className="premium-badge">
            <Lock size={10} />
            <span>PRO</span>
          </div>
        )}
      </div>
      <div className="stat-value">
        {premium && !isProUser ? '---' : value}
      </div>
      {change && (isProUser || !premium) && (
        <div className={`stat-change ${change > 0 ? 'positive' : 'negative'}`}>
          <TrendingUp size={12} />
          <span>{change > 0 ? '+' : ''}{change}%</span>
        </div>
      )}
    </div>
  );

  if (isLoading) {
    return (
      <div className="analytics-container loading">
        <div className="loading-spinner">
          <Zap className="spinner-icon" />
        </div>
      </div>
    );
  }

  return (
    <div className="analytics-container">
      {/* Background glow effects */}
      <div className="bg-glow top"></div>
      <div className="bg-glow bottom"></div>

      <div className="analytics-content">
        {/* Header */}
        <div className="section-header">
          <div className="eyebrow">INSIGHTS</div>
          <h1 className="section-title">{t.title}</h1>
          <p className="section-subtitle">{t.subtitle}</p>
        </div>

        {/* Period Filter */}
        <div className="filter-controls">
          <div className="period-pills">
            {Object.entries(t.period).map(([key, label]) => (
              <button
                key={key}
                className={`period-pill ${selectedPeriod === key ? 'active' : ''}`}
                onClick={() => setSelectedPeriod(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Key Metrics */}
        <div className="metrics-grid">
          <StatCard
            icon={DollarSign}
            title={t.revenue}
            value="¥405,000"
            change={12.5}
          />
          <StatCard
            icon={Calendar}
            title={t.appointments}
            value="243"
            change={8.3}
          />
          <StatCard
            icon={Users}
            title={t.clients}
            value="156"
            change={15.2}
            premium={true}
          />
          <StatCard
            icon={TrendingUp}
            title={t.growth}
            value="+18%"
            change={null}
            premium={true}
          />
        </div>

        {/* Revenue Chart */}
        <div className="chart-section">
          <div className="chart-header">
            <h3 className="chart-title">{t.revenueChart}</h3>
            <div className="chart-meta">7 DAYS</div>
          </div>
          <div className="chart-card">
            {!isProUser && (
              <div className="premium-overlay">
                <div className="premium-content">
                  <Lock size={24} />
                  <div className="premium-text">
                    <div className="premium-title">{t.premiumFeature}</div>
                    <div className="premium-desc">{t.upgradePrompt}</div>
                  </div>
                  <button className="upgrade-button">
                    <Zap size={14} />
                    <span>{t.upgrade}</span>
                  </button>
                </div>
              </div>
            )}
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(158, 196, 168, 0.1)" />
                <XAxis 
                  dataKey="date" 
                  stroke="rgba(245, 240, 250, 0.45)"
                  fontSize={12}
                  fontFamily="Space Mono"
                />
                <YAxis 
                  stroke="rgba(245, 240, 250, 0.45)"
                  fontSize={12}
                  fontFamily="Space Mono"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(158, 196, 168, 0.06)',
                    border: '0.5px solid rgba(158, 196, 168, 0.25)',
                    borderRadius: '12px',
                    color: 'rgba(245, 240, 250, 0.92)'
                  }}
                />
                <Bar 
                  dataKey="amount" 
                  fill="rgba(158, 196, 168, 0.6)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Service Breakdown */}
        <div className="chart-section">
          <div className="chart-header">
            <h3 className="chart-title">{t.serviceBreakdown}</h3>
            <div className="chart-meta">THIS MONTH</div>
          </div>
          <div className="chart-card pie-chart">
            <div className="pie-container">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={serviceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {serviceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(158, 196, 168, 0.06)',
                      border: '0.5px solid rgba(158, 196, 168, 0.25)',
                      borderRadius: '12px',
                      color: 'rgba(245, 240, 250, 0.92)'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="pie-legend">
              {serviceData.map((entry, index) => (
                <div key={index} className="legend-item">
                  <div 
                    className="legend-color"
                    style={{ backgroundColor: entry.color }}
                  ></div>
                  <div className="legend-text">
                    <div className="legend-name">{entry.name}</div>
                    <div className="legend-value">¥{entry.revenue.toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Language Toggle */}
        <div className="language-toggle">
          <button
            className={`lang-btn ${language === 'ja' ? 'active' : ''}`}
            onClick={() => setLanguage('ja')}
          >
            日本語
          </button>
          <button
            className={`lang-btn ${language === 'en' ? 'active' : ''}`}
            onClick={() => setLanguage('en')}
          >
            English
          </button>
        </div>
      </div>

      <style jsx>{`
        .analytics-container {
          position: relative;
          min-height: 100vh;
          background: #0b0b0f;
          color: rgba(245, 240, 250, 0.92);
          padding: 48px 24px;
        }

        .analytics-container.loading {
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .loading-spinner {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 60px;
          height: 60px;
          border: 0.5px solid rgba(158, 196, 168, 0.18);
          border-radius: 50%;
          background: rgba(158, 196, 168, 0.04);
        }

        .spinner-icon {
          color: #9ec4a8;
          animation: spin 1.5s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .bg-glow {
          position: absolute;
          pointer-events: none;
          z-index: 0;
        }

        .bg-glow.top {
          top: -120px;
          left: 50%;
          transform: translateX(-50%);
          width: 600px;
          height: 600px;
          background: radial-gradient(ellipse, rgba(158, 196, 168, 0.08) 0%, transparent 70%);
        }

        .bg-glow.bottom {
          bottom: -120px;
          right: -120px;
          width: 400px;
          height: 400px;
          background: radial-gradient(ellipse, rgba(240, 122, 106, 0.06) 0%, transparent 70%);
        }

        .analytics-content {
          position: relative;
          z-index: 1;
          max-width: 900px;
          margin: 0 auto;
          animation: fadeInUp 0.8s ease both;
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .section-header {
          text-align: center;
          margin-bottom: 48px;
          animation: fadeInUp 0.8s ease 0.1s both;
        }

        .eyebrow {
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.25em;
          color: #9ec4a8;
          text-transform: uppercase;
          opacity: 0.7;
          margin-bottom: 12px;
        }

        .section-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 48px;
          font-weight: 300;
          letter-spacing: -0.02em;
          margin: 0 0 8px 0;
          background: linear-gradient(135deg, rgba(245, 240, 250, 0.92), #9ec4a8);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .section-subtitle {
          font-family: 'Zen Kaku Gothic New', sans-serif;
          font-size: 16px;
          font-weight: 300;
          color: rgba(245, 240, 250, 0.45);
          margin: 0;
          line-height: 1.6;
        }

        .filter-controls {
          display: flex;
          justify-content: center;
          margin-bottom: 40px;
          animation: fadeInUp 0.8s ease 0.2s both;
        }

        .period-pills {
          display: flex;
          gap: 8px;
          padding: 4px;
          background: rgba(158, 196, 168, 0.04);
          border: 0.5px solid rgba(158, 196, 168, 0.18);
          border-radius: 40px;
        }

        .period-pill {
          padding: 8px 16px;
          border: none;
          background: transparent;
          color: rgba(245, 240, 250, 0.45);
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          border-radius: 40px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .period-pill:hover {
          color: #9ec4a8;
          background: rgba(158, 196, 168, 0.1);
        }

        .period-pill.active {
          background: rgba(158, 196, 168, 0.18);
          color: #9ec4a8;
          border: 0.5px solid rgba(158, 196, 168, 0.35);
        }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
          margin-bottom: 48px;
          animation: fadeInUp 0.8s ease 0.3s both;
        }

        .stat-card {
          position: relative;
          background: rgba(158, 196, 168, 0.04);
          border: 0.5px solid rgba(158, 196, 168, 0.18);
          border-radius: 16px;
          padding: 20px;
          transition: all 0.3s ease;
          overflow: hidden;
        }

        .stat-card:hover {
          border-color: rgba(158, 196, 168, 0.35);
          background: rgba(158, 196, 168, 0.06);
          transform: translateY(-1px);
        }

        .stat-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 2px;
          height: 100%;
          background: linear-gradient(to bottom, #9ec4a8, #f07a6a);
          opacity: 0.4;
        }

        .stat-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }

        .stat-icon {
          color: #9ec4a8;
          opacity: 0.7;
        }

        .stat-meta {
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.15em;
          color: rgba(245, 240, 250, 0.45);
          text-transform: uppercase;
        }

        .premium-badge {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 4px 8px;
          background: rgba(240, 122, 106, 0.1);
          border: 0.5px solid rgba(240, 122, 106, 0.25);
          border-radius: 40px;
          font-family: 'Space Mono', monospace;
          font-size: 9px;
          color: #f07a6a;
          letter-spacing: 0.1em;
        }

        .stat-value {
          font-family: 'Cormorant Garamond', serif;
          font-size: 32px;
          font-weight: 300;
          margin-bottom: 8px;
          color: rgba(245, 240, 250, 0.92);
        }

        .stat-change {
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.1em;
        }

        .stat-change.positive {
          color: #9ec4a8;
        }

        .stat-change.negative {
          color: #f07a6a;
        }

        .chart-section {
          margin-bottom: 48px;
          animation: fadeInUp 0.8s ease 0.4s both;
        }

        .chart-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }

        .chart-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 24px;
          font-weight: 300;
          margin: 0;
          color: rgba(245, 240, 250, 0.92);
        }

        .chart-meta {
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.15em;
          color: #9ec4a8;
          text-transform: uppercase;
          opacity: 0.7;
        }

        .chart-card {
          position: relative;
          background: rgba(158, 196, 168, 0.04);
          border: 0.5px solid rgba(158, 196, 168, 0.18);
          border-radius: 16px;
          padding: 24px;
          overflow: hidden;
        }

        .premium-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(11, 11, 15, 0.8);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2;
        }

        .premium-content {
          text-align: center;
          max-width: 280px;
        }

        .premium-content svg {
          color: #f07a6a;
          margin-bottom: 16px;
        }

        .premium-title {
          font-family: 'Space Mono', monospace;
          font-size: 11px;
          letter-spacing: 0.15em;
          color: #f07a6a;
          text-transform: uppercase;
          margin-bottom: 8px;
        }

        .premium-desc {
          color: rgba(245, 240, 250, 0.45);
          font-size: 14px;
          line-height: 1.5;
          margin-bottom: 20px;
        }

        .upgrade-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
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

        .upgrade-button:hover {
          background: rgba(240, 122, 106, 0.18);
          border-color: rgba(240, 122, 106, 0.6);
          transform: translateY(-1px);
        }

        .pie-chart {
          display: flex;
          gap: 32px;
          align-items: center;
        }

        .pie-container {
          flex: 1;
        }

        .pie-legend {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .legend-color {
          width: 12px;
          height: 12px;
          border-radius: 50%;
        }

        .legend-text {
          flex: 1;
        }

        .legend-name {
          font-size: 14px;
          color: rgba(245, 240, 250, 0.92);
          margin-bottom: 2px;
        }

        .legend-value {
          font-family: 'Space Mono', monospace;
          font-size: 11px;
          color: rgba(245, 240, 250, 0.45);
          letter-spacing: 0.1em;
        }

        .language-toggle {
          display: flex;
          justify-content: center;
          gap: 8px;
          margin-top: 48px;
          animation: fadeInUp 0.8s ease 0.5s both;
        }

        .lang-btn {
          padding: 8px 16px;
          background: rgba(158, 196, 168, 0.04);
          border: 0.5px solid rgba(158, 196, 168, 0.18);
          border-radius: 40px;
          color: rgba(245, 240, 250, 0.45);
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.15em;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .lang-btn:hover {
          background: rgba(158, 196, 168, 0.1);
          border-color: rgba(158, 196, 168, 0.35);
          color: #9ec4a8;
        }

        .lang-btn.active {
          background: rgba(158, 196, 168, 0.18);
          border-color: rgba(158, 196, 168, 0.45);
          color: #9ec4a8;
        }

        @media (max-width: 768px) {
          .analytics-container {
            padding: 24px 16px;
          }

          .section-title {
            font-size: 36px;
          }

          .metrics-grid {
            grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
            gap: 12px;
          }

          .pie-chart {
            flex-direction: column;
            gap: 24px;
          }

          .chart-card {
            padding: 16px;
          }
        }
      `}</style>
    </div>
  );
}