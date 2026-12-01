import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import ItemForm from '../components/ItemForm';

export default function PostItemPage() {
  const navigate = useNavigate();

  async function handleCreate(formData) {
    const res = await api.post('/items', formData);
    navigate(`/items/${res.data.item._id}`);
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">
          Report a Lost or Found Item
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Provide clear details and contact info so students can reach you
          quickly.
        </p>

        <div className="mt-6">
          <ItemForm submitLabel="Publish Post" onSubmit={handleCreate} />
        </div>
      </div>
    </div>
  );
}
