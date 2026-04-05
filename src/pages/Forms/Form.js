import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { incidentsAPI } from '../../api/incidents';
import './Form.css';

function IncidentForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;
  
  const [formData, setFormData] = useState({
    title: '',
    type: '',
    severity: 'medium',
    location: '',
    description: '',
    date: '',
    time: '',
    status: 'new',
    reportedBy: '',
    contactPhone: '',
    image: ''
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isEditing) {
      const loadIncident = async () => {
        try {
          setLoading(true);
          const API_URL = process.env.REACT_APP_API_URL + '/incidents';
          const response = await axios.get(`${API_URL}/${id}`);
          const data = response.data;
          
          setFormData({
            title: data.title || '',
            type: data.type || '',
            severity: data.severity || 'medium',
            location: data.location || '',
            description: data.description || '',
            date: data.date || '',
            time: data.time || '',
            status: data.status || 'new',
            reportedBy: data.reportedBy || '',
            contactPhone: data.contactPhone || '',
            image: data.image || ''
          });
          setLoading(false);
        } catch (err) {
          console.error('Ошибка загрузки:', err);
          alert('Не удалось загрузить данные');
          setLoading(false);
        }
      };
      loadIncident();
    }
  }, [id, isEditing]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };


  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Название инцидента обязательно';
    } else if (formData.title.trim().length < 5) {
      newErrors.title = 'Минимум 5 символов';
    }

    if (!formData.type) {
      newErrors.type = 'Выберите тип инцидента';
    }
    if (!formData.severity) {
      newErrors.severity = 'Укажите уровень опасности';
    }
    if (!formData.location.trim()) {
      newErrors.location = 'Местоположение обязательно';
    }
    if (!formData.date) {
      newErrors.date = 'Дата обязательна';
    }
    if (!formData.time) {
      newErrors.time = 'Время обязательно';
    }
    if (!formData.reportedBy.trim()) {
      newErrors.reportedBy = 'Укажите заявителя';
    }
    if (!formData.contactPhone.trim()) {
      newErrors.contactPhone = 'Контактный телефон обязателен';
    } else if (!/^\+7\s?\(?\d{3}\)?\s?\d{3}-?\d{2}-?\d{2}$/.test(formData.contactPhone.replace(/\s/g, ''))) {
      newErrors.contactPhone = 'Формат: +7 (999) 123-45-67';
    }
    if (formData.image && !isValidUrl(formData.image)) {
      newErrors.image = 'Некорректный URL изображения';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  const formatPhone = (value) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.startsWith('8')) {
      return '+7 ' + cleaned.slice(1);
    }
    if (cleaned.startsWith('7')) {
      return '+7 ' + cleaned.slice(1);
    }
    if (cleaned.length > 0) {
      return '+7 ' + cleaned;
    }
    return value;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    
    try {
      const payload = {
        ...formData,
        createdAt: formData.createdAt || new Date().toISOString()
      };

      if (isEditing) {
        await incidentsAPI.update(id, payload);
        alert('Инцидент обновлён');
      } else {
        await incidentsAPI.create(payload);
        alert('Инцидент добавлен');
      }
      navigate('/');
    } catch (err) {
      console.error('Ошибка при сохранении:', err);
      alert('Ошибка: ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loading">Загрузка данных...</div>;

  return (
    <div className="container">
      <h2>{isEditing ? 'Редактировать инцидент' : 'Новый инцидент'}</h2>
      
      <form onSubmit={handleSubmit} noValidate>
        
        <div className={`form-group ${errors.title ? 'has-error' : ''}`}>
          <label>Название инцидента *</label>
          <input 
            type="text" 
            name="title" 
            value={formData.title} 
            onChange={handleChange}
            className={errors.title ? 'input-error' : ''}
            placeholder="Краткое описание происшествия"
          />
          {errors.title && <span className="error-message">{errors.title}</span>}
        </div>
        <div className={`form-group ${errors.type ? 'has-error' : ''}`}>
          <label>Тип инцидента *</label>
          <select 
            name="type" 
            value={formData.type} 
            onChange={handleChange}
            className={errors.type ? 'input-error' : ''}
          >
            <option value="">Выберите тип</option>
            <option value="suspicious_person">Подозрительное лицо</option>
            <option value="theft">Кража</option>
            <option value="vandalism">Вандализм</option>
            <option value="fire">Пожар</option>
            <option value="accident">Несчастный случай</option>
            <option value="noise">Шум / нарушение тишины</option>
            <option value="other">Другое</option>
          </select>
          {errors.type && <span className="error-message">{errors.type}</span>}
        </div>

        <div className={`form-group ${errors.severity ? 'has-error' : ''}`}>
          <label>Уровень опасности *</label>
          <select 
            name="severity" 
            value={formData.severity} 
            onChange={handleChange}
            className={errors.severity ? 'input-error' : ''}
          >
            <option value="low">Низкий</option>
            <option value="medium">Средний</option>
            <option value="high">Высокий</option>
            <option value="critical">Критический</option>
          </select>
          {errors.severity && <span className="error-message">{errors.severity}</span>}
        </div>

        <div className={`form-group ${errors.location ? 'has-error' : ''}`}>
          <label>Местоположение *</label>
          <input 
            type="text" 
            name="location" 
            value={formData.location} 
            onChange={handleChange}
            className={errors.location ? 'input-error' : ''}
            placeholder="ЖК 'Название', корпус, подъезд"
          />
          {errors.location && <span className="error-message">{errors.location}</span>}
        </div>

        <div className="form-row">
          <div className={`form-group ${errors.date ? 'has-error' : ''}`}>
            <label>Дата *</label>
            <input 
              type="date" 
              name="date" 
              value={formData.date} 
              onChange={handleChange}
              className={errors.date ? 'input-error' : ''}
            />
            {errors.date && <span className="error-message">{errors.date}</span>}
          </div>
          <div className={`form-group ${errors.time ? 'has-error' : ''}`}>
            <label>Время *</label>
            <input 
              type="time" 
              name="time" 
              value={formData.time} 
              onChange={handleChange}
              className={errors.time ? 'input-error' : ''}
            />
            {errors.time && <span className="error-message">{errors.time}</span>}
          </div>
        </div>

        <div className="form-group">
          <label>Статус</label>
          <select name="status" value={formData.status} onChange={handleChange}>
            <option value="new">Новый</option>
            <option value="in_progress">В работе</option>
            <option value="resolved">Решён</option>
            <option value="closed">Закрыт</option>
          </select>
        </div>

        <div className="form-group">
          <label>Подробное описание</label>
          <textarea 
            name="description" 
            value={formData.description} 
            onChange={handleChange}
            rows="4"
            placeholder="Опишите обстоятельства происшествия..."
          />
        </div>

        <div className={`form-group ${errors.reportedBy ? 'has-error' : ''}`}>
          <label>Заявитель *</label>
          <input 
            type="text" 
            name="reportedBy" 
            value={formData.reportedBy} 
            onChange={handleChange}
            className={errors.reportedBy ? 'input-error' : ''}
            placeholder="ФИО заявителя"
          />
          {errors.reportedBy && <span className="error-message">{errors.reportedBy}</span>}
        </div>

        <div className={`form-group ${errors.contactPhone ? 'has-error' : ''}`}>
          <label>Контактный телефон *</label>
          <input 
            type="tel" 
            name="contactPhone" 
            value={formData.contactPhone} 
            onChange={(e) => {
              const formatted = formatPhone(e.target.value);
              setFormData(prev => ({ ...prev, contactPhone: formatted }));
              if (errors.contactPhone) {
                setErrors(prev => ({ ...prev, contactPhone: '' }));
              }
            }}
            className={errors.contactPhone ? 'input-error' : ''}
            placeholder="+7 (999) 123-45-67"
          />
          {errors.contactPhone && <span className="error-message">{errors.contactPhone}</span>}
        </div>

        <div className={`form-group ${errors.image ? 'has-error' : ''}`}>
          <label>URL фото/видео (необязательно)</label>
          <input 
            type="url" 
            name="image" 
            value={formData.image} 
            onChange={handleChange}
            className={errors.image ? 'input-error' : ''}
            placeholder="https://example.com/photo.jpg"
          />
          {errors.image && <span className="error-message">{errors.image}</span>}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-save" disabled={submitting}>
            {submitting ? 'Сохранение...' : 'Сохранить'}
          </button>
          <button type="button" onClick={() => navigate('/')} className="btn-cancel" disabled={submitting}>
            Отмена
          </button>
        </div>

      </form>
    </div>
  );
}

export default IncidentForm;