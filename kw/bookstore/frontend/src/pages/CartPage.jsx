import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { getImageSrc } from '../api/axios';
import './CartPage.css';

export default function CartPage() {
  const { items, updateQuantity, removeFromCart, totalPrice, totalItems } = useCart();

  if (items.length === 0) {
    return (
      <div className="page" id="cart-page">
        <div className="container">
          <div className="empty-state animate-fadeIn">
            <div className="empty-state-icon">🛒</div>
            <h3>Your cart is empty</h3>
            <p>Browse our catalog and find something you love</p>
            <Link to="/" className="btn btn-primary" style={{ marginTop: '16px' }}>
              Browse Books
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page" id="cart-page">
      <div className="container">
        <div className="page-header animate-fadeInUp">
          <h1 className="page-title">Shopping Cart</h1>
          <p className="page-subtitle">{totalItems} item{totalItems !== 1 ? 's' : ''} in your cart</p>
        </div>

        <div className="cart-layout animate-fadeInUp">
          {/* Cart items */}
          <div className="cart-items">
            {items.map((item) => (
              <div key={item.bookId} className="cart-item glass" id={`cart-item-${item.bookId}`}>
                <img
                  src={getImageSrc(item.coverImageUrl) || `https://picsum.photos/seed/book${item.bookId}/120/160`}
                  alt={item.title}
                  className="cart-item-img"
                />
                <div className="cart-item-info">
                  <h4 className="cart-item-title">{item.title}</h4>
                  <p className="cart-item-author">{item.author}</p>
                  <span className="cart-item-price">${Number(item.price).toFixed(2)}</span>
                </div>
                <div className="cart-item-controls">
                  <div className="qty-control">
                    <button
                      className="btn btn-icon btn-sm"
                      onClick={() => updateQuantity(item.bookId, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >−</button>
                    <span className="qty-value">{item.quantity}</span>
                    <button
                      className="btn btn-icon btn-sm"
                      onClick={() => updateQuantity(item.bookId, item.quantity + 1)}
                    >+</button>
                  </div>
                  <span className="cart-item-subtotal">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => removeFromCart(item.bookId)}
                  >Remove</button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="cart-summary glass-strong">
            <h3>Order Summary</h3>
            <div className="divider" />
            <div className="summary-row">
              <span>Subtotal ({totalItems} items)</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span className="text-accent">Free</span>
            </div>
            <div className="divider" />
            <div className="summary-row summary-total">
              <span>Total</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>
            <Link to="/checkout" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
              Proceed to Checkout
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
