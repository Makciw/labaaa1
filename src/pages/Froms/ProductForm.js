import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productsAPI } from '../api/products';
import './productForm.css';

function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;
  
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: '',
    description: '',
    image: '',
    inStock: true
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isEditing) {
      setLoading(true);
      productsAPI.getById(id)
        .then(data => {
          setFormData({
            name: data.name || '',
            price: data.price || '',
            category: data.category || '',
            description: data.description || '',
            image: data.image || '',
            inStock: data.inStock || false
          });
          setLoading(false);
        })
        .catch(err => {
          alert(err.message);
          setLoading(false);
        });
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

    if (!formData.name.trim()) {
      newErrors.name = 'Название обязательно';
    } else if (formData.name.trim().length < 3) {
      newErrors.name = 'Минимум 3 символа';
    }

    if (!formData.price) {
      newErrors.price = 'Цена обязательна';
    } else if (isNaN(formData.price) || Number(formData.price) <= 0) {
      newErrors.price = 'Цена должна быть больше 0';
    }

    if (!formData.category.trim()) {
      newErrors.category = 'Категория обязательна';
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    
    try {
      if (isEditing) {
        await productsAPI.update(id, formData);
        alert('Товар обновлён');
      } else {
        await productsAPI.create({
          ...formData,
          createdAt: new Date().toISOString()
        });
        alert('Товар создан');
      }
      navigate('/');
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loading">Загрузка...</div>;

  return (
    <div className="container">
      <h2>{isEditing ? 'Редактировать товар' : 'Новый товар'}</h2>
      
      <form onSubmit={handleSubmit} noValidate>
        <div className={`form-group ${errors.name ? 'has-error' : ''}`}>
          <label>Название *</label>
          <input 
            type="text" 
            name="name" 
            value={formData.name} 
            onChange={handleChange}
            className={errors.name ? 'input-error' : ''}
          />
          {errors.name && <span className="error-message">{errors.name}</span>}
        </div>
        <div className={`form-group ${errors.price ? 'has-error' : ''}`}>
          <label>Цена *</label>
          <input 
            type="number" 
            name="price" 
            value={formData.price} 
            onChange={handleChange}
            className={errors.price ? 'input-error' : ''}
            min="0"
            step="0.01"
          />
          {errors.price && <span className="error-message">{errors.price}</span>}
        </div>
        <div className={`form-group ${errors.category ? 'has-error' : ''}`}>
          <label>Категория *</label>
          <input 
            type="text" 
            name="category" 
            value={formData.category} 
            onChange={handleChange}
            className={errors.category ? 'input-error' : ''}
          />
          {errors.category && <span className="error-message">{errors.category}</span>}
        </div>
        <div className="form-group">
          <label>Описание</label>
          <textarea 
            name="description" 
            value={formData.description} 
            onChange={handleChange}
            rows="4"
          />
        </div>
        <div className={`form-group ${errors.image ? 'has-error' : ''}`}>
          <label>URL изображения</label>
          <input 
            type="url" 
            name="image" 
            value={formData.image} 
            onChange={handleChange}
            className={errors.image ? 'input-error' : ''}
            placeholder="https://example.com/image.jpg"
          />
          {errors.image && <span className="error-message">{errors.image}</span>}
        </div>
        <div className="form-group checkbox">
          <label>
            <input 
              type="checkbox" 
              name="inStock" 
              checked={formData.inStock} 
              onChange={handleChange} 
            />
            В наличии
          </label>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn-save" disabled={submitting}>
            {submitting ? 'Сохранение...' : 'Сохранить'}
          </button>
          <button type="button" onClick={() => navigate('/')} className="btn-cancel">
            Отмена
          </button>
        </div>
      </form>
    </div>
  );
}

export default ProductForm;