import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { productsAPI } from '../api/products';
import './ProductDetail.css';

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    productsAPI.getById(id)
      .then(data => {
        setProduct(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Удалить товар?')) return;
    
    try {
      await productsAPI.delete(id);
      navigate('/');
    } catch (err) {
      alert(err.message);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) return <div>Загрузка...</div>;
  if (error) return <div>Ошибка: {error}</div>;
  if (!product) return <div>Товар не найден</div>;

  return (
    <div className="container">
      <Link to="/" className="btn-back">← Вернуться к списку</Link>
      
      <div className="product-detail-card">
        <div className="product-image-section">
          <img 
            src={product.image || 'https://avatars.mds.yandex.net/i?id=76ae06d3ea1cdc01b8a54ac046f2b721_l-5232064-images-thumbs&n=13'} 
            alt={product.name}
          />
        </div>
        
        <div className="product-info-section">
          <div className="product-header">
            <span className="category-badge">{product.category}</span>
            {product.inStock ? (
              <span className="status-badge in-stock">✓ В наличии</span>
            ) : (
              <span className="status-badge out-of-stock">✗ Нет в наличии</span>
            )}
          </div>
          
          <h1>{product.name}</h1>
          <div className="price">{product.price}$</div>
          
          <div className="description">
            <h3>Описание</h3>
            <p>{product.description}</p>
          </div>
          
          <div className="product-meta">
            <div className="meta-item">
              <span className="meta-label">ID товара:</span>
              <span className="meta-value">#{product.id}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Добавлен:</span>
              <span className="meta-value">{formatDate(product.createdAt)}</span>
            </div>
          </div>
          
          <div className="product-actions">
            <Link to={`/products/edit/${product.id}`} className="btn-edit">Редактировать</Link>
            <button onClick={handleDelete} className="btn-delete">Удалить</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;