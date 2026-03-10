import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { incidentsAPI } from '../../api/incidents';
import './incidentsList.css';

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

const formatDate = (dateString) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

function IncidentList() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    incidentsAPI.getAll()
      .then(data => {
        setIncidents(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(err => {
        console.error('Ошибка загрузки инцидентов:', err);
        setError(err.message || 'Не удалось загрузить данные');
        setLoading(false);
      });
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Удалить этот инцидент?')) return;
    
    try {
      await incidentsAPI.delete(id);
      setIncidents(incidents.filter(inc => inc.id !== id));
    } catch (err) {
      alert('Ошибка при удалении: ' + err.message);
    }
  };

  if (loading) return <div className="loading">Загрузка инцидентов...</div>;
  if (error) return <div className="error">Ошибка: {error}</div>;

  return (
    <div className="container">
      <div className="header">
        <h1>Инциденты безопасности</h1>
        <Link to="/incidents/new" className="btn-add">Добавить инцидент</Link>
      </div>

      <div className="incidents-grid">
        {incidents.map(incident => (
          <Link 
            to={`/incidents/${incident.id}`} 
            key={incident.id} 
            className="incident-card"
          >
            <div className="incident-header">
              <span className={`severity-badge severity-${incident.severity}`}>
                {getSeverityLabel(incident.severity)}
              </span>
              <span className={`status-badge status-${incident.status}`}>
                {getStatusLabel(incident.status)}
              </span>
            </div>
            
            <h3 className="incident-title">{incident.title}</h3>
            <p className="incident-type">{getTypeLabel(incident.type)}</p>
            
            <p className="incident-location">{incident.location}</p>
            
            <p className="incident-date">
              {incident.date} {incident.time && `в ${incident.time}`}
            </p>
            
            {incident.reportedBy && (
              <p className="incident-reported">
                {incident.reportedBy}
              </p>
            )}
            
            <div className="incident-footer">
              <button 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleDelete(incident.id);
                }}
                className="btn-delete-small"
                title="Удалить инцидент"
              >
              </button>
            </div>
          </Link>
        ))}
      </div>

      {incidents.length === 0 && (
        <p className="empty-message">
          Инцидентов пока нет. <Link to="/incidents/new">Добавьте первый</Link>
        </p>
      )}
    </div>
  );
}

export default IncidentList;