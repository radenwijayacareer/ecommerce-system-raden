import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import 'bootstrap/dist/css/bootstrap.min.css';

export default function Success() {
  const router = useRouter();
  const { transaction_id } = router.query;
  const [transaction, setTransaction] = useState(null);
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

  useEffect(() => {
    const fetchTransaction = async () => {
      if (!transaction_id) return;

      try {
        const response = await fetch(`/api/transactions?id=${transaction_id}`);
        const data = await response.json();

        if (data.success) {
          setTransaction(data.data);
          
          // Jika status masih pending, update ke paid
          if (data.data.status === 'pending') {
            setTimeout(async () => {
              try {
                await fetch('/api/transactions', {
                  method: 'PUT',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    transaction_id: transaction_id,
                    status: 'paid'
                  }),
                });
                
                // Refresh data
                const updatedResponse = await fetch(`/api/transactions?id=${transaction_id}`);
                const updatedData = await updatedResponse.json();
                if (updatedData.success) {
                  setTransaction(updatedData.data);
                }
              } catch (error) {
                console.error('Error updating status:', error);
              }
            }, 2000);
          }
        } else {
          setError(data.error);
        }
      } catch (error) {
        console.error('Error fetching transaction:', error);
        setError('Gagal memuat data transaksi');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTransaction();
  }, [transaction_id]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(value || 0);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-vh-100 bg-light">
      <Head>
        <title>Pembayaran Berhasil</title>
        <meta name="description" content="Pembayaran tiket Eminem Concert 2025 berhasil" />
      </Head>

      {/* ================= Header yang Konsisten ================= */}
      <header 
        className={`bg-white shadow-sm transition-all duration-300 ${isScrolled ? 'fixed-top py-2 shadow-lg' : 'py-3'}`}
        style={{
          zIndex: 1050,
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
          <div className="col-lg-8">
            {isLoading ? (
              <div 
                className="text-center py-5 animate-fade-in"
                style={{
                  animation: 'fadeIn 0.8s ease-out'
                }}
              >
                <div 
                  className="spinner-border text-primary mb-3 animate-pulse" 
                  style={{
                    width: '3rem', 
                    height: '3rem',
                    animation: 'pulse 1.5s ease-in-out infinite'
                  }}
                >
                  <span className="visually-hidden">Loading...</span>
                </div>
                <h4>Memproses pembayaran...</h4>
                <p className="text-muted">Sedang memverifikasi pembayaran Anda</p>
              </div>
            ) : error ? (
              <div 
                className="alert alert-danger text-center animate-shake"
                style={{
                  animation: 'shake 0.5s ease-in-out'
                }}
              >
                <i className="bi bi-exclamation-triangle me-2"></i>
                {error}
              </div>
            ) : transaction ? (
              <div 
                className="card shadow-sm border-0 animate-slide-up"
                style={{
                  animation: 'slideUp 0.6s ease-out',
                  animationFillMode: 'both'
                }}
              >
                <div className="card-header bg-success text-white py-4 position-relative overflow-hidden">
                  <div 
                    className="position-absolute top-0 end-0 w-100 h-100 bg-gradient"
                    style={{
                      background: 'linear-gradient(45deg, transparent 80%, rgba(255,255,255,0.1) 100%)'
                    }}
                  ></div>
                  <div className="text-center position-relative">
                    <i className="bi bi-check-circle-fill display-1 mb-3 animate-fade-in"></i>
                    <h2 className="fw-bold mb-2 animate-fade-in">Pembayaran Berhasil!</h2>
                    <p className="mb-0 animate-fade-in">Terima kasih telah membeli tiket Eminem Concert 2025</p>
                  </div>
                </div>
                
                <div className="card-body p-5">
                  {/* ================= Informasi Transaksi ================= */}
                  <div className="mb-5">
                    <h4 className="text-primary mb-4 border-bottom pb-2 d-flex align-items-center animate-fade-in">
                      <i className="bi bi-receipt me-2"></i>
                      Informasi Transaksi
                    </h4>
                    
                    <div className="row">
                      <div className="col-md-6">
                        <div className="mb-3">
                          <strong>ID Transaksi:</strong>
                          <div className="text-muted">#{transaction.id}</div>
                        </div>
                        <div className="mb-3">
                          <strong>Status:</strong>
                          <div>
                            <span className={`badge ${transaction.status === 'paid' ? 'bg-success' : 'bg-warning'}`}>
                              {transaction.status === 'paid' ? 'LUNAS' : 'MENUNGGU'}
                            </span>
                          </div>
                        </div>
                        <div className="mb-3">
                          <strong>Tanggal Transaksi:</strong>
                          <div className="text-muted">{formatDate(transaction.created_at)}</div>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="mb-3">
                          <strong>Total Pembayaran:</strong>
                          <div className="h4 text-success fw-bold">{formatCurrency(transaction.total_amount)}</div>
                        </div>
                        {transaction.xendit_invoice_id && (
                          <div className="mb-3">
                            <strong>Invoice ID:</strong>
                            <div className="text-muted small">{transaction.xendit_invoice_id}</div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* ================= Informasi Pembeli  ================= */}
                  <div className="mb-5">
                    <h4 className="text-primary mb-4 border-bottom pb-2">
                      <i className="bi bi-person me-2"></i>
                      Informasi Pembeli
                    </h4>
                    
                    <div className="row">
                      <div className="col-md-6">
                        <div className="mb-3">
                          <strong>Nama Lengkap:</strong>
                          <div className="text-muted">{transaction.buyer_name}</div>
                        </div>
                        <div className="mb-3">
                          <strong>Email:</strong>
                          <div className="text-muted">{transaction.buyer_email}</div>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="mb-3">
                          <strong>Nomor Telepon:</strong>
                          <div className="text-muted">{transaction.buyer_phone}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Detail Tiket */}
                  <div className="mb-4">
                    <h4 className="text-primary mb-4 border-bottom pb-2">
                      <i className="bi bi-ticket-perforated me-2"></i>
                      Detail Tiket
                    </h4>
                    
                    <div className="card bg-light border-0">
                      <div className="card-body">
                        <div className="mb-3">
                          <strong>Tiket yang Dibeli:</strong>
                          <div className="text-muted mt-2">{transaction.item_name}</div>
                        </div>
                        <div className="row">
                          <div className="col-md-6">
                            <div className="mb-3">
                              <strong>Harga per Tiket:</strong>
                              <div className="text-muted">{formatCurrency(transaction.item_price)}</div>
                            </div>
                          </div>
                          <div className="col-md-6">
                            <div className="mb-3">
                              <strong>Jumlah:</strong>
                              <div className="text-muted">{transaction.quantity} tiket</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ================= Instruksi ================= */}
                  <div className="alert alert-info border-0">
                    <h6 className="alert-heading">
                      <i className="bi bi-info-circle me-2"></i>
                      Informasi Penting
                    </h6>
                    <ul className="mb-0">
                      <li>E-ticket akan dikirim ke email <strong>{transaction.buyer_email}</strong> dalam waktu 1x24 jam</li>
                      <li>Simpan ID Transaksi ini sebagai bukti pembelian</li>
                      <li>Untuk pertanyaan, hubungi customer service di 0812-3456-7890</li>
                    </ul>
                  </div>

                  {/* ================= Button Action ================= */}
                  <div className="text-center mt-5">
                    <button 
                      className="btn btn-primary btn-lg me-3"
                      onClick={() => window.print()}
                    >
                      <i className="bi bi-printer me-2"></i>
                      Cetak Bukti
                    </button>
                    <button 
                      className="btn btn-outline-primary btn-lg"
                      onClick={() => router.push('/')}
                    >
                      <i className="bi bi-house me-2"></i>
                      Kembali ke Beranda
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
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
    </div>
  );
}