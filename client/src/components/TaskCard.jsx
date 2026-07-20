import { motion } from 'framer-motion';
import { FiEdit2, FiTrash2, FiPaperclip, FiClock } from 'react-icons/fi';
import { STATUS_STYLES, PRIORITY_STYLES } from '../utils/constants';
import { formatDate, isOverdue, getInitials } from '../utils/formatters';

const TaskCard = ({ task, onEdit, onDelete }) => {
  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className="card p-4 flex flex-col gap-3"
      style={{ borderLeft: `4px solid ${task.colorLabel || '#6366f1'}` }}
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-semibold text-slate-800 dark:text-white leading-snug line-clamp-2">
          {task.title}
        </h4>
        <div className="flex gap-1 shrink-0">
          <button
            onClick={() => onEdit(task)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-primary-600 transition-colors"
          >
            <FiEdit2 className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(task)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 transition-colors"
          >
            <FiTrash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {task.description && (
        <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2">{task.description}</p>
      )}

      <div className="flex flex-wrap items-center gap-1.5">
        <span className={`badge ${STATUS_STYLES[task.status]}`}>{task.status}</span>
        <span className={`badge ${PRIORITY_STYLES[task.priority]}`}>{task.priority}</span>
        {task.category && (
          <span className="badge bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300">
            {task.category}
          </span>
        )}
      </div>

      {task.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {task.tags.map((tag) => (
            <span key={tag} className="text-xs text-primary-600 dark:text-primary-400">
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700">
        <div
          className={`flex items-center gap-1 text-xs ${
            overdue ? 'text-red-500 font-medium' : 'text-slate-400'
          }`}
        >
          <FiClock className="h-3.5 w-3.5" />
          {formatDate(task.dueDate)}
          {overdue && ' (overdue)'}
        </div>
        <div className="flex items-center gap-2">
          {task.attachment?.url && <FiPaperclip className="h-3.5 w-3.5 text-slate-400" />}
          {task.assignedTo && (
            <div
              title={task.assignedTo.name}
              className="h-6 w-6 rounded-full bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 flex items-center justify-center text-[10px] font-semibold"
            >
              {getInitials(task.assignedTo.name)}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default TaskCard;
