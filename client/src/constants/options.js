export const ITEM_CATEGORIES = [
  'ID card',
  'electronics',
  'books',
  'bottle',
  'clothing',
  'other',
];

export const CAMPUS_LOCATIONS = [
  'Library',
  'Canteen',
  'Lecture Hall 3',
  'Main Block',
  'Science Lab',
  'Computer Lab',
  'Auditorium',
  'Sports Complex',
  'Hostel',
];

/**
 * Formats an ISO date string into a readable date like "Dec 1, 2026".
 */
export function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Formats a date string into YYYY-MM-DD for <input type="date" />.
 */
export function toInputDate(dateString) {
  if (!dateString) {
    return new Date().toISOString().split('T')[0];
  }
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().split('T')[0];
  }
  return date.toISOString().split('T')[0];
}
