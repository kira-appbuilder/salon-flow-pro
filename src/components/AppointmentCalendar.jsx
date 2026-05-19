import { useState, useEffect, useCallback } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from '../lib/firebase';
import { collection, query, where, addDoc, updateDoc, deleteDoc, doc, onSnapshot } from 'firebase/firestore';
import { checkEntitlements } from '../lib/revenuecat';
import { Plus, Clock, User, Phone, Mail, Edit3, Trash2, Globe, Lock } from 'lucide-react';

const localizer = momentLocalizer(moment);

const AppointmentCalendar = () => {
  const [user] = useAuthState(auth);
  const [isPro, setIsPro] = useState(false);
  const [language, setLanguage] = useState('en');
  const [appointments, setAppointments] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' | 'edit' | 'view'
  const [formData, setFormData] = useState({
    title: '',
    clientName: '',
    clientPhone: '',
    clientEmail: '',
    service: '',
    duration: 60,
    price: '',
    notes: '',
    start: new Date(),
    end: new Date()
  });
  const [loading, setLoading] = useState(true);

  const services = [
    { id: 'eyelash_extension', name: 'Eyelash Extension', duration: 120, price: 8000 },
    { id: 'eyelash_perm', name: 'Eyelash Perm', duration: 90, price: 6000 },
    { id: 'eyebrow_wax', name: 'Eyebrow Wax', duration: 45, price: 4000 },
    { id: 'facial_basic', name: 'Basic Facial', duration: 60, price: 7000 },
    { id: 'facial_premium', name: 'Premium Facial', duration: 90, price: 12000 }
  ];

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

    const appointmentsQuery = query(
      collection(db, 'appointments'),
      where('salonId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(appointmentsQuery, (snapshot) => {
      const appointmentsList = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          start: data.start?.toDate() || new Date(),
          end: data.end?.toDate() || new Date()
        };
      });
      setAppointments(appointmentsList);
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const text = {
    en: {
      title: 'Appointment Calendar',
      subtitle: 'カレンダー — あなたのスケジュール管理',
      newAppointment: 'New Appointment',
      clientName: 'Client Name',
      clientPhone: 'Phone Number',
      clientEmail: 'Email Address',
      service: 'Service',
      duration: 'Duration (minutes)',
      price: 'Price (¥)',
      notes: 'Notes',
      save: 'Save Appointment',
      cancel: 'Cancel',
      edit: 'Edit',
      delete: 'Delete',
      close: 'Close',
      selectService: 'Select a service...',
      upgradePrompt: 'Upgrade to Pro for unlimited appointments'
    },
    ja: {
      title: 'アポイントメントカレンダー',
      subtitle: 'Calendar — Manage your schedule',
      newAppointment: '新しい予約',
      clientName: 'お客様名',
      clientPhone: '電話番号',
      clientEmail: 'メールアドレス',
      service: 'サービス',
      duration: '所要時間（分）',
      price: '料金（¥）',
      notes: 'メモ',
      save: '予約を保存',
      cancel: 'キャンセル',
      edit: '編集',
      delete: '削除',
      close: '閉じる',
      selectService: 'サービスを選択...',
      upgradePrompt: 'Proにアップグレードして無制限予約'
    }
  };

  const t = text[language];

  const handleSelectSlot = useCallback(({ start, end }) => {
    if (!isPro && appointments.length >= 5) {
      alert(t.upgradePrompt);
      return;
    }
    
    setFormData({
      ...formData,
      start,
      end,
      title: ''
    });
    setModalMode('create');
    setShowModal(true);
  }, [formData, isPro, appointments.length, t.upgradePrompt]);

  const handleSelectEvent = useCallback((event) => {
    setSelectedEvent(event);
    setFormData({
      title: event.title || '',
      clientName: event.clientName || '',
      clientPhone: event.clientPhone || '',
      clientEmail: event.clientEmail || '',
      service: event.service || '',
      duration: event.duration || 60,
      price: event.price || '',
      notes: event.notes || '',
      start: event.start,
      end: event.end
    });
    setModalMode('view');
    setShowModal(true);
  }, []);

  const handleServiceChange = (serviceId) => {
    const service = services.find(s => s.id === serviceId);
    if (service) {
      const newEnd = new Date(formData.start);
      newEnd.setMinutes(newEnd.getMinutes() + service.duration);
      
      setFormData({
        ...formData,
        service: serviceId,
        duration: service.duration,
        price: service.price,
        end: newEnd,
        title: `${formData.clientName} - ${service.name}`
      });
    }
  };

  const handleSave = async () => {
    if (!formData.clientName || !formData.service) return;

    try {
      const appointmentData = {
        ...formData,
        salonId: user.uid,
        createdAt: new Date(),
        status: 'confirmed'
      };

      if (modalMode === 'create') {
        await addDoc(collection(db, 'appointments'), appointmentData);
      } else if (modalMode === 'edit' && selectedEvent) {
        await updateDoc(doc(db, 'appointments', selectedEvent.id), appointmentData);
      }

      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error saving appointment:', error);
    }
  };

  const handleDelete = async () => {
    if (!selectedEvent) return;

    try {
      await deleteDoc(doc(db, 'appointments', selectedEvent.id));
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error deleting appointment:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      clientName: '',
      clientPhone: '',
      clientEmail: '',
      service: '',
      duration: 60,
      price: '',
      notes: '',
      start: new Date(),
      end: new Date()
    });
    setSelectedEvent(null);
  };

  if (loading) {
    return (
      <div className="calendar-loading">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="appointment-calendar">
      {/* Background Glow */}
      <div className="background-glow-top"></div>
      
      {/* Header */}
      <header className="calendar-header">
        <div className="header-content">
          <div className="header-text animate-fade-1">
            <div className="eyebrow">Schedule</div>
            <h1 className="calendar-title">{t.title}</h1>
            <p className="calendar-subtitle">{t.subtitle}</p>
          </div>
          
          <div className="header-controls animate-fade-2">
            <button 
              className="lang-toggle"
              onClick={() => setLanguage(lang => lang === 'en' ? 'ja' : 'en')}
            >
              <Globe size={16} />
              <span>{language.toUpperCase()}</span>
            </button>
            
            <button 
              className="pill-button primary"
              onClick={() => {
                if (!isPro && appointments.length >= 5) {
                  alert(t.upgradePrompt);
                  return;
                }
                setModalMode('create');
                setShowModal(true);
              }}
            >
              <Plus size={16} />
              {t.newAppointment}
            </button>
          </div>
        </div>
      </header>

      {/* Calendar */}
      <div className="calendar-container animate-fade-3">
        {!isPro && appointments.length >= 5 && (
          <div className="limit-warning">
            <Lock size={16} />
            <span>{t.upgradePrompt}</span>
          </div>
        )}
        
        <Calendar
          localizer={localizer}
          events={appointments}
          startAccessor="start"
          endAccessor="end"
          style={{ height: 600 }}
          onSelectSlot={handleSelectSlot}
          onSelectEvent={handleSelectEvent}
          selectable
          views={['month', 'week', 'day']}
          defaultView="week"
          step={15}
          timeslots={4}
          eventPropGetter={(event) => ({
            className: 'calendar-event',
            style: {
              backgroundColor: 'rgba(158, 196, 168, 0.15)',
              border: '1px solid rgba(158, 196, 168, 0.3)',
              color: 'rgba(245, 240, 250, 0.92)'
            }
          })}
        />
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {modalMode === 'create' ? t.newAppointment : 
                 modalMode === 'edit' ? t.edit : formData.clientName}
              </h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            
            <div className="modal-content">
              {modalMode === 'view' ? (
                <div className="appointment-details">
                  <div className="detail-row">
                    <User size={16} />
                    <span>{formData.clientName}</span>
                  </div>
                  {formData.clientPhone && (
                    <div className="detail-row">
                      <Phone size={16} />
                      <span>{formData.clientPhone}</span>
                    </div>
                  )}
                  {formData.clientEmail && (
                    <div className="detail-row">
                      <Mail size={16} />
                      <span>{formData.clientEmail}</span>
                    </div>
                  )}
                  <div className="detail-row">
                    <Clock size={16} />
                    <span>{moment(formData.start).format('MMMM DD, YYYY HH:mm')} - {moment(formData.end).format('HH:mm')}</span>
                  </div>
                  {formData.service && (
                    <div className="detail-row">
                      <span>Service: {services.find(s => s.id === formData.service)?.name}</span>
                    </div>
                  )}
                  {formData.price && (
                    <div className="detail-row">
                      <span>Price: ¥{formData.price}</span>
                    </div>
                  )}
                  {formData.notes && (
                    <div className="detail-notes">
                      <p>{formData.notes}</p>
                    </div>
                  )}
                </div>
              ) : (
                <form className="appointment-form">
                  <div className="form-row">
                    <input
                      type="text"
                      placeholder={t.clientName}
                      value={formData.clientName}
                      onChange={(e) => setFormData({...formData, clientName: e.target.value})}
                      className="form-input"
                    />
                  </div>
                  
                  <div className="form-row-split">
                    <input
                      type="tel"
                      placeholder={t.clientPhone}
                      value={formData.clientPhone}
                      onChange={(e) => setFormData({...formData, clientPhone: e.target.value})}
                      className="form-input"
                    />
                    <input
                      type="email"
                      placeholder={t.clientEmail}
                      value={formData.clientEmail}
                      onChange={(e) => setFormData({...formData, clientEmail: e.target.value})}
                      className="form-input"
                    />
                  </div>
                  
                  <select
                    value={formData.service}
                    onChange={(e) => handleServiceChange(e.target.value)}
                    className="form-select"
                  >
                    <option value="">{t.selectService}</option>
                    {services.map(service => (
                      <option key={service.id} value={service.id}>
                        {service.name} - ¥{service.price} ({service.duration}min)
                      </option>
                    ))}
                  </select>
                  
                  <div className="form-row-split">
                    <input
                      type="number"
                      placeholder={t.duration}
                      value={formData.duration}
                      onChange={(e) => setFormData({...formData, duration: parseInt(e.target.value)})}
                      className="form-input"
                    />
                    <input
                      type="number"
                      placeholder={t.price}
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: e.target.value})}
                      className="form-input"
                    />
                  </div>
                  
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

export default AppointmentCalendar;