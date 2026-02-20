import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productsAPI } from '../api/products';
import './ProductList.css';

function ProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    productsAPI.getAll()
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Удалить товар?')) return;
    
    try {
      await productsAPI.delete(id);
      setProducts(products.filter(p => p.id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div>Загрузка...</div>;
  if (error) return <div>Ошибка: {error}</div>;

  return (
    <div className="container">
      <div className="header">
        <h1>Список товаров</h1>
        <Link to="/products/new" className="btn-add">Добавить товар</Link>
      </div>

      <div className="products-grid">
        {products.map(product => (
          <Link to={`/products/${product.id}`} key={product.id} className="product-card">
            <div className="product-image">
              <img 
                src={product.image || 'https://avatars.mds.yandex.net/i?id=76ae06d3ea1cdc01b8a54ac046f2b721_l-5232064-images-thumbs&n=13'} 
                alt={product.name}
              />
            </div>
            
            <div className="product-info">
              <h3>{product.name}</h3>
              <p className="category">{product.category}</p>
              <p className="price">{product.price}$</p>
              
              <div className="product-footer">
                <span className={product.inStock ? "badge-in" : "badge-out"}>
                  {product.inStock ? "В наличии" : "Нет в наличии"}
                </span>
                <button 
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleDelete(product.id);
                  }}
                  className="btn-delete-small"
                >Удалить товар
                </button>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {products.length === 0 && (
        <p className="empty-message">Товаров пока нет</p>
      )}
    </div>
  );
}

export default ProductList;