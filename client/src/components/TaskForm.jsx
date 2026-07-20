import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { FiUpload } from 'react-icons/fi';
import { STATUS_OPTIONS, PRIORITY_OPTIONS } from '../utils/constants';

const COLOR_OPTIONS = ['#6366f1', '#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#a855f7', '#ec4899'];

const TaskForm = ({ initialData, onSubmit, onCancel, loading }) => {
  const [color, setColor] = useState(initialData?.colorLabel || COLOR_OPTIONS[0]);
  const [file, setFile] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: initialData?.title || '',
      description: initialData?.description || '',
      status: initialData?.status || 'Pending',
      priority: initialData?.priority || 'Medium',
      dueDate: initialData?.dueDate ? initialData.dueDate.substring(0, 10) : '',
      category: initialData?.category || 'General',
      tags: initialData?.tags?.join(', ') || '',
    },
  });

  const submitHandler = (data) => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description || '');
    formData.append('status', data.status);
    formData.append('priority', data.priority);
    if (data.dueDate) formData.append('dueDate', data.dueDate);
    formData.append('category', data.category || 'General');
    formData.append('colorLabel', color);
    if (data.tags) {
      data.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .forEach((tag) => formData.append('tags[]', tag));
    }
    if (file) formData.append('attachment', file);

    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit(submitHandler)} className="space-y-4">
      <div>
        <label className="label">Title *</label>
        <input
          className="input-field"
          placeholder="e.g. Design landing page"
          {...register('title', { required: 'Title is required' })}
        />
        {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title.message}</p>}
      </div>

      <div>
        <label className="label">Description</label>
        <textarea
          rows={3}
          className="input-field resize-none"
          placeholder="Add more details..."
          {...register('description')}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Status</label>
          <select className="input-field" {...register('status')}>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Priority</label>
          <select className="input-field" {...register('priority')}>
            {PRIORITY_OPTIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Due Date</label>
          <input type="date" className="input-field" {...register('dueDate')} />
        </div>
        <div>
          <label className="label">Category</label>
          <input className="input-field" placeholder="e.g. Design" {...register('category')} />
        </div>
      </div>

      <div>
        <label className="label">Tags (comma separated)</label>
        <input className="input-field" placeholder="frontend, urgent, review" {...register('tags')} />
      </div>

      <div>
        <label className="label">Color Label</label>
        <div className="flex gap-2">
          {COLOR_OPTIONS.map((c) => (
            <button
              type="button"
              key={c}
              onClick={() => setColor(c)}
              className={`h-7 w-7 rounded-full transition-transform ${
                color === c ? 'ring-2 ring-offset-2 ring-slate-400 scale-110' : ''
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      <div>
        <label className="label">Attachment (optional)</label>
        <label className="flex items-center gap-2 cursor-pointer rounded-xl border border-dashed border-slate-300 dark:border-slate-600 px-4 py-3 text-sm text-slate-500 hover:border-primary-400 transition-colors">
          <FiUpload className="h-4 w-4" />
          {file ? file.name : initialData?.attachment?.name || 'Choose a file (max 5MB)'}
          <input type="file" className="hidden" onChange={(e) => setFile(e.target.files[0])} />
        </label>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Saving...' : initialData ? 'Save Changes' : 'Create Task'}
        </button>
      </div>
    </form>
  );
};

export default TaskForm;
