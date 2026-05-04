import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ordersAPI, paymentsAPI } from '../api/axios';
import './CheckoutPage.css';

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const toast = useToast();

  const [step, setStep] = useState('address'); // address | payment | result
  const [submitting, setSubmitting] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [paymentResult, setPaymentResult] = useState(null);

  const [address, setAddress] = useState({
    fullName: '', street: '', city: '', zip: '', country: '',
  });

  const [card, setCard] = useState({
    number: '', expiry: '', cvv: '', holder: '',
  });

  if (!isAuthenticated) {
    return (
      <div className="page" id="checkout-page">
        <div className="container empty-state animate-fadeIn">
          <div className="empty-state-icon">🔒</div>
          <h3>Please log in to checkout</h3>
          <Link to="/login" className="btn btn-primary" style={{ marginTop: '16px' }}>Login</Link>
        </div>
      </div>
    );
  }

  if (items.length === 0 && step === 'address') {
    return (
      <div className="page" id="checkout-page">
        <div className="container empty-state animate-fadeIn">
          <div className="empty-state-icon">🛒</div>
          <h3>Your cart is empty</h3>
          <Link to="/" className="btn btn-primary" style={{ marginTop: '16px' }}>Browse Books</Link>
        </div>
      </div>
    );
  }

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const deliveryAddress = `${address.fullName}, ${address.street}, ${address.city}, ${address.zip}, ${address.country}`;
      const orderData = {
        items: items.map(i => ({ bookId: i.bookId, quantity: i.quantity })),
        deliveryAddress,
      };
      const res = await ordersAPI.create(orderData);
      setOrderId(res.data.orderId || res.data.id || 1);
      setStep('payment');
      toast.info('Order created! Complete payment.');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create order';
      toast.error(msg);
      // Fallback for demo mode
      if (!err.response) {
        setOrderId(Math.floor(Math.random() * 10000) + 1);
        setStep('payment');
        toast.info('Demo mode — order created locally');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const paymentData = { orderId, amount: totalPrice };
      const res = await paymentsAPI.process(paymentData);
      setPaymentResult({ success: true, transactionId: res.data.transactionId || 'TXN-' + Date.now() });
      clearCart();
      setStep('result');
      toast.success('Payment successful!');
    } catch (err) {
      if (err.response?.status === 402) {
        setPaymentResult({ success: false, message: 'Payment declined' });
        setStep('result');
        toast.error('Payment declined');
      } else if (!err.response) {
        // Demo fallback
        setPaymentResult({ success: true, transactionId: 'TXN-DEMO-' + Date.now() });
        clearCart();
        setStep('result');
        toast.success('Demo mode — payment successful!');
      } else {
        toast.error('Payment processing error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page" id="checkout-page">
      <div className="container">
        <div className="page-header animate-fadeInUp">
          <h1 className="page-title">Checkout</h1>
        </div>

        {/* Progress */}
        <div className="checkout-progress glass animate-fadeInUp">
          {['Delivery', 'Payment', 'Confirmation'].map((label, i) => {
            const steps = ['address', 'payment', 'result'];
            const isActive = steps.indexOf(step) >= i;
            return (
              <div key={label} className={`progress-step ${isActive ? 'active' : ''}`}>
                <div className="progress-dot">{i + 1}</div>
                <span>{label}</span>
              </div>
            );
          })}
        </div>

        <div className="checkout-body animate-fadeInUp">
          {step === 'address' && (
            <form className="checkout-form glass-strong" onSubmit={handleAddressSubmit}>
              <h3>📦 Delivery Address</h3>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input className="form-input" required value={address.fullName}
                    onChange={e => setAddress(a => ({...a, fullName: e.target.value}))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Street Address</label>
                <input className="form-input" required value={address.street}
                  onChange={e => setAddress(a => ({...a, street: e.target.value}))} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input className="form-input" required value={address.city}
                    onChange={e => setAddress(a => ({...a, city: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">ZIP Code</label>
                  <input className="form-input" required value={address.zip}
                    onChange={e => setAddress(a => ({...a, zip: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Country</label>
                  <input className="form-input" required value={address.country}
                    onChange={e => setAddress(a => ({...a, country: e.target.value}))} />
                </div>
              </div>
              <div className="checkout-total">
                <span>Total:</span>
                <span className="total-amount">${totalPrice.toFixed(2)}</span>
              </div>
              <button type="submit" className="btn btn-primary btn-lg" disabled={submitting} style={{width:'100%'}}>
                {submitting ? 'Creating Order...' : 'Continue to Payment'}
              </button>
            </form>
          )}

          {step === 'payment' && (
            <form className="checkout-form glass-strong" onSubmit={handlePaymentSubmit}>
              <h3>💳 Payment Details</h3>
              <p className="payment-note">Order #{orderId} — ${totalPrice.toFixed(2)}</p>
              <div className="form-group">
                <label className="form-label">Card Holder Name</label>
                <input className="form-input" required value={card.holder}
                  onChange={e => setCard(c => ({...c, holder: e.target.value}))} placeholder="John Doe" />
              </div>
              <div className="form-group">
                <label className="form-label">Card Number</label>
                <input className="form-input" required value={card.number} maxLength={19}
                  onChange={e => setCard(c => ({...c, number: e.target.value}))} placeholder="4242 4242 4242 4242" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Expiry</label>
                  <input className="form-input" required value={card.expiry}
                    onChange={e => setCard(c => ({...c, expiry: e.target.value}))} placeholder="MM/YY" />
                </div>
                <div className="form-group">
                  <label className="form-label">CVV</label>
                  <input className="form-input" required type="password" maxLength={4} value={card.cvv}
                    onChange={e => setCard(c => ({...c, cvv: e.target.value}))} placeholder="•••" />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-lg" disabled={submitting} style={{width:'100%'}}>
                {submitting ? 'Processing...' : `Pay $${totalPrice.toFixed(2)}`}
              </button>
            </form>
          )}

          {step === 'result' && (
            <div className="checkout-result glass-strong animate-scaleIn">
              {paymentResult?.success ? (
                <>
                  <div className="result-icon success">✓</div>
                  <h2>Payment Successful!</h2>
                  <p>Transaction ID: <strong>{paymentResult.transactionId}</strong></p>
                  <p>Order #{orderId} has been confirmed.</p>
                  <div className="result-actions">
                    <Link to="/orders" className="btn btn-primary">View Orders</Link>
                    <Link to="/" className="btn btn-secondary">Continue Shopping</Link>
                  </div>
                </>
              ) : (
                <>
                  <div className="result-icon error">✕</div>
                  <h2>Payment Declined</h2>
                  <p>{paymentResult?.message || 'Your payment could not be processed.'}</p>
                  <button className="btn btn-primary" onClick={() => setStep('payment')}>Try Again</button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
