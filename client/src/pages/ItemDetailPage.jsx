import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import ItemForm from '../components/ItemForm';
import ItemImage from '../components/ItemImage';
import { ResolvedBadge, TypeBadge } from '../components/StatusBadge';
import { formatDate } from '../constants/options';
import { useAuth } from '../context/AuthContext';

export default function ItemDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    async function loadItem() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/items/${id}`);
        setItem(res.data.item);
      } catch (err) {
        setError(err.response?.data?.message || 'Item could not be loaded.');
      } finally {
        setLoading(false);
      }
    }
    loadItem();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700">
          <p className="font-semibold">{error || 'Item not found.'}</p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-xl bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            Back to Board
          </Link>
        </div>
      </div>
    );
  }

  const ownerId = typeof item.user === 'object' ? item.user?._id : item.user;
  const isOwner = Boolean(user && ownerId && user.id === ownerId);
  const isAdmin = Boolean(user && user.role === 'admin');

  async function handleToggleResolve() {
    setActionLoading(true);
    try {
      const res = await api.patch(`/items/${item._id}/resolve`);
      setItem(res.data.item);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleEditSave(updatedData) {
    const res = await api.put(`/items/${item._id}`, updatedData);
    setItem(res.data.item);
    setEditing(false);
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      'Are you sure you want to delete this post? This cannot be undone.'
    );
    if (!confirmed) return;

    setActionLoading(true);
    try {
      await api.delete(`/items/${item._id}`);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete post.');
      setActionLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <span>&larr;</span> Back to Board
      </Link>

      {editing ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="mb-5 text-xl font-bold text-slate-900">Edit Item</h1>
          <ItemForm
            initialData={item}
            submitLabel="Save Changes"
            onSubmit={handleEditSave}
            onCancel={() => setEditing(false)}
          />
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="relative">
            <ItemImage
              imageUrl={item.imageUrl}
              title={item.title}
              category={item.category}
              className="h-64 sm:h-80"
            />
            <div className="absolute left-4 top-4 flex items-center gap-2">
              <TypeBadge type={item.type} />
              {item.status === 'resolved' && <ResolvedBadge />}
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span className="rounded-md bg-slate-100 px-2.5 py-1 font-semibold capitalize text-slate-700">
                {item.category}
              </span>
              <span>Posted on {formatDate(item.createdAt)}</span>
            </div>

            <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
              {item.title}
            </h1>

            <div className="mt-4 grid gap-3 rounded-2xl bg-slate-50 p-4 text-sm sm:grid-cols-3">
              <div>
                <p className="text-xs font-medium uppercase text-slate-500">
                  Location
                </p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {item.location}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase text-slate-500">
                  Date {item.type === 'lost' ? 'Lost' : 'Found'}
                </p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {formatDate(item.date)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase text-slate-500">
                  Posted By
                </p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {item.user?.name || 'Campus Student'}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                Description
              </h2>
              <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-slate-700">
                {item.description}
              </p>
            </div>

            {/* Highlighted Contact Box */}
            <div className="mt-6 rounded-2xl border border-indigo-200 bg-indigo-50 p-5">
              <h2 className="text-sm font-semibold text-indigo-900">
                Contact the Poster
              </h2>
              <p className="mt-1 text-base font-medium text-indigo-800">
                {item.contactInfo}
              </p>
              <p className="mt-1 text-xs text-indigo-600">
                Reach out directly using the details above to arrange pickup or
                verification.
              </p>
            </div>

            {/* Owner & Admin Actions */}
            {(isOwner || isAdmin) && (
              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-6">
                {isOwner && (
                  <>
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={handleToggleResolve}
                      className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                        item.status === 'resolved'
                          ? 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}
                    >
                      {item.status === 'resolved'
                        ? 'Reopen Item'
                        : 'Mark as Resolved'}
                    </button>
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={() => setEditing(true)}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Edit Post
                    </button>
                  </>
                )}
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={handleDelete}
                  className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100"
                >
                  {isAdmin && !isOwner ? 'Delete Post (Admin)' : 'Delete Post'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
