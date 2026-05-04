import { useState, useEffect } from 'react';
import { ordersAPI } from '../api/axios';
import './OrdersPage.css';

const STATUS_BADGE = {
  PENDING: 'badge-warning',
  PAID: 'badge-info',
  SHIPPED: 'badge-accent',
  DELIVERED: 'badge-success',
  CANCELLED: 'badge-error',
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await ordersAPI.getAll();
        setOrders(res.data || []);
      } catch {
        // Mock fallback
        setOrders([
          { orderId: 1001, status: 'DELIVERED', totalAmount: 45.98, createdAt: '2026-04-10T12:00:00Z', deliveryAddress: '123 Main St', itemCount: 3 },
          { orderId: 1002, status: 'SHIPPED', totalAmount: 22.50, createdAt: '2026-04-20T09:30:00Z', deliveryAddress: '456 Oak Ave', itemCount: 1 },
          { orderId: 1003, status: 'PENDING', totalAmount: 67.47, createdAt: '2026-04-27T15:45:00Z', deliveryAddress: '789 Pine Rd', itemCount: 4 },
        ]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return (
    <div className="page"><div className="container loading-screen"><div className="spinner" /></div></div>
  );

  return (
    <div className="page" id="orders-page">
      <div className="container">
        <div className="page-header animate-fadeInUp">
          <h1 className="page-title">My Orders</h1>
          <p className="page-subtitle">Track your order history</p>
        </div>

        {orders.length === 0 ? (
          <div className="empty-state animate-fadeIn">
            <div className="empty-state-icon">📋</div>
            <h3>No orders yet</h3>
            <p>Your order history will appear here</p>
          </div>
        ) : (
          <div className="orders-list stagger">
            {orders.map((order) => (
              <div key={order.orderId} className="order-card glass">
                <div className="order-card-header">
                  <div>
                    <span className="order-id">Order #{order.orderId}</span>
                    <span className="order-date">
                      {new Date(order.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric', month: 'short', day: 'numeric'
                      })}
                    </span>
                  </div>
                  <span className={`badge ${STATUS_BADGE[order.status] || 'badge-info'}`}>
                    {order.status}
                  </span>
                </div>
                <div className="order-card-body">
                  <div className="order-detail">
                    <span className="detail-label">Delivery</span>
                    <span className="detail-value">{order.deliveryAddress}</span>
                  </div>
                  <div className="order-detail">
                    <span className="detail-label">Total</span>
                    <span className="detail-value order-total">${Number(order.totalAmount).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
