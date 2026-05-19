import { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from '../lib/firebase';
import { collection, query, where, addDoc, updateDoc, deleteDoc, doc, onSnapshot, orderBy } from 'firebase/firestore';
import { checkEntitlements } from '../lib/revenuecat';
import { Search, Plus, User, Phone, Mail, Calendar, DollarSign, Star, Edit3, Trash2, Globe, Lock, Filter } from 'lucide-react';

const ClientManager = () => {
  const [user] = useAuthState(auth);
  const [isPro, setIsPro] = useState(false);
  const [language, setLanguage] = useState('en');
  const [clients, setClients] = useState([]);
  const [filteredClients, setFilteredClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' | 'edit' | 'view'
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    birthday: '',
    notes: '',
    preferences: '',
    status: 'active'
  });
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

    const clientsQuery = query(
      collection(db, 'clients'),
      where('salonId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(clientsQuery, (snapshot) => {
      const clientsList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setClients(clientsList);
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  useEffect(() => {
    let filtered = clients;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(client =>
        client.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.phone?.includes(searchTerm)
      );
    }

    // Status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(client => client.status === filterStatus);
    }

    setFilteredClients(filtered);
  }, [clients, searchTerm, filterStatus]);

  const text = {
    en: {
      title: 'Client Manager',
      subtitle: 'クライアント — あなたの顧客管理',
      newClient: 'New Client',
      searchPlaceholder: 'Search clients...',
      allClients: 'All',
      activeClients: 'Active',
      inactiveClients: 'Inactive',
      clientName: 'Client Name',
      phoneNumber: 'Phone Number',
      emailAddress: 'Email Address',
      birthday: 'Birthday',
      notes: 'Notes',
      preferences: 'Preferences',
      status: 'Status',
      active: 'Active',
      inactive: 'Inactive',
      save: 'Save Client',
      cancel: 'Cancel',
      edit: 'Edit',
      delete: 'Delete',
      close: 'Close',
      totalVisits: 'Total Visits',
      totalSpent: 'Total Spent',
      lastVisit: 'Last Visit',
      noClients: 'No clients found',
      upgradePrompt: 'Upgrade to Pro for unlimited clients'
    },
    ja: {
      title: 'クライアント管理',
      subtitle: 'Client Manager — Manage your customers',
      newClient: '新しい顧客',
      searchPlaceholder: '顧客を検索...',
      allClients: '全て',
      activeClients: 'アクティブ',
      inactiveClients: '非アクティブ',
      clientName: '顧客名',
      phoneNumber: '電話番号',
      emailAddress: 'メールアドレス',
      birthday: '誕生日',
      notes: 'メモ',
      preferences: '好み',
      status: 'ステータス',
      active: 'アクティブ',
      inactive: '非アクティブ',
      save: '顧客を保存',
      cancel: 'キャンセル',
      edit: '編集',
      delete: '削除',
      close: '閉じる',
      totalVisits: '総来店数',
      totalSpent: '総利用額',
      lastVisit: '最後の来店',
      noClients: '顧客が見つかりません',
      upgradePrompt: 'Proにアップグレードして無制限顧客管理'
    }
  };

  const t = text[language];

  const handleCreateClient = () => {
    if (!isPro && clients.length >= 10) {
      alert(t.upgradePrompt);
      return;
    }
    
    setModalMode('create');
    setShowModal(true);
    resetForm();
  };

  const handleViewClient = (client) => {
    setSelectedClient(client);
    setFormData({
      name: client.name || '',
      phone: client.phone || '',
      email: client.email || '',
      birthday: client.birthday || '',
      notes: client.notes || '',
      preferences: client.preferences || '',
      status: client.status || 'active'
    });
    setModalMode('view');
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) return;

    try {
      const clientData = {
        ...formData,
        salonId: user.uid,
        updatedAt: new Date()
      };

      if (modalMode === 'create') {
        await addDoc(collection(db, 'clients'), {
          ...clientData,
          createdAt: new Date(),
          totalVisits: 0,
          totalSpent: 0
        });
      } else if (modalMode === 'edit' && selectedClient) {
        await updateDoc(doc(db, 'clients', selectedClient.id), clientData);
      }

      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error saving client:', error);
    }
  };

  const handleDelete = async () => {
    if (!selectedClient) return;

    try {
      await deleteDoc(doc(db, 'clients', selectedClient.id));
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error deleting client:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      phone: '',
      email: '',
      birthday: '',
      notes: '',
      preferences: '',
      status: 'active'
    });
    setSelectedClient(null);
  };

  const getClientStats = (client) => {
    return {
      totalVisits: client.totalVisits || 0,
      totalSpent: client.totalSpent || 0,
      lastVisit: client.lastVisit ? new Date(client.lastVisit.seconds * 1000).toLocaleDateString() : 'Never'
    };
  };

  if (loading) {
    return (
      <div className="client-manager-loading">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="client-manager">
      {/* Background Glow */}
      <div className="background-glow-top"></div>
      
      {/* Header */}
      <header className="client-header">
        <div className="header-content">
          <div className="header-text animate-fade-1">
            <div className="eyebrow">Clients</div>
            <h1 className="client-title">{t.title}</h1>
            <p className="client-subtitle">{t.subtitle}</p>
          </div>
          
          <div className="header-controls animate-fade-2">
            <button 
              className="lang-toggle"
              onClick={() => setLanguage(lang => lang === 'en' ? 'ja' : 'en')}
            >
              <Globe size={16} />
              <span>{language.toUpperCase()}</span>
            </button>
            
            <button className="pill-button primary" onClick={handleCreateClient}>
              <Plus size={16} />
              {t.newClient}
            </button>
          </div>
        </div>
      </header>

      {/* Search and Filters */}
      <div className="client-controls animate-fade-3">
        <div className="search-container">
          <Search size={16} />
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="filter-tabs">
          <button
            className={`filter-tab ${filterStatus === 'all' ? 'active' : ''}`}
            onClick={() => setFilterStatus('all')}
          >
            {t.allClients}
          </button>
          <button
            className={`filter-tab ${filterStatus === 'active' ? 'active' : ''}`}
            onClick={() => setFilterStatus('active')}
          >
            {t.activeClients}
          </button>
          <button
            className={`filter-tab ${filterStatus === 'inactive' ? 'active' : ''}`}
            onClick={() => setFilterStatus('inactive')}
          >
            {t.inactiveClients}
          </button>
        </div>
      </div>

      {/* Client Limit Warning */}
      {!isPro && clients.length >= 10 && (
        <div className="limit-warning animate-fade-4">
          <Lock size={16} />
          <span>{t.upgradePrompt}</span>
        </div>
      )}

      {/* Client List */}
      <div className="client-list animate-fade-5">
        {filteredClients.length > 0 ? (
          filteredClients.map((client) => {
            const stats = getClientStats(client);
            return (
              <div key={client.id} className="client-card" onClick={() => handleViewClient(client)}>
                <div className="client-left-border"></div>
                
                <div className="client-main">
                  <div className="client-header-row">
                    <div className="client-avatar">
                      <User size={20} />
                    </div>
                    <div className="client-name-section">
                      <h3 className="client-name">{client.name}</h3>
                      <div className="client-contact">
                        {client.phone && (
                          <span className="contact-item">
                            <Phone size={12} />
                            {client.phone}
                          </span>
                        )}
                        {client.email && (
                          <span className="contact-item">
                            <Mail size={12} />
                            {client.email}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="client-status">
                      <div className={`status-badge ${client.status}`}>
                        {client.status === 'active' ? t.active : t.inactive}
                      </div>
                    </div>
                  </div>
                  
                  {isPro && (
                    <div className="client-stats">
                      <div className="stat-item">
                        <Calendar size={14} />
                        <span>{t.totalVisits}: {stats.totalVisits}</span>
                      </div>
                      <div className="stat-item">
                        <DollarSign size={14} />
                        <span>{t.totalSpent}: ¥{stats.totalSpent.toLocaleString()}</span>
                      </div>
                      <div className="stat-item">
                        <Star size={14} />
                        <span>{t.lastVisit}: {stats.lastVisit}</span>
                      </div>
                    </div>
                  )}
                  
                  {!isPro && (
                    <div className="stats-locked">
                      <Lock size={14} />
                      <span>Detailed stats available in Pro</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="empty-state">
            <User size={48} />
            <h3>{t.noClients}</h3>
            <p>Start by adding your first client</p>
            <button className="pill-button primary" onClick={handleCreateClient}>
              <Plus size={16} />
              {t.newClient}
            </button>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {modalMode === 'create' ? t.newClient : 
                 modalMode === 'edit' ? t.edit : formData.name}
              </h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            
            <div className="modal-content">
              {modalMode === 'view' && selectedClient ? (
                <div className="client-details">
                  <div className="detail-row">
                    <User size={16} />
                    <span>{formData.name}</span>
                  </div>
                  {formData.phone && (
                    <div className="detail-row">
                      <Phone size={16} />
                      <span>{formData.phone}</span>
                    </div>
                  )}
                  {formData.email && (
                    <div className="detail-row">
                      <Mail size={16} />
                      <span>{formData.email}</span>
                    </div>
                  )}
                  {formData.birthday && (
                    <div className="detail-row">
                      <Calendar size={16} />
                      <span>{formData.birthday}</span>
                    </div>
                  )}
                  {formData.preferences && (
                    <div className="detail-section">
                      <h4>Preferences</h4>
                      <p>{formData.preferences}</p>
                    </div>
                  )}
                  {formData.notes && (
                    <div className="detail-section">
                      <h4>Notes</h4>
                      <p>{formData.notes}</p>
                    </div>
                  )}
                  {isPro && (
                    <div className="client-stats-detail">
                      <h4>Statistics</h4>
                      <div className="stats-grid">
                        <div className="stat">
                          <span className="stat-value">{getClientStats(selectedClient).totalVisits}</span>
                          <span className="stat-label">{t.totalVisits}</span>
                        </div>
                        <div className="stat">
                          <span className="stat-value">¥{getClientStats(selectedClient).totalSpent.toLocaleString()}</span>
                          <span className="stat-label">{t.totalSpent}</span>
                        </div>
                        <div className="stat">
                          <span className="stat-value">{getClientStats(selectedClient).lastVisit}</span>
                          <span className="stat-label">{t.lastVisit}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <form className="client-form">
                  <input
                    type="text"
                    placeholder={t.clientName}
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="form-input"
                  />
                  
                  <div className="form-row-split">
                    <input
                      type="tel"
                      placeholder={t.phoneNumber}
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      className="form-input"
                    />
                    <input
                      type="email"
                      placeholder={t.emailAddress}
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="form-input"
                    />
                  </div>
                  
                  <div className="form-row-split">
                    <input
                      type="date"
                      placeholder={t.birthday}
                      value={formData.birthday}
                      onChange={(e) => setFormData({...formData, birthday: e.target.value})}
                      className="form-input"
                    />
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value})}
                      className="form-select"
                    >
                      <option value="active">{t.active}</option>
                      <option value="inactive">{t.inactive}</option>
                    </select>
                  </div>
                  
                  <textarea
                    placeholder={t.preferences}
                    value={formData.preferences}
                    onChange={(e) => setFormData({...formData, preferences: e.target.value})}
                    className="form-textarea"
                    rows={2}
                  />
                  
                  <textarea
                    placeholder={t.notes}
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    className="form-textarea"
                    rows={3}
                  />
                </form>
              )}
            </div>
            
            <div className="modal-footer">
              {modalMode === 'view' ? (
                <>
                  <button className="pill-button secondary" onClick={() => setModalMode('edit')}>
                    <Edit3 size={14} />
                    {t.edit}
                  </button>
                  <button className="pill-button danger" onClick={handleDelete}>
                    <Trash2 size={14} />
                    {t.delete}
                  </button>
                </>
              ) : (
                <>
                  <button className="pill-button secondary" onClick={() => setShowModal(false)}>
                    {t.cancel}
                  </button>
                  <button className="pill-button primary" onClick={handleSave}>
                    {t.save}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientManager;