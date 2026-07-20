import { FiInbox } from 'react-icons/fi';

const EmptyState = ({ icon: Icon = FiInbox, title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in">
    <div className="mb-4 rounded-full bg-primary-50 dark:bg-slate-800 p-4">
      <Icon className="h-8 w-8 text-primary-500" />
    </div>
    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">{title}</h3>
    {description && (
      <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">{description}</p>
    )}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export default EmptyState;
