import React, { createContext, useContext, useState, useEffect } from 'react'
import { auth } from './lib/firebase'
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth'
import { checkEntitlements, initializeRevenueCat } from './lib/revenuecat'
import Dashboard from './components/Dashboard'
import AppointmentCalendar from './components/AppointmentCalendar'
import ClientManager from './components/ClientManager'
import Analytics from './components/Analytics'
import Sidebar from './components/Sidebar'
import { Globe, MessageCircle, Bug } from 'lucide-react'

// Language Context
const LanguageContext = createContext()

export const useLanguage = () => {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }
  return context
}

const translations = {
  en: {
    appName: 'SalonFlow Pro',
    tagline: 'Professional salon management, refined.',
    subtitle: '美しさを管理する。プロの流れ。',
    dashboard: 'Dashboard',
    appointments: 'Appointments',
    clients: 'Clients',
    analytics: 'Analytics',
    upgrade: 'Upgrade to Pro',
    feedback: 'Feedback',
    reportBug: 'Report Bug',
    premium: 'Premium Feature',
    premiumMessage: 'Upgrade to Pro to unlock advanced analytics and unlimited clients.',
    freeTrialBadge: 'Free Trial'
  },
  ja: {
    appName: 'SalonFlow Pro',
    tagline: 'プロのサロン管理、洗練された体験。',
    subtitle: 'Beautiful management for beautiful spaces.',
    dashboard: 'ダッシュボード',
    appointments: '予約管理',
    clients: '顧客管理',
    analytics: 'アナリティクス',
    upgrade: 'プロにアップグレード',
    feedback: 'フィードバック',
    reportBug: 'バグ報告',
    premium: 'プレミアム機能',
    premiumMessage: 'プロプランにアップグレードして、高度な分析機能と無制限の顧客管理をお楽しみください。',
    freeTrialBadge: '無料トライアル'
  }
}

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [language, setLanguage] = useState('en')
  const [isPro, setIsPro] = useState(false)
  const [currentView, setCurrentView] = useState('dashboard')

  const t = translations[language]

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user)
        
        try {
          // Initialize RevenueCat with user ID
          await initializeRevenueCat(user.uid)
          
          // Check subscription status
          const entitlementResult = await checkEntitlements()
          setIsPro(entitlementResult.isProUser)
        } catch (error) {
          console.error('Error checking subscription status:', error)
          setIsPro(false)
        }
      } else {
        // Anonymous sign-in for demo purposes
        try {
          await signInAnonymously(auth)
        } catch (error) {
          console.error('Anonymous auth failed:', error)
        }
      }
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'ja' : 'en')
  }

  const handleFeedback = () => {
    window.open('https://forms.gle/feedback', '_blank')
  }

  const handleBugReport = () => {
    window.open('https://github.com/issues/new', '_blank')
  }

  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-content">
          <div className="loading-glow"></div>
          <h1 className="loading-title">SalonFlow Pro</h1>
          <div className="loading-subtitle">美しさを管理する</div>
        </div>
      </div>
    )
  }

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard isPro={isPro} />
      case 'appointments':
        return <AppointmentCalendar isPro={isPro} />
      case 'clients':
        return <ClientManager isPro={isPro} />
      case 'analytics':
        return <Analytics isPro={isPro} />
      default:
        return <Dashboard isPro={isPro} />
    }
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      <div className="app">
        <div className="app-background">
          <div className="bg-glow top"></div>
          <div className="bg-glow bottom"></div>
        </div>

        <div className="app-container">
          {/* Header */}
          <header className="app-header">
            <div className="header-content">
              <div className="brand">
                <h1 className="brand-name">{t.appName}</h1>
                <div className="brand-tagline">{t.tagline}</div>
                <div className="brand-subtitle">{t.subtitle}</div>
              </div>
              
              <div className="header-controls">
                {!isPro && (
                  <div className="trial-badge">
                    <span className="badge-text">{t.freeTrialBadge}</span>
                  </div>
                )}
                
                <button className="lang-toggle" onClick={toggleLanguage}>
                  <Globe size={14} />
                  <span>{language.toUpperCase()}</span>
                </button>
              </div>
            </div>
          </header>

          <div className="app-layout">
            {/* Sidebar */}
            <Sidebar 
              currentView={currentView}
              setCurrentView={setCurrentView}
              isPro={isPro}
            />

            {/* Main Content */}
            <main className="main-content">
              {renderCurrentView()}
            </main>
          </div>

          {/* Footer Utils */}
          <div className="footer-utils">
            <div className="util-divider"></div>
            <div className="util-buttons">
              <button className="util-button" onClick={handleFeedback}>
                <MessageCircle size={12} />
                <span>{t.feedback}</span>
              </button>
              <button className="util-button" onClick={handleBugReport}>
                <Bug size={12} />
                <span>{t.reportBug}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </LanguageContext.Provider>
  )
}

export default App