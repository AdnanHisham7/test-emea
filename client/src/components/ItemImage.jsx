import { useState } from 'react';

const CATEGORY_STYLES = {
  'ID card': { bg: 'bg-sky-50 text-sky-600', label: 'ID Card' },
  electronics: { bg: 'bg-indigo-50 text-indigo-600', label: 'Electronics' },
  books: { bg: 'bg-amber-50 text-amber-600', label: 'Books' },
  bottle: { bg: 'bg-teal-50 text-teal-600', label: 'Bottle' },
  clothing: { bg: 'bg-purple-50 text-purple-600', label: 'Clothing' },
  other: { bg: 'bg-slate-100 text-slate-600', label: 'Campus Item' },
};

/**
 * Displays the item's uploaded photo if available, or a clean category placeholder.
 */
export default function ItemImage({ imageUrl, title, category, className = 'h-44' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const style = CATEGORY_STYLES[category] || CATEGORY_STYLES.other;

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={title}
        onError={() => setImgFailed(true)}
        className={`w-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`flex w-full flex-col items-center justify-center gap-1.5 ${style.bg} ${className}`}
    >
      <svg
        className="h-10 w-10 opacity-75"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
        />
      </svg>
      <span className="text-xs font-medium opacity-80">
        {style.label} • No Photo
      </span>
    </div>
  );
}
