import Purchases from '@revenuecat/purchases-js';

let isConfigured = false;

// Initialize RevenueCat
export const initializeRevenueCat = async (userId) => {
  if (isConfigured) return;
  
  try {
    await Purchases.configure("YOUR_REVENUECAT_API_KEY", userId || null);
    isConfigured = true;
    console.log('RevenueCat configured successfully');
  } catch (error) {
    console.error('RevenueCat configuration error:', error);
  }
};

// Check subscription status
export const checkEntitlements = async () => {
  try {
    const customerInfo = await Purchases.getSharedInstance().getCustomerInfo();
    return {
      isProUser: customerInfo.entitlements.active["pro"] !== undefined,
      customerInfo
    };
  } catch (error) {
    console.error('RevenueCat entitlement check error:', error);
    return { isProUser: false, customerInfo: null };
  }
};

// Get available offerings
export const getOfferings = async () => {
  try {
    const offerings = await Purchases.getSharedInstance().getOfferings();
    return offerings.current;
  } catch (error) {
    console.error('RevenueCat offerings error:', error);
    return null;
  }
};

// Purchase a package
export const purchasePackage = async (packageToPurchase) => {
  try {
    const { customerInfo } = await Purchases.getSharedInstance().purchase({ rcPackage: packageToPurchase });
    return {
      success: true,
      isProUser: customerInfo.entitlements.active["pro"] !== undefined,
      customerInfo
    };
  } catch (error) {
    console.error('RevenueCat purchase error:', error);
    return {
      success: false,
      error: error.message,
      isProUser: false
    };
  }
};

// Restore purchases
export const restorePurchases = async () => {
  try {
    const customerInfo = await Purchases.getSharedInstance().restorePurchases();
    return {
      success: true,
      isProUser: customerInfo.entitlements.active["pro"] !== undefined,
      customerInfo
    };
  } catch (error) {
    console.error('RevenueCat restore error:', error);
    return {
      success: false,
      error: error.message,
      isProUser: false
    };
  }
};

// Plan configurations for Japanese market
export const SUBSCRIPTION_PLANS = {
  starter: {
    id: 'starter_monthly',
    name: 'スタータープラン',
    nameEn: 'Starter Plan',
    price: '¥2,980',
    interval: '月額',
    intervalEn: '/month',
    features: [
      '最大100名のクライアント管理',
      '基本的な予約管理',
      'サービス履歴記録',
      'モバイル対応'
    ],
    featuresEn: [
      'Up to 100 clients',
      'Basic appointment booking',
      'Service history tracking',
      'Mobile responsive'
    ]
  },
  pro: {
    id: 'pro_monthly',
    name: 'プロプラン',
    nameEn: 'Pro Plan', 
    price: '¥4,980',
    interval: '月額',
    intervalEn: '/month',
    features: [
      '無制限クライアント管理',
      '高度な分析レポート',
      '在庫管理システム',
      'スタッフスケジュール管理',
      '売上追跡・請求書発行',
      '顧客コミュニケーション機能'
    ],
    featuresEn: [
      'Unlimited clients',
      'Advanced analytics',
      'Inventory management',
      'Staff scheduling',
      'Revenue tracking & invoicing',
      'Client communication'
    ]
  }
};