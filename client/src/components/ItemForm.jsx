import { useState } from 'react';
import api from '../api/axios';
import {
  CAMPUS_LOCATIONS,
  ITEM_CATEGORIES,
  toInputDate,
} from '../constants/options';
import { useAuth } from '../context/AuthContext';

/**
 * Shared form for creating and editing a Lost or Found item.
 * Hides the image upload field automatically when Cloudinary is not configured.
 */
export default function ItemForm({
  initialData = null,
  onSubmit,
  submitLabel = 'Post Item',
  onCancel,
}) {
  const { appConfig } = useAuth();

  const initialLocation = initialData?.location || 'Library';
  const isPresetLocation = CAMPUS_LOCATIONS.includes(initialLocation);

  const [type, setType] = useState(initialData?.type || 'lost');
  const [title, setTitle] = useState(initialData?.title || '');
  const [category, setCategory] = useState(initialData?.category || 'electronics');
  const [locationSelect, setLocationSelect] = useState(
    isPresetLocation ? initialLocation : 'Other'
  );
  const [customLocation, setCustomLocation] = useState(
    isPresetLocation ? '' : initialLocation
  );
  const [date, setDate] = useState(toInputDate(initialData?.date));
  const [description, setDescription] = useState(initialData?.description || '');
  const [contactInfo, setContactInfo] = useState(initialData?.contactInfo || '');
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl || '');

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      // Let Axios/browser automatically set multipart/form-data with the boundary
      const res = await api.post('/upload', formData);
      setImageUrl(res.data.imageUrl);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to upload image. Please try again.'
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const finalLocation =
      locationSelect === 'Other' ? customLocation.trim() : locationSelect;

    if (title.trim().length < 3) {
      setError('Title must be at least 3 characters.');
      return;
    }
    if (!finalLocation) {
      setError('Please enter the campus location.');
      return;
    }
    if (!description.trim()) {
      setError('Please add a short description.');
      return;
    }
    if (!contactInfo.trim()) {
      setError('Please provide contact info so the owner/finder can reach you.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        type,
        title: title.trim(),
        category,
        location: finalLocation,
        date,
        description: description.trim(),
        contactInfo: contactInfo.trim(),
        imageUrl: imageUrl.trim(),
      });
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not save item. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Lost / Found toggle */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          What are you reporting?
        </label>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setType('lost')}
            className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
              type === 'lost'
                ? 'border-rose-600 bg-rose-50 text-rose-700 ring-2 ring-rose-200'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            I Lost Something
          </button>
          <button
            type="button"
            onClick={() => setType('found')}
            className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
              type === 'found'
                ? 'border-emerald-600 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-200'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            I Found Something
          </button>
        </div>
      </div>

      {/* Title */}
      <div>
        <label
          htmlFor="item-title"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Item Title *
        </label>
        <input
          id="item-title"
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Casio Scientific Calculator or Blue Water Bottle"
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />
      </div>

      {/* Category & Date */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="item-category"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Category *
          </label>
          <select
            id="item-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm capitalize focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          >
            {ITEM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="item-date"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Date {type === 'lost' ? 'Lost' : 'Found'} *
          </label>
          <input
            id="item-date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>
      </div>

      {/* Location */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="item-location"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Campus Location *
          </label>
          <select
            id="item-location"
            value={locationSelect}
            onChange={(e) => setLocationSelect(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          >
            {CAMPUS_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
            <option value="Other">Other (specify)</option>
          </select>
        </div>

        {locationSelect === 'Other' && (
          <div>
            <label
              htmlFor="item-custom-location"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Specify Location *
            </label>
            <input
              id="item-custom-location"
              type="text"
              required
              value={customLocation}
              onChange={(e) => setCustomLocation(e.target.value)}
              placeholder="e.g., Parking Lot B"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
        )}
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="item-description"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Description *
        </label>
        <textarea
          id="item-description"
          rows={4}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe color, brand, stickers, or exact spot where it was lost/found..."
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />
      </div>

      {/* Contact Info */}
      <div>
        <label
          htmlFor="item-contact"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Contact Info *
        </label>
        <input
          id="item-contact"
          type="text"
          required
          value={contactInfo}
          onChange={(e) => setContactInfo(e.target.value)}
          placeholder="e.g., Phone/WhatsApp +91 98765 43210 or college email"
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />
      </div>

      {/* Optional Image Upload: shown ONLY when Cloudinary is configured */}
      {appConfig.imageUploadEnabled && (
        <div>
          <label
            htmlFor="item-image"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Photo (optional)
          </label>
          <input
            id="item-image"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={uploading}
            className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
          />
          {uploading && (
            <p className="mt-1.5 text-xs text-indigo-600">Uploading photo...</p>
          )}
          {imageUrl && !uploading && (
            <div className="mt-2 flex items-center gap-3">
              <img
                src={imageUrl}
                alt="Preview"
                className="h-16 w-16 rounded-lg border border-slate-200 object-contain"
              />
              <button
                type="button"
                onClick={() => setImageUrl('')}
                className="text-xs font-medium text-rose-600 hover:underline"
              >
                Remove photo
              </button>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting || uploading}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
