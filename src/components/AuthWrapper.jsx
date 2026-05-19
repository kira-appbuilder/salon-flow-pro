import React, { useState, useEffect, createContext, useContext } from 'react';
import { onAuthStateChanged, signInAnonymously, signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { initializeRevenueCat, checkEntitlements, getOfferings, purchasePackage, SUBSCRIPTION_PLANS } from '../lib/revenuecat';
import { User, Crown, Globe, Zap, ArrowRight, Lock, MessageCircle, Bug, X } from 'lucide-react';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

const AuthWrapper = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isProUser, setIsProUser] = useState(false);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState(localStorage.getItem('salon-language') || 'ja');
  const [showPaywall, setShowPaywall] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [offerings, setOfferings] = useState(null);
  const [purchaseLoading, setPurchaseLoading] = useState(false);

  const texts = {
    ja: {
      welcome: 'SalonFlow Pro へようこそ',
      subtitle: '美しさを、もっと効率的に。',
      description: '日本の美容クリニック・まつげサロン専用の完全な管理システムです。予約管理、顧客データ、売上分析を一つのエレガントなプラットフォームで。',
      signIn: '無料で始める',
      signOut: 'サインアウト',
      freeTrial: '14日間無料トライアル',
      choosePlan: 'プランを選択',
      upgradeTitle: 'プロ機能をアンロック',
      upgradeSubtitle: 'サロンの成長に必要なすべてのツール',
      purchase: '購入する',
      restore: '購入を復元',
      close: '閉じる',
      loading: '読み込み中...',
      error: 'エラーが発生しました',
      success: 'ありがとうございます！',
      feedback: 'フィードバック',
      reportBug: 'バグ報告',
      language: '言語'
    },
    en: {
      welcome: 'Welcome to SalonFlow Pro',
      subtitle: 'Beauty, streamlined.',
      description: 'Complete salon management system designed for Japanese beauty clinics and eyelash salons. Manage appointments, clients, and revenue analytics in one elegant platform.',
      signIn: 'Get Started Free',
      signOut: 'Sign Out',
      freeTrial: '14-day free trial',
      choosePlan: 'Choose Plan',
      upgradeTitle: 'Unlock Pro Features',
      upgradeSubtitle: 'Everything you need to grow your salon',
      purchase: 'Purchase',
      restore: 'Restore Purchases',
      close: 'Close',
      loading: 'Loading...',
      error: 'An error occurred',
      success: 'Thank you!',
      feedback: 'Feedback',
      reportBug: 'Report Bug',
      language: 'Language'
    }
  };

  const t = texts[language];

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      
      if (user) {
        // Initialize RevenueCat with user ID
        await initializeRevenueCat(user.uid);
        
        // Check subscription status
        const { isProUser } = await checkEntitlements();
        setIsProUser(isProUser);
        
        // Load offerings
        const currentOfferings = await getOfferings();
        setOfferings(currentOfferings);
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    localStorage.setItem('salon-language', language);
  }, [language]);

  const handleSignIn = async () => {
    try {
      setLoading(true);
      await signInAnonymously(auth);
    } catch (error) {
      console.error('Sign in error:', error);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setIsProUser(false);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const handlePurchase = async (packageToPurchase) => {
    setPurchaseLoading(true);
    try {
      const result = await purchasePackage(packageToPurchase);
      if (result.success) {
        setIsProUser(result.isProUser);
        setShowPaywall(false);
      }
    } catch (error) {
      console.error('Purchase error:', error);
    } finally {
      setPurchaseLoading(false);
    }
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'ja' ? 'en' : 'ja');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0b0f] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#9ec4a8] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-rgba(245,240,250,0.45)">{t.loading}</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0b0b0f] relative overflow-hidden">
        {/* Background Glow */}
        <div className="absolute top-[-120px] left-1/2 transform -translate-x-1/2 w-[600px] h-[600px] bg-gradient-radial from-[rgba(158,196,168,0.08)] to-transparent pointer-events-none"></div>
        <div className="absolute bottom-[-120px] right-[-100px] w-[400px] h-[400px] bg-gradient-radial from-[rgba(240,122,106,0.06)] to-transparent pointer-events-none"></div>
        
        {/* Language Toggle */}
        <div className="absolute top-6 right-6 z-10">
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-rgba(158,196,168,0.1) border border-rgba(158,196,168,0.35) text-[#9ec4a8] text-sm transition-all duration-200 hover:bg-rgba(158,196,168,0.18) hover:border-rgba(158,196,168,0.6) hover:transform hover:-translate-y-0.5"
          >
            <Globe className="w-4 h-4" />
            <span className="font-mono text-xs uppercase tracking-wider">{language}</span>
          </button>
        </div>

        <div className="container max-w-2xl mx-auto px-6 py-16 flex flex-col items-center text-center">
          {/* Header */}
          <div className="mb-12 animate-fadeInUp">
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#9ec4a8] to-[#f07a6a] flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h1 className="font-serif text-4xl font-light text-rgba(245,240,250,0.92) tracking-tight">
                SalonFlow Pro
              </h1>
            </div>
            
            <h2 className="font-serif text-2xl font-light text-rgba(245,240,250,0.92) mb-4 animate-fadeInUp [animation-delay:0.15s] [animation-fill-mode:both]">
              {t.welcome}
            </h2>
            
            <p className="font-serif text-lg text-[#9ec4a8] italic mb-6 animate-fadeInUp [animation-delay:0.3s] [animation-fill-mode:both]">
              {t.subtitle}
            </p>
            
            <p className="text-rgba(245,240,250,0.65) leading-relaxed max-w-lg mx-auto animate-fadeInUp [animation-delay:0.45s] [animation-fill-mode:both]">
              {t.description}
            </p>
          </div>

          {/* CTA */}
          <div className="space-y-4 animate-fadeInUp [animation-delay:0.6s] [animation-fill-mode:both]">
            <button
              onClick={handleSignIn}
              className="group flex items-center gap-3 px-8 py-4 rounded-full bg-rgba(158,196,168,0.1) border border-rgba(158,196,168,0.35) text-[#9ec4a8] font-medium transition-all duration-200 hover:bg-rgba(158,196,168,0.18) hover:border-rgba(158,196,168,0.6) hover:transform hover:-translate-y-0.5 active:transform active:scale-98"
            >
              <span>{t.signIn}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </button>
            
            <div className="flex items-center gap-2 text-xs text-rgba(245,240,250,0.45) font-mono uppercase tracking-wider">
              <div className="w-2 h-2 bg-[#f07a6a] rounded-full animate-pulse"></div>
              {t.freeTrial}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 flex items-center gap-4">
          <button
            onClick={() => setShowFeedback(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-full bg-rgba(245,240,250,0.03) border border-rgba(245,240,250,0.1) text-rgba(245,240,250,0.45) text-xs font-mono uppercase tracking-wider hover:border-rgba(245,240,250,0.2) transition-colors"
          >
            <MessageCircle className="w-3 h-3" />
            {t.feedback}
          </button>
          <button className="flex items-center gap-2 px-3 py-2 rounded-full bg-rgba(245,240,250,0.03) border border-rgba(245,240,250,0.1) text-rgba(245,240,250,0.45) text-xs font-mono uppercase tracking-wider hover:border-rgba(245,240,250,0.2) transition-colors">
            <Bug className="w-3 h-3" />
            {t.reportBug}
          </button>
        </div>
      </div>
    );
  }

  const contextValue = {
    user,
    isProUser,
    language,
    setLanguage,
    showPaywall: () => setShowPaywall(true),
    texts: t
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
      
      {/* Paywall Modal */}
      {showPaywall && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-[#0b0b0f] border border-rgba(158,196,168,0.18) rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            {/* Header */}
            <div className="p-6 border-b border-rgba(158,196,168,0.18)">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif text-2xl font-light text-rgba(245,240,250,0.92)">
                  {t.upgradeTitle}
                </h3>
                <button
                  onClick={() => setShowPaywall(false)}
                  className="p-2 rounded-full hover:bg-rgba(245,240,250,0.06) transition-colors"
                >
                  <X className="w-5 h-5 text-rgba(245,240,250,0.45)" />
                </button>
              </div>
              <p className="text-rgba(245,240,250,0.65)">{t.upgradeSubtitle}</p>
            </div>
            
            {/* Plans */}
            <div className="p-6 space-y-4">
              {Object.values(SUBSCRIPTION_PLANS).map((plan) => (
                <div
                  key={plan.id}
                  className="relative overflow-hidden rounded-xl bg-rgba(158,196,168,0.04) border border-rgba(158,196,168,0.18) p-6 hover:border-rgba(158,196,168,0.35) transition-colors"
                >
                  {plan.id === 'pro_monthly' && (
                    <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-[#9ec4a8] to-[#f07a6a]"></div>
                  )}
                  
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-serif text-xl font-light text-rgba(245,240,250,0.92)">
                          {language === 'ja' ? plan.name : plan.nameEn}
                        </h4>
                        {plan.id === 'pro_monthly' && (
                          <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-rgba(158,196,168,0.1) border border-rgba(158,196,168,0.2)">
                            <Crown className="w-3 h-3 text-[#9ec4a8]" />
                            <span className="text-xs text-[#9ec4a8] font-mono uppercase tracking-wide">推奨</span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-medium text-rgba(245,240,250,0.92)">{plan.price}</span>
                        <span className="text-sm text-rgba(245,240,250,0.45)">
                          {language === 'ja' ? plan.interval : plan.intervalEn}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <ul className="space-y-2 mb-6">
                    {(language === 'ja' ? plan.features : plan.featuresEn).map((feature, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm text-rgba(245,240,250,0.65)">
                        <div className="w-1.5 h-1.5 bg-[#9ec4a8] rounded-full flex-shrink-0"></div>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  
                  <button
                    onClick={() => offerings && handlePurchase(offerings.availablePackages.find(p => p.identifier === plan.id))}
                    disabled={purchaseLoading}
                    className="w-full py-3 rounded-full bg-rgba(158,196,168,0.1) border border-rgba(158,196,168,0.35) text-[#9ec4a8] font-medium transition-all duration-200 hover:bg-rgba(158,196,168,0.18) hover:border-rgba(158,196,168,0.6) disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {purchaseLoading ? t.loading : t.purchase}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      {showFeedback && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-[#0b0b0f] border border-rgba(158,196,168,0.18) rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-xl font-light text-rgba(245,240,250,0.92)">{t.feedback}</h3>
              <button
                onClick={() => setShowFeedback(false)}
                className="p-2 rounded-full hover:bg-rgba(245,240,250,0.06) transition-colors"
              >
                <X className="w-5 h-5 text-rgba(245,240,250,0.45)" />
              </button>
            </div>
            <textarea
              placeholder={language === 'ja' ? 'ご意見をお聞かせください...' : 'Share your feedback...'}
              className="w-full h-32 p-4 bg-rgba(158,196,168,0.04) border border-rgba(158,196,168,0.18) rounded-xl text-rgba(245,240,250,0.92) placeholder-rgba(245,240,250,0.45) resize-none focus:border-rgba(158,196,168,0.45) focus:outline-none transition-colors"
            ></textarea>
            <button className="w-full mt-4 py-3 rounded-full bg-rgba(158,196,168,0.1) border border-rgba(158,196,168,0.35) text-[#9ec4a8] font-medium transition-all duration-200 hover:bg-rgba(158,196,168,0.18) hover:border-rgba(158,196,168,0.6)">
              {language === 'ja' ? '送信' : 'Send'}
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fadeInUp {
          animation: fadeInUp 0.6s ease both;
        }
        
        .bg-gradient-radial {
          background: radial-gradient(ellipse, var(--tw-gradient-stops));
        }
      `}</style>
    </AuthContext.Provider>
  );
};

export default AuthWrapper;