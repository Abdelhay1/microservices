import React, { useState, useEffect } from 'react';
import { ShoppingCart, CheckCircle, Package, CreditCard, Loader2, Plus, X, Trash2, Settings, Pencil } from 'lucide-react';

const API_BASE = '/api';

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [checkoutStep, setCheckoutStep] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [notification, setNotification] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', description: '', price: '', image_url: '' });
  const [showManageModal, setShowManageModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const resp = await fetch(`${API_BASE}/products`);
      const data = await resp.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch products', err);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    
    setNotification(`${product.name} added to cart!`);
    setTimeout(() => setNotification(null), 3000);
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleOrder = async () => {
    setStatusMessage('Creating order...');
    setCheckoutStep('payment');
    try {
      const resp = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart,
          total_price: cartTotal,
          customer_name: 'Elite Store Customer'
        })
      });
      const order = await resp.json();
      
      setStatusMessage('Order created! Initializing payment...');
      
      setTimeout(() => handlePayment(order.id), 2000);
    } catch (err) {
      console.error('Order failed', err);
      setStatusMessage('Order failed.');
    }
  };

  const handlePayment = async (orderId) => {
    setStatusMessage('Processing payment...');
    try {
      const resp = await fetch(`${API_BASE}/payments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_id: orderId,
          amount: cartTotal
        })
      });
      const payment = await resp.json();
      
      setStatusMessage('Payment successful! Transaction ID: ' + payment.transaction_id);
      setCheckoutStep('success');
      setCart([]);
    } catch (err) {
      console.error('Payment failed', err);
      setStatusMessage('Payment failed.');
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      const resp = await fetch(`${API_BASE}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newProduct, price: parseFloat(newProduct.price), stock: parseInt(newProduct.stock) || 0 })
      });
      if (resp.ok) {
        setNotification('Product added successfully!');
        setShowAddModal(false);
        setNewProduct({ name: '', description: '', price: '', image_url: '', stock: '' });
        fetchProducts(); 
        setTimeout(() => setNotification(null), 3000);
      }
    } catch (err) {
      console.error('Failed to add product', err);
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      const resp = await fetch(`${API_BASE}/products/${id}`, { method: 'DELETE' });
      if (resp.ok) {
        setNotification('Product deleted.');
        fetchProducts();
        setTimeout(() => setNotification(null), 3000);
      }
    } catch (err) {
      console.error('Failed to delete product', err);
    }
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    try {
      const resp = await fetch(`${API_BASE}/products/${editProduct.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...editProduct, price: parseFloat(editProduct.price), stock: parseInt(editProduct.stock) || 0 })
      });
      if (resp.ok) {
        setNotification('Product updated!');
        setEditProduct(null);
        fetchProducts();
        setTimeout(() => setNotification(null), 3000);
      }
    } catch (err) {
      console.error('Failed to update product', err);
    }
  };

  return (
    <div className="container">
      {notification && (
        <div className="toast-notification">
          <CheckCircle size={20} />
          {notification}
        </div>
      )}

      <header>
        <div className="logo" style={{ fontSize: '1.25rem', fontWeight: '800', letterSpacing: '-0.02em' }}>MICROSERVICES<span style={{ color: 'var(--primary)' }}>TEST</span></div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button className="btn btn-primary" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }} onClick={() => setShowAddModal(true)}>
            <Plus size={18} /> Add Product
          </button>
          <button className="btn" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#334155', color: 'white' }} onClick={() => setShowManageModal(true)}>
            <Settings size={18} /> Manage
          </button>
          <div className="cart-badge" onClick={() => cart.length > 0 && setCheckoutStep('order')}>
            <ShoppingCart size={24} color="var(--primary)" />
            {cart.length > 0 && <span className="badge-count">{cart.length}</span>}
          </div>
          <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)' }} className="hide-mobile">
            <Package size={20} /> microservices test
          </div>
        </div>
      </header>

      <main>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '5rem' }}>
            <Loader2 className="animate-spin" size={48} color="var(--primary)" />
            <p style={{ marginTop: '1rem' }}>Querying Product-Service...</p>
          </div>
        ) : (
          <div className="product-grid">
            {products.map((product) => (
              <div key={product.id} className="product-card">
                <img src={product.image_url} alt={product.name} className="product-image" />
                <div className="product-info">
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-desc">{product.description}</p>
                  <div className="product-footer">
                    <span className="price">${product.price}</span>
                    <button className="btn btn-primary" onClick={() => addToCart(product)}>
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="architecture-footer">
        <h3>MICROSERVICES REAL-TIME MONITOR</h3>
        <div className="monitor-grid">
          <div className="monitor-item">
            <span className="dot dot-online"></span>
            <div className="monitor-info">
              <strong>api-gateway</strong>
              <small>Port 8000</small>
            </div>
          </div>
          <div className="monitor-item">
            <span className={`dot ${loading ? 'dot-pending' : 'dot-online'}`}></span>
            <div className="monitor-info">
              <strong>product-service</strong>
              <small>Port 3001</small>
            </div>
          </div>
          <div className="monitor-item">
            <span className={`dot ${checkoutStep === 'payment' ? 'dot-active' : 'dot-online'}`}></span>
            <div className="monitor-info">
              <strong>order-service</strong>
              <small>Port 3002</small>
            </div>
          </div>
          <div className="monitor-item">
            <span className={`dot ${checkoutStep === 'payment' ? 'dot-active' : 'dot-online'}`}></span>
            <div className="monitor-info">
              <strong>payment-service</strong>
              <small>Port 3003</small>
            </div>
          </div>
        </div>
      </footer>

      {checkoutStep && (
        <div className="modal-overlay">
          <div className="modal">
            {checkoutStep === 'order' && (
              <>
                <ShoppingCart size={48} color="var(--primary)" style={{ marginBottom: '1.5rem' }} />
                <h2>Your Cart</h2>
                <div className="cart-items">
                  {cart.map(item => (
                    <div key={item.id} className="cart-item">
                      <div style={{ textAlign: 'left' }}>
                        <div style={{ fontWeight: '600' }}>{item.name}</div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{item.quantity} x ${item.price}</div>
                      </div>
                      <button className="btn-icon" onClick={() => removeFromCart(item.id)}>×</button>
                    </div>
                  ))}
                </div>
                <div className="cart-summary">
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 0' }}>
                    <span>Total Amount</span>
                    <span style={{ fontWeight: '700', color: 'var(--accent)' }}>${cartTotal.toFixed(2)}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1rem' }}>
                  <button className="btn" onClick={() => setCheckoutStep(null)} style={{ background: '#334155', color: 'white' }}>Continue Shopping</button>
                  <button className="btn btn-primary" onClick={handleOrder}>Confirm Checkout</button>
                </div>
              </>
            )}

            {checkoutStep === 'payment' && (
              <>
                <CreditCard size={64} color="var(--accent)" style={{ marginBottom: '1.5rem' }} />
                <h2>Processing Payment</h2>
                <p className="status-log">{statusMessage}</p>
                <div className="progress-bar">
                  <div className="progress-fill"></div>
                </div>
              </>
            )}

            {checkoutStep === 'success' && (
              <>
                <CheckCircle size={64} color="var(--success)" style={{ marginBottom: '1.5rem' }} />
                <h2>Purchase Complete!</h2>
                <p>{statusMessage}</p>
                <button className="btn btn-success" onClick={() => setCheckoutStep(null)}>Return to Store</button>
              </>
            )}
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: '500px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2>Add New Product</h2>
              <button className="btn-icon" onClick={() => setShowAddModal(false)}><X /></button>
            </div>
            <form onSubmit={handleCreateProduct} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label>Product Name</label>
                <input 
                  type="text" 
                  required 
                  className="form-input"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea 
                  required 
                  className="form-input"
                  style={{ minHeight: '80px' }}
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Price ($)</label>
                  <input 
                    type="number" 
                    step="0.01" 
                    required 
                    className="form-input"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Stock</label>
                  <input 
                    type="number" 
                    className="form-input"
                    value={newProduct.stock || ''}
                    onChange={(e) => setNewProduct({...newProduct, stock: e.target.value})}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Image URL</label>
                <input 
                  type="url" 
                  className="form-input"
                  value={newProduct.image_url}
                  onChange={(e) => setNewProduct({...newProduct, image_url: e.target.value})}
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" className="btn" onClick={() => setShowAddModal(false)} style={{ flex: 1, background: '#334155', color: 'white' }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Create Product</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showManageModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: '600px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2>{editProduct ? 'Edit Product' : 'Manage Products'}</h2>
              <button className="btn-icon" onClick={() => { setShowManageModal(false); setEditProduct(null); }}><X /></button>
            </div>

            {editProduct ? (
              <form onSubmit={handleUpdateProduct} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-group">
                  <label>Product Name</label>
                  <input type="text" required className="form-input" value={editProduct.name} onChange={(e) => setEditProduct({...editProduct, name: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea required className="form-input" style={{ minHeight: '80px' }} value={editProduct.description} onChange={(e) => setEditProduct({...editProduct, description: e.target.value})} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label>Price ($)</label>
                    <input type="number" step="0.01" required className="form-input" value={editProduct.price} onChange={(e) => setEditProduct({...editProduct, price: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Stock</label>
                    <input type="number" className="form-input" value={editProduct.stock || ''} onChange={(e) => setEditProduct({...editProduct, stock: e.target.value})} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Image URL</label>
                  <input type="url" className="form-input" value={editProduct.image_url} onChange={(e) => setEditProduct({...editProduct, image_url: e.target.value})} />
                </div>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  <button type="button" className="btn" onClick={() => setEditProduct(null)} style={{ flex: 1, background: '#334155', color: 'white' }}>Back</button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Changes</button>
                </div>
              </form>
            ) : (
              <>
                <div className="manage-list">
                  {products.map(product => (
                    <div key={product.id} className="manage-item">
                      <img src={product.image_url} alt={product.name} className="manage-thumb" />
                      <div className="manage-details">
                        <strong>{product.name}</strong>
                        <small>${product.price}</small>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn-edit" onClick={() => setEditProduct({...product})}>
                          <Pencil size={16} />
                        </button>
                        <button className="btn-delete" onClick={() => handleDeleteProduct(product.id)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <button className="btn" onClick={() => setShowManageModal(false)} style={{ marginTop: '1.5rem', width: '100%', background: '#334155', color: 'white' }}>Close</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
