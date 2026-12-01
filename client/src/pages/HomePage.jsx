import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import ItemCard from '../components/ItemCard';
import { CAMPUS_LOCATIONS, ITEM_CATEGORIES } from '../constants/options';

export default function HomePage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter states
  const [type, setType] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [search, setSearch] = useState('');
  const [includeResolved, setIncludeResolved] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function fetchItems() {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (type) params.type = type;
        if (category) params.category = category;
        if (location.trim()) params.location = location.trim();
        if (search.trim()) params.search = search.trim();
        if (includeResolved) params.includeResolved = 'true';

        const res = await api.get('/items', { params });
        if (!ignore) {
          setItems(res.data.items || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              'Could not load items. Please make sure the server is running.'
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    // Small debounce for smoother typing in search/location inputs
    const timer = setTimeout(fetchItems, 200);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [type, category, location, search, includeResolved]);

  const hasFilters = Boolean(
    type || category || location.trim() || search.trim() || includeResolved
  );

  function resetFilters() {
    setType('');
    setCategory('');
    setLocation('');
    setSearch('');
    setIncludeResolved(false);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Hero section */}
      <section className="mb-8 rounded-3xl bg-gradient-to-r from-indigo-600 to-blue-600 px-6 py-8 text-white shadow-sm sm:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Campus Lost &amp; Found Board
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-indigo-100 sm:text-base">
              Misplaced your ID card, water bottle, or calculator? Check recent
              campus reports or post a lost/found item in seconds.
            </p>
          </div>
          <Link
            to="/post"
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
          >
            + Report Lost / Found Item
          </Link>
        </div>
      </section>

      {/* Search & Filters */}
      <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 md:grid-cols-4">
          {/* Keyword Search */}
          <div className="md:col-span-2">
            <label htmlFor="search-input" className="sr-only">
              Search items
            </label>
            <input
              id="search-input"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by keyword (e.g., calculator, Casio, bottle)..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>

          {/* Category */}
          <div>
            <label htmlFor="category-filter" className="sr-only">
              Filter by category
            </label>
            <select
              id="category-filter"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm capitalize focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            >
              <option value="">All Categories</option>
              {ITEM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Location */}
          <div>
            <label htmlFor="location-filter" className="sr-only">
              Filter by location
            </label>
            <input
              id="location-filter"
              type="text"
              list="campus-location-options"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="All Locations"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
            <datalist id="campus-location-options">
              {CAMPUS_LOCATIONS.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
          </div>
        </div>

        {/* Type pills + Resolved toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex items-center gap-2">
            {[
              { value: '', label: 'All' },
              { value: 'lost', label: 'Lost' },
              { value: 'found', label: 'Found' },
            ].map((option) => (
              <button
                key={option.label}
                type="button"
                onClick={() => setType(option.value)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  type === option.value
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={includeResolved}
                onChange={(e) => setIncludeResolved(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Show resolved items</span>
            </label>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Error state */}
      {error && (
        <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Loading skeleton */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
            >
              <div className="h-36 rounded-xl bg-slate-200" />
              <div className="mt-4 h-4 w-2/3 rounded bg-slate-200" />
              <div className="mt-2 h-3 w-full rounded bg-slate-100" />
              <div className="mt-2 h-3 w-1/2 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        /* Empty state */
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <h2 className="text-lg font-semibold text-slate-900">
            No items match your search
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {hasFilters
              ? 'Try clearing some filters or toggling "Show resolved items".'
              : 'Be the first to post a lost or found item on campus!'}
          </p>
          <div className="mt-5 flex justify-center gap-3">
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Reset Filters
              </button>
            )}
            <Link
              to="/post"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Post an Item
            </Link>
          </div>
        </div>
      ) : (
        /* Results grid */
        <>
          <p className="mb-4 text-xs font-medium uppercase tracking-wide text-slate-500">
            Showing {items.length} {items.length === 1 ? 'item' : 'items'} (newest first)
          </p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
