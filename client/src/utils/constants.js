export const STATUS_OPTIONS = ['Pending', 'In Progress', 'Completed', 'Cancelled'];
export const PRIORITY_OPTIONS = ['Low', 'Medium', 'High', 'Urgent'];

export const STATUS_STYLES = {
  Pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  'In Progress': 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  Completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  Cancelled: 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
};

export const PRIORITY_STYLES = {
  Low: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
  Medium: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
  High: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
  Urgent: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
};
