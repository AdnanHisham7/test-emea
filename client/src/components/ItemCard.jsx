import { Link } from 'react-router-dom';
import { formatDate } from '../constants/options';
import ItemImage from './ItemImage';
import { ResolvedBadge, TypeBadge } from './StatusBadge';

export default function ItemCard({ item }) {
  return (
    <Link
      to={`/items/${item._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
    >
      <div className="relative overflow-hidden">
        <ItemImage
          imageUrl={item.imageUrl}
          title={item.title}
          category={item.category}
          className="h-44"
        />
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <TypeBadge type={item.type} />
          {item.status === 'resolved' && <ResolvedBadge />}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium capitalize text-slate-700">
            {item.category}
          </span>
          <span>{formatDate(item.date)}</span>
        </div>

        <h3 className="mt-1 line-clamp-1 text-base font-semibold text-slate-900 group-hover:text-indigo-600">
          {item.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-slate-600">
          {item.description}
        </p>

        <div className="mt-4 flex items-center gap-1.5 border-t border-slate-100 pt-3 text-xs font-medium text-slate-600">
          <svg
            className="h-4 w-4 shrink-0 text-slate-400"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          <span className="truncate">{item.location}</span>
        </div>
      </div>
    </Link>
  );
}
