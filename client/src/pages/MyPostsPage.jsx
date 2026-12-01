import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import ItemForm from '../components/ItemForm';
import ItemImage from '../components/ItemImage';
import { ResolvedBadge, TypeBadge } from '../components/StatusBadge';
import { formatDate } from '../constants/options';

export default function MyPostsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingItem, setEditingItem] = useState(null);

  async function fetchMyItems() {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/items/mine');
      setItems(res.data.items || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your posts.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMyItems();
  }, []);

  async function handleToggleResolve(itemId) {
    try {
      const res = await api.patch(`/items/${itemId}/resolve`);
      setItems((prev) =>
        prev.map((item) => (item._id === itemId ? res.data.item : item))
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update status.');
    }
  }

  async function handleDelete(itemId) {
    const confirmed = window.confirm(
      'Delete this post permanently? This cannot be undone.'
    );
    if (!confirmed) return;

    try {
      await api.delete(`/items/${itemId}`);
      setItems((prev) => prev.filter((item) => item._id !== itemId));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete item.');
    }
  }

  async function handleUpdate(updatedData) {
    const res = await api.put(`/items/${editingItem._id}`, updatedData);
    setItems((prev) =>
      prev.map((item) => (item._id === editingItem._id ? res.data.item : item))
    );
    setEditingItem(null);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Posts</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your active and resolved campus lost &amp; found listings.
          </p>
        </div>
        <Link
          to="/post"
          className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          + New Post
        </Link>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {editingItem && (
        <div className="mb-8 rounded-3xl border border-indigo-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-slate-900">
            Editing: {editingItem.title}
          </h2>
          <ItemForm
            key={editingItem._id}
            initialData={editingItem}
            submitLabel="Save Changes"
            onSubmit={handleUpdate}
            onCancel={() => setEditingItem(null)}
          />
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <h2 className="text-lg font-semibold text-slate-900">
            You haven&apos;t posted any items yet
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Lost or found something on campus? Create your first post now.
          </p>
          <Link
            to="/post"
            className="mt-5 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Post an Item
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item._id}
              className="flex flex-col gap-4 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
            >
              <Link
                to={`/items/${item._id}`}
                className="w-full shrink-0 overflow-hidden rounded-xl sm:w-36"
              >
                <ItemImage
                  imageUrl={item.imageUrl}
                  title={item.title}
                  category={item.category}
                  className="h-28"
                />
              </Link>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <TypeBadge type={item.type} />
                  {item.status === 'resolved' && <ResolvedBadge />}
                  <span className="text-xs text-slate-500">
                    {item.category} &bull; {item.location} &bull;{' '}
                    {formatDate(item.date)}
                  </span>
                </div>

                <Link
                  to={`/items/${item._id}`}
                  className="mt-1.5 block truncate text-lg font-semibold text-slate-900 hover:text-indigo-600"
                >
                  {item.title}
                </Link>

                <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                  {item.description}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col">
                <button
                  type="button"
                  onClick={() => handleToggleResolve(item._id)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    item.status === 'resolved'
                      ? 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}
                >
                  {item.status === 'resolved'
                    ? 'Reopen Item'
                    : 'Mark Resolved'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingItem(item)}
                  className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item._id)}
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
