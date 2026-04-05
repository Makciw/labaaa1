import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import './Detail.css';

const getSeverityLabel = (severity) => {
  const labels = {
    low: 'Низкий',
    medium: 'Средний',
    high: 'Высокий',
    critical: 'Критический'
  };
  return labels[severity] || severity;
};

const getStatusLabel = (status) => {
  const labels = {
    new: 'Новый',
    in_progress: 'В работе',
    resolved: 'Решён',
    closed: 'Закрыт'
  };
  return labels[status] || status;
};

const getTypeLabel = (type) => {
  const labels = {
    suspicious_person: 'Подозрительное лицо',
    theft: 'Кража',
    vandalism: 'Вандализм',
    fire: 'Пожар',
    accident: 'Несчастный случай',
    noise: 'Шум',
    other: 'Другое'
  };
  return labels[type] || type;
};

const formatDateTime = (date, time) => {
  if (!date) return '';
  const formattedDate = new Date(date).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  return time ? `${formattedDate} в ${time}` : formattedDate;
};

function IncidentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadIncident();
  }, [id]);

  const loadIncident = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL + '/incidents';
      const response = await axios.get(`${API_URL}/${id}`);
      const data = response.data;
      setIncident(data);
      setLoading(false);
    } catch (err) {
      console.error('Ошибка загрузки:', err);
      setError('Не удалось загрузить данные');
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const API_URL = process.env.REACT_APP_API_URL + '/incidents';
      await axios.put(`${API_URL}/${id}`, incident);
      alert('Запись успешно обновлена!');
      navigate('/');
    } catch (error) {
      console.error('Ошибка обновления:', error);
      alert('Не удалось обновить запись');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Вы уверены, что хотите удалить эту запись?')) {
      try {
        const API_URL = process.env.REACT_APP_API_URL + '/incidents';
        await axios.delete(`${API_URL}/${id}`);
        navigate('/');
      } catch (error) {
        console.error('Ошибка удаления:', error);
        alert('Не удалось удалить запись');
      }
    }
  };

  if (loading) return <div className="loading">Загрузка...</div>;
  if (error) return <div className="error">Ошибка: {error}</div>;
  if (!incident) return <div className="not-found">Инцидент не найден</div>;

  return (
    <div className="container">
      <Link to="/" className="btn-back">← Вернуться к списку</Link>
      
      <div className="incident-detail-card">
        <div className="incident-header">
          <span className={`severity-badge severity-${incident.severity}`}>{getSeverityLabel(incident.severity)}</span>
          <span className={`status-badge status-${incident.status}`}>{getStatusLabel(incident.status)}</span>
        </div>
        
        <h1 className="incident-title">{incident.title}</h1>
        <p className="incident-type">{getTypeLabel(incident.type)}</p>
        
        <div className="incident-section">
          <h3>Местоположение</h3>
          <p className="location-text">{incident.location}</p>
        </div>
        
        <div className="incident-section">
          <h3>Дата и время</h3>
          <p>{formatDateTime(incident.date, incident.time)}</p>
        </div>
        
        {incident.description && (
          <div className="incident-section">
            <h3>Описание</h3>
            <p className="description-text">{incident.description}</p>
          </div>
        )}
        
        <div className="incident-section">
          <h3>Заявитель</h3>
          <p><strong>{incident.reportedBy}</strong></p>
          {incident.contactPhone && <p><a href={`tel:${incident.contactPhone}`}>{incident.contactPhone}</a></p>}
        </div>
        
        {incident.image && (
          <div className="incident-section">
            <h3>Фото/видео</h3>
            <img src={incident.image} alt="Место происшествия" className="incident-image" />
          </div>
        )}
        
        <div className="incident-meta">
          <div className="meta-item">
            <span className="meta-label">ID:</span>
            <span className="meta-value">#{incident.id}</span>
          </div>
          {incident.createdAt && (
            <div className="meta-item">
              <span className="meta-label">Создан:</span>
              <span className="meta-value">{new Date(incident.createdAt).toLocaleDateString('ru-RU')}</span>
            </div>
          )}
        </div>
        
        <div className="incident-actions">
          <Link to={`/incidents/edit/${incident.id}`} className="btn-edit">Редактировать</Link>
          <button onClick={handleDelete} className="btn-delete">Удалить</button>
        </div>
      </div>
    </div>
  );
}

export default IncidentDetail;