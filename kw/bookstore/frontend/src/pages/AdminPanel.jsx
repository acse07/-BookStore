import { useState, useEffect, useRef } from 'react';
import { booksAPI, ordersAPI, categoriesAPI, usersAPI, uploadAPI } from '../api/axios';
import { useToast } from '../context/ToastContext';
import './AdminPanel.css';

const STATUS_OPTIONS = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
const STATUS_BADGE = { PENDING: 'badge-warning', PAID: 'badge-info', SHIPPED: 'badge-accent', DELIVERED: 'badge-success', CANCELLED: 'badge-error' };

const EMPTY_BOOK = { title: '', author: '', isbn: '', price: '', stockQuantity: '', categoryId: '', description: '', coverImageUrl: '' };

export default function AdminPanel() {
  const toast = useToast();
  const [tab, setTab] = useState('books');
  const [books, setBooks] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editBook, setEditBook] = useState(null);
  const [bookForm, setBookForm] = useState(EMPTY_BOOK);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [b, o, c, u] = await Promise.all([
        booksAPI.getPage({ page: 0, size: 500, sort: 'title,asc' }),
        ordersAPI.getAllAdmin(),
        categoriesAPI.getAll(),
        usersAPI.getAll(),
      ]);
      setBooks(b.data.content || b.data || []);
      setOrders(o.data.content || o.data || []);
      setCategories(c.data || []);
      setUsers(u.data || []);
    } catch {
      setBooks([
        { bookId: 1, title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', price: 12.99, stockQuantity: 25, isbn: '978-0743273565' },
        { bookId: 2, title: 'Clean Code', author: 'Robert C. Martin', price: 35.99, stockQuantity: 12, isbn: '978-0132350884' },
      ]);
      setOrders([
        { orderId: 1001, status: 'PENDING', totalAmount: 45.98, createdAt: '2026-04-27T10:00:00Z', deliveryAddress: '123 Main St', user: { email: 'john@test.com' } },
        { orderId: 1002, status: 'PAID', totalAmount: 22.50, createdAt: '2026-04-26T14:30:00Z', deliveryAddress: '456 Oak Ave', user: { email: 'jane@test.com' } },
      ]);
      setCategories([
        { categoryId: 1, name: 'Фантастика' }, { categoryId: 2, name: 'Классика' },
        { categoryId: 3, name: 'Детективы' }, { categoryId: 4, name: 'IT и Наука' },
        { categoryId: 5, name: 'Психология' }, { categoryId: 6, name: 'Бизнес' },
        { categoryId: 7, name: 'История' }, { categoryId: 8, name: 'Философия' },
      ]);
      setUsers([
        { id: 1, firstName: 'Admin', lastName: 'User', email: 'admin@bookstore.com', role: 'ADMIN', createdAt: '2026-04-28T10:00:00Z' },
        { id: 2, firstName: 'John', lastName: 'Doe', email: 'john@test.com', role: 'USER', createdAt: '2026-04-28T11:00:00Z' }
      ]);
    } finally {
      setLoading(false);
    }
  }

  const openAdd = () => { setEditBook(null); setBookForm(EMPTY_BOOK); setShowForm(true); };
  const openEdit = (book) => {
    setEditBook(book);
    setBookForm({
      title: book.title, author: book.author, isbn: book.isbn,
      price: book.price, stockQuantity: book.stockQuantity,
      categoryId: book.categoryId || '', description: book.description || '',
      coverImageUrl: book.coverImageUrl || '',
    });
    setShowForm(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Можно загружать только изображения');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Максимальный размер файла — 5 МБ');
      return;
    }

    setUploading(true);
    try {
      const res = await uploadAPI.upload(file);
      const imageUrl = res.data.url;
      setBookForm(f => ({ ...f, coverImageUrl: imageUrl }));
      toast.success('Обложка загружена');
    } catch {
      toast.error('Ошибка загрузки изображения');
    } finally {
      setUploading(false);
    }
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editBook) {
        await booksAPI.update(editBook.bookId, bookForm);
        toast.success('Book updated');
      } else {
        await booksAPI.create(bookForm);
        toast.success('Book created');
      }
      setShowForm(false);
      loadData();
    } catch {
      toast.error('Failed to save book');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this book?')) return;
    try { await booksAPI.delete(id); toast.success('Book deleted'); loadData(); }
    catch { toast.error('Failed to delete'); }
  };

  const handleStatusChange = async (orderId, status) => {
    try { await ordersAPI.updateStatus(orderId, status); toast.success('Status updated'); loadData(); }
    catch { toast.error('Failed to update status'); }
  };

  const upd = (field) => (e) => setBookForm(f => ({ ...f, [field]: e.target.value }));

  const getImageSrc = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `http://localhost:8080${url}`;
  };

  if (loading) return <div className="page"><div className="container loading-screen"><div className="spinner" /></div></div>;

  return (
    <div className="page" id="admin-panel">
      <div className="container">
        <div className="page-header animate-fadeInUp">
          <h1 className="page-title">Admin Panel</h1>
          <p className="page-subtitle">Manage your bookstore</p>
        </div>

        {/* Tabs */}
        <div className="admin-tabs glass animate-fadeInUp">
          <button className={`admin-tab ${tab === 'books' ? 'active' : ''}`} onClick={() => setTab('books')}>📚 Books</button>
          <button className={`admin-tab ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>📋 Orders</button>
          <button className={`admin-tab ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>👥 Users</button>
        </div>

        {/* Books Tab */}
        {tab === 'books' && (
          <div className="admin-section animate-fadeInUp">
            <div className="flex-between" style={{ marginBottom: '16px' }}>
              <h3>{books.length} Books</h3>
              <button className="btn btn-primary btn-sm" onClick={openAdd}>+ Add Book</button>
            </div>

            {showForm && (
              <form className="admin-form glass-strong" onSubmit={handleBookSubmit}>
                <h4>{editBook ? 'Edit Book' : 'New Book'}</h4>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Title</label><input className="form-input" required value={bookForm.title} onChange={upd('title')} /></div>
                  <div className="form-group"><label className="form-label">Author</label><input className="form-input" required value={bookForm.author} onChange={upd('author')} /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">ISBN</label><input className="form-input" required value={bookForm.isbn} onChange={upd('isbn')} /></div>
                  <div className="form-group"><label className="form-label">Price</label><input className="form-input" type="number" step="0.01" min="0" required value={bookForm.price} onChange={upd('price')} /></div>
                  <div className="form-group"><label className="form-label">Stock</label><input className="form-input" type="number" min="0" required value={bookForm.stockQuantity} onChange={upd('stockQuantity')} /></div>
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-select" value={bookForm.categoryId} onChange={upd('categoryId')}>
                    <option value="">Select...</option>
                    {categories.map(c => <option key={c.categoryId} value={c.categoryId}>{c.name}</option>)}
                  </select>
                </div>

                {/* Cover Image Upload */}
                <div className="form-group">
                  <label className="form-label">Обложка книги</label>
                  <div className="cover-upload-area">
                    {bookForm.coverImageUrl ? (
                      <div className="cover-preview">
                        <img src={getImageSrc(bookForm.coverImageUrl)} alt="Cover preview" />
                        <button
                          type="button"
                          className="cover-remove-btn"
                          onClick={() => setBookForm(f => ({ ...f, coverImageUrl: '' }))}
                          title="Удалить обложку"
                        >✕</button>
                      </div>
                    ) : (
                      <div
                        className="cover-placeholder"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {uploading ? (
                          <div className="spinner" style={{ width: 28, height: 28, borderWidth: 2 }} />
                        ) : (
                          <>
                            <span className="cover-placeholder-icon">📷</span>
                            <span className="cover-placeholder-text">Нажмите чтобы загрузить обложку</span>
                            <span className="cover-placeholder-hint">JPG, PNG до 5 МБ</span>
                          </>
                        )}
                      </div>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleImageUpload}
                    />
                    {bookForm.coverImageUrl && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ marginTop: '8px' }}
                        onClick={() => fileInputRef.current?.click()}
                      >Заменить обложку</button>
                    )}
                  </div>
                </div>

                <div className="form-group"><label className="form-label">Description</label><textarea className="form-textarea" value={bookForm.description} onChange={upd('description')} rows={3} /></div>
                <div className="flex gap-sm">
                  <button type="submit" className="btn btn-primary btn-sm">{editBook ? 'Update' : 'Create'}</button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowForm(false)}>Cancel</button>
                </div>
              </form>
            )}

            <div className="admin-table-wrap glass">
              <table className="admin-table">
                <thead><tr><th>ID</th><th>Cover</th><th>Title</th><th>Author</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
                <tbody>
                  {books.map(b => (
                    <tr key={b.bookId}>
                      <td>{b.bookId}</td>
                      <td>
                        {b.coverImageUrl ? (
                          <img src={getImageSrc(b.coverImageUrl)} alt="" className="admin-book-thumb" />
                        ) : (
                          <div className="admin-book-thumb-empty">📚</div>
                        )}
                      </td>
                      <td>{b.title}</td>
                      <td>{b.author}</td>
                      <td>${Number(b.price).toFixed(2)}</td>
                      <td><span className={`badge ${b.stockQuantity > 0 ? 'badge-success' : 'badge-error'}`}>{b.stockQuantity}</span></td>
                      <td>
                        <div className="flex gap-xs">
                          <button className="btn btn-ghost btn-sm" onClick={() => openEdit(b)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(b.bookId)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {tab === 'orders' && (
          <div className="admin-section animate-fadeInUp">
            <h3 style={{ marginBottom: '16px' }}>{orders.length} Orders</h3>
            <div className="admin-table-wrap glass">
              <table className="admin-table">
                <thead><tr><th>Order #</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
                <tbody>
                  {orders.map(o => (
                    <tr key={o.orderId}>
                      <td>#{o.orderId}</td>
                      <td>{o.user?.email || 'N/A'}</td>
                      <td>${Number(o.totalAmount).toFixed(2)}</td>
                      <td><span className={`badge ${STATUS_BADGE[o.status]}`}>{o.status}</span></td>
                      <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                      <td>
                        <select className="form-select form-select-sm" value={o.status}
                          onChange={(e) => handleStatusChange(o.orderId, e.target.value)}>
                          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {tab === 'users' && (
          <div className="admin-section animate-fadeInUp">
            <h3 style={{ marginBottom: '16px' }}>{users.length} Users</h3>
            <div className="admin-table-wrap glass">
              <table className="admin-table">
                <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Registered</th></tr></thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td>{u.id}</td>
                      <td>{u.firstName} {u.lastName}</td>
                      <td>{u.email}</td>
                      <td><span className={`badge ${u.role === 'ADMIN' ? 'badge-warning' : 'badge-info'}`}>{u.role}</span></td>
                      <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
