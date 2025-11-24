import { useState, useEffect } from 'react';
import Head from 'next/head';
import 'bootstrap/dist/css/bootstrap.min.css';

export default function Home() {
  const [formData, setFormData] = useState({
    buyer_name: '',
    buyer_phone: '',
    buyer_email: '',
  });

  const [items, setItems] = useState([
    { id: 1, item_id: '', quantity: 1 }
  ]);

  const [products, setProducts] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  // Effect untuk sticky header
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Hit API untuk load products database
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        console.log('Fetching products from API...');
        const response = await fetch('/api/transactions?action=items');
        console.log('Response status:', response.status);
        
        const data = await response.json();
        console.log('Products data:', data);
        
        if (data.success) {
          setProducts(data.data);
          setError('');
        } else {
          console.error('Error fetching products:', data.error);
          setError('Gagal memuat data tiket: ' + data.error);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
        setError('Gagal terhubung ke server: ' + error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleCustomerChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleItemChange = (id, field, value) => {
    setItems(prevItems => 
      prevItems.map(item => {
        if (item.id === id) {
          return { ...item, [field]: value };
        }
        return item;
      })
    );
  };

  const addItem = () => {
    setItems(prevItems => [
      ...prevItems,
      { id: Date.now(), item_id: '', quantity: 1 }
    ]);
  };

  const removeItem = (id) => {
    if (items.length > 1) {
      setItems(prevItems => prevItems.filter(item => item.id !== id));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Filter hanya items yang memiliki item_id
      const validItems = items.filter(item => item.item_id && item.quantity > 0);
      
      if (validItems.length === 0) {
        alert('Pilih minimal satu tiket');
        setIsSubmitting(false);
        return;
      }

      const payload = {
        ...formData,
        items: validItems
      };

      console.log('Submitting payload:', payload);

      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      console.log('Response data:', data);
      
      if (data.success && data.invoice_url) {
        window.location.href = data.invoice_url;
      } else {
        alert('Error: ' + (data.error || 'Terjadi kesalahan'));
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Terjadi kesalahan saat memproses transaksi');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(value || 0);
  };

  // Get product data by ID
  const getProductById = (id) => {
    return products.find(product => product.id === parseInt(id));
  };

  // Hitung total amount
  const totalAmount = items.reduce((total, item) => {
    const product = getProductById(item.item_id);
    const price = product ? parseFloat(product.price) : 0;
    const quantity = parseInt(item.quantity) || 0;
    return total + (price * quantity);
  }, 0);

  // Get selected items with product data
  const getSelectedItems = () => {
    return items
      .filter(item => item.item_id)
      .map(item => {
        const product = getProductById(item.item_id);
        return {
          ...item,
          product
        };
      });
  };

  return (
    <div className="min-vh-100 bg-light">
      <Head>
        <title>Pembelian Tiket Eminem Concert 2025</title>
        <meta name="description" content="Beli tiket Eminem Concert 2025 secara online" />
      </Head>

      {/* ================= Header =================*/}
      <header 
        className={`bg-white shadow-sm transition-all duration-300 ${isScrolled ? 'fixed-top py-2 shadow-lg' : 'py-3'}`}
        style={{
          zIndex: 1000,
          transition: 'all 0.3s ease-in-out'
        }}
      >
        <div className="container">
          <div className="row align-items-center">
            <div className="col">
              <img 
                src="/RTicketLogo.png" 
                alt="Eminem Concert 2025" 
                style={{ 
                  width: isScrolled ? '80px' : '100px', 
                  height: 'auto',
                  transition: 'all 0.3s ease-in-out'
                }} 
              />
            </div>
            <div className="col-auto">
              <span className={`text-muted ${isScrolled ? 'small' : ''}`} style={{
                transition: 'all 0.3s ease-in-out'
              }}>
                Pembelian Tiket Online
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Spacer untuk fixed header */}
      {isScrolled && <div style={{ height: '70px' }}></div>}

      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-10">
            <div 
              className="text-center mb-5 animate-fade-in"
              style={{
                animation: 'fadeIn 0.8s ease-out'
              }}
            >
              <h2 className="fw-bold text-dark mb-3">Form Pembelian Tiket</h2>
              <p className="text-muted">Eminem Concert 2025 - Experience the Legend Live</p>
            </div>

            {error && (
              <div 
                className="alert alert-danger mb-4 animate-shake"
                style={{
                  animation: 'shake 0.5s ease-in-out'
                }}
              >
                <i className="bi bi-exclamation-triangle me-2"></i>
                {error}
              </div>
            )}

            <div className="row">
              {/* ================= Form Section ================= */}
              <div className="col-lg-8 mb-4">
                <div 
                  className="card shadow-sm border-0 animate-slide-up"
                  style={{
                    animation: 'slideUp 0.6s ease-out',
                    animationDelay: '0.1s',
                    animationFillMode: 'both'
                  }}
                >
                  <div className="card-header bg-primary text-white py-3 position-relative overflow-hidden">
                    <div 
                      className="position-absolute top-0 end-0 w-100 h-100 bg-gradient"
                      style={{
                        background: 'linear-gradient(45deg, transparent 80%, rgba(255,255,255,0.1) 100%)'
                      }}
                    ></div>
                    <h4 className="card-title mb-0 fw-semibold position-relative">
                      <i className="bi bi-ticket-perforated me-2"></i>
                      Informasi Pembelian
                    </h4>
                  </div>
                  <div className="card-body p-4">
                    <form onSubmit={handleSubmit}>
                      {/* ================= Form Data Pembeli =================*/}
                      <div className="mb-5">
                        <h6 className="text-primary mb-3 pb-2 border-bottom d-flex align-items-center">
                          <i className="bi bi-person me-2"></i>
                          Data Pembeli
                        </h6>
                        
                        <div className="row">
                          <div className="col-md-6">
                            <div className="mb-3">
                              <label htmlFor="buyer_name" className="form-label fw-semibold">
                                Nama Lengkap *
                              </label>
                              <input
                                type="text"
                                className="form-control form-control-lg focus-scale"
                                id="buyer_name"
                                name="buyer_name"
                                value={formData.buyer_name}
                                onChange={handleCustomerChange}
                                placeholder="Masukkan nama lengkap"
                                required
                              />
                            </div>
                          </div>
                          
                          <div className="col-md-6">
                            <div className="mb-3">
                              <label htmlFor="buyer_phone" className="form-label fw-semibold">
                                Nomor Telepon *
                              </label>
                              <input
                                type="tel"
                                className="form-control form-control-lg focus-scale"
                                id="buyer_phone"
                                name="buyer_phone"
                                value={formData.buyer_phone}
                                onChange={handleCustomerChange}
                                placeholder="Contoh: 081234567890"
                                required
                              />
                            </div>
                          </div>
                          
                          <div className="col-12">
                            <div className="mb-3">
                              <label htmlFor="buyer_email" className="form-label fw-semibold">
                                Email *
                              </label>
                              <input
                                type="email"
                                className="form-control form-control-lg focus-scale"
                                id="buyer_email"
                                name="buyer_email"
                                value={formData.buyer_email}
                                onChange={handleCustomerChange}
                                placeholder="email@contoh.com"
                                required
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* ================= Form Data Tiket ================= */}
                      <div className="mb-4">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                          <h6 className="text-primary mb-0 d-flex align-items-center">
                            <i className="bi bi-ticket-perforated me-2"></i>
                            Pilihan Tiket
                          </h6>
                          <button 
                            type="button" 
                            className="btn btn-success btn-sm btn-hover-scale"
                            onClick={addItem}
                          >
                            <i className="bi bi-plus-circle me-1"></i>
                            Tambah Tiket
                          </button>
                        </div>

                        {isLoading ? (
                          <div 
                            className="text-center py-4 animate-pulse"
                            style={{
                              animation: 'pulse 1.5s ease-in-out infinite'
                            }}
                          >
                            <div className="spinner-border text-primary" role="status">
                              <span className="visually-hidden">Loading...</span>
                            </div>
                            <p className="mt-2 text-muted">Memuat data tiket...</p>
                          </div>
                        ) : products.length === 0 ? (
                          <div className="alert alert-warning text-center animate-fade-in">
                            <i className="bi bi-exclamation-triangle me-2"></i>
                            Tidak ada tiket tersedia atau gagal memuat data.
                          </div>
                        ) : (
                          items.map((item, index) => {
                            const selectedProduct = getProductById(item.item_id);
                            const itemAnimationDelay = `${0.2 + (index * 0.1)}s`;
                            
                            return (
                              <div 
                                key={item.id} 
                                className="card mb-3 border animate-slide-up hover-lift"
                                style={{
                                  animation: 'slideUp 0.6s ease-out',
                                  animationDelay: itemAnimationDelay,
                                  animationFillMode: 'both',
                                  transition: 'all 0.3s ease-in-out'
                                }}
                              >
                                <div className="card-body">
                                  <div className="row align-items-end">
                                    <div className="col-md-8">
                                      <div className="mb-3">
                                        <label className="form-label fw-semibold">
                                          Pilih Jenis Tiket *
                                        </label>
                                        <select
                                          className="form-select form-select-lg focus-scale"
                                          value={item.item_id}
                                          onChange={(e) => handleItemChange(item.id, 'item_id', e.target.value)}
                                          required
                                        >
                                          <option value="">Pilih jenis tiket...</option>
                                          {products.map(product => (
                                            <option 
                                              key={product.id} 
                                              value={product.id}
                                              disabled={product.stock <= 0}
                                            >
                                              {product.name} - {formatCurrency(product.price)} 
                                              {product.stock <= 0 ? ' (Habis)' : ` (Tersedia: ${product.stock})`}
                                            </option>
                                          ))}
                                        </select>

                                        {selectedProduct && selectedProduct.description && (
                                          <div className="form-text text-muted mt-1">
                                            {selectedProduct.description}
                                          </div>
                                        )}
                                      </div>
                                    </div>

                                    <div className="col-md-4">
                                      <div className="mb-3">
                                        <label className="form-label fw-semibold">
                                          Jumlah
                                        </label>
                                        <input
                                          type="number"
                                          className="form-control form-control-lg focus-scale"
                                          value={item.quantity}
                                          onChange={(e) => handleItemChange(item.id, 'quantity', e.target.value)}
                                          min="1"
                                          max={selectedProduct ? selectedProduct.stock : 1}
                                          required
                                          disabled={!selectedProduct}
                                        />
                                        {selectedProduct && (
                                          <div className="form-text">
                                            Stok: {selectedProduct.stock}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>

                                  {/* ================= ROW 2: Harga + Subtotal ================= */}
                                  <div className="row align-items-end">
                                    <div className="col-md-6">
                                      <div className="mb-3">
                                        <label className="form-label fw-semibold">Harga</label>
                                        <input
                                          type="text"
                                          className="form-control form-control-lg bg-light"
                                          value={selectedProduct ? formatCurrency(selectedProduct.price) : 'Pilih tiket'}
                                          disabled
                                        />
                                      </div>
                                    </div>

                                    <div className="col-md-6">
                                      <label className="form-label fw-semibold">Subtotal</label>
                                      <div 
                                        className="fw-bold text-success fs-5 animate-count"
                                        style={{
                                          transition: 'all 0.5s ease-out'
                                        }}
                                      >
                                        {selectedProduct ? formatCurrency(selectedProduct.price * item.quantity) : '-'}
                                      </div>
                                    </div>
                                  </div>

                                  {/* ================= button Hapus ================= */}
                                  {items.length > 1 && (
                                    <div className="text-end">
                                      <button
                                        type="button"
                                        className="btn btn-outline-danger btn-sm btn-hover-scale"
                                        onClick={() => removeItem(item.id)}
                                      >
                                        <i className="bi bi-trash me-1"></i>
                                        Hapus
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>

                      <div className="mt-4 pt-3 border-top">
                        <button 
                          type="submit" 
                          className="btn btn-primary btn-lg w-100 py-3 fw-semibold btn-hover-scale pulse-on-hover"
                          disabled={isSubmitting || isLoading || products.length === 0}
                          style={{
                            transition: 'all 0.3s ease-in-out'
                          }}
                        >
                          {isSubmitting ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                              Memproses Pembayaran..
                            </>
                          ) : (
                            <>
                              <i className="bi bi-credit-card me-2"></i>
                              Lanjut ke Pembayaran
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>

              {/* ================= Summary ================= */}
              <div className="col-lg-4">
                <div 
                  className="card shadow-sm border-0 sticky-top animate-slide-up"
                  style={{
                    top: '100px',
                    zIndex: 999,
                    animation: 'slideUp 0.6s ease-out',
                    animationDelay: '0.3s',
                    animationFillMode: 'both'
                  }}
                >
                  <div className="card-header bg-success text-white py-3 position-relative overflow-hidden">
                    <div 
                      className="position-absolute top-0 end-0 w-100 h-100 bg-gradient"
                      style={{
                        background: 'linear-gradient(45deg, transparent 80%, rgba(255,255,255,0.1) 100%)'
                      }}
                    ></div>
                    <h5 className="card-title mb-0 fw-semibold position-relative">
                      <i className="bi bi-receipt me-2"></i>
                      Ringkasan Pembelian
                    </h5>
                  </div>
                  <div className="card-body p-4">
                    <div className="mb-3">
                      <div className="d-flex justify-content-between mb-2 animate-fade-in">
                        <span className="text-muted">Total Tiket:</span>
                        <span className="fw-semibold">
                          {items.reduce((total, item) => total + (parseInt(item.quantity) || 0), 0)} tiket
                        </span>
                      </div>
                      <div className="d-flex justify-content-between mb-2 animate-fade-in">
                        <span className="text-muted">Jenis Tiket:</span>
                        <span className="fw-semibold">
                          {getSelectedItems().length} jenis
                        </span>
                      </div>
                      <hr />
                      <div 
                        className="d-flex justify-content-between mb-2 animate-count"
                        style={{
                          transition: 'all 0.5s ease-out'
                        }}
                      >
                        <span className="text-dark fw-bold">Total Pembayaran:</span>
                        <span className="text-success fw-bold fs-5">{formatCurrency(totalAmount)}</span>
                      </div>
                    </div>
                    
                    {getSelectedItems().length > 0 && (
                      <div className="mt-4">
                        <h6 className="fw-semibold mb-3">Tiket yang dibeli:</h6>
                        <div className="space-y-2">
                          {getSelectedItems().map((item, index) => (
                            <div 
                              key={item.id} 
                              className="p-2 bg-light rounded mb-2 animate-fade-in hover-lift"
                              style={{
                                animationDelay: `${0.4 + (index * 0.1)}s`,
                                transition: 'all 0.3s ease-in-out'
                              }}
                            >
                              <div className="fw-semibold small">{item.product.name}</div>
                              <div className="text-muted small">
                                {formatCurrency(item.product.price)} × {item.quantity} = {formatCurrency(item.product.price * item.quantity)}
                              </div>
                              {item.product.description && (
                                <div className="text-muted smaller mt-1">
                                  {item.product.description}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-4">
                      <div className="alert alert-info border-0 animate-fade-in">
                        <small>
                          <i className="bi bi-info-circle me-1"></i>
                          Data pembeli akan digunakan untuk pengiriman e-ticket
                        </small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= Footer ================= */}
      <footer className="bg-dark text-white py-4 mt-5">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-6">
              <p className="mb-0">
                &copy; {new Date().getFullYear()} All rights reserved.
              </p>
            </div>
            <div className="col-md-6 text-md-end">
              <p className="mb-0 fw-light">
                Developed By: <span className="fw-bold">Raden Wijaya</span>
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* ================= Bootstrap Icons ================= */}
      <link 
        rel="stylesheet" 
        href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.0/font/bootstrap-icons.css" 
      />

      {/* ================= Custom CSS Animations ================= */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }

        .animate-fade-in {
          animation: fadeIn 0.6s ease-out;
        }

        .animate-slide-up {
          animation: slideUp 0.6s ease-out;
        }

        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }

        .animate-pulse {
          animation: pulse 1.5s ease-in-out infinite;
        }

        .animate-count {
          transition: all 0.5s ease-out;
        }

        .focus-scale:focus {
          transform: scale(1.02);
          box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
          transition: all 0.3s ease-in-out;
        }

        .btn-hover-scale:hover {
          transform: scale(1.05);
          transition: all 0.3s ease-in-out;
        }

        .hover-lift:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
          transition: all 0.3s ease-in-out;
        }

        .pulse-on-hover:hover {
          animation: pulse 1s infinite;
        }

        .bg-gradient {
          background: linear-gradient(45deg, transparent 80%, rgba(255,255,255,0.1) 100%);
        }
      `}</style>
    </div>
  );
}