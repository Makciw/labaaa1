import logo from './logo.svg';
import './App.css';
import { Button } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import Header from './comp/Header'
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";

import Home from './pages/home/ProductList';
import ProductDetail from './pages/products/ProductDetail';
import ProductForm from './pages/Froms/ProductForm';

function App() {
  return (
    <Router>
      <Header/>
            <Routes>
              <Route path="/" element={<Home/>}/>
              <Route path="/products/:id" element={<ProductDetail/>}/>
              <Route path="/products/new" element={<ProductForm />} />
              <Route path="/products/edit/:id" element={<ProductForm />} />
            </Routes>
          </Router>
  );
}

export default App;
