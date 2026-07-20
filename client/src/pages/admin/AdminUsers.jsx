import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { FiSearch, FiTrash2, FiLock, FiUnlock, FiShield } from 'react-icons/fi';
import { userService } from '../../services/userService';
import { useAuth } from '../../context/AuthContext';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import { TableRowSkeleton } from '../../components/Skeletons';
import { formatDate, getInitials } from '../../utils/formatters';

const AdminUsers = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [confirmAction, setConfirmAction] = useState(null); // { type, user }

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await userService.getUsers({ search: search || undefined, page, limit: 10 });
      setUsers(data.users);
      setPages(data.pages);
    } catch (err) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    const timer = setTimeout(fetchUsers, 300);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  const handleAction = async () => {
    const { type, user } = confirmAction;
    try {
      if (type === 'delete') {
        await userService.deleteUser(user._id);
        setUsers((prev) => prev.filter((u) => u._id !== user._id));
        toast.success('User deleted');
      } else if (type === 'block') {
        await userService.blockUser(user._id);
        setUsers((prev) => prev.map((u) => (u._id === user._id ? { ...u, isBlocked: true } : u)));
        toast.success('User blocked');
      } else if (type === 'unblock') {
        await userService.unblockUser(user._id);
        setUsers((prev) => prev.map((u) => (u._id === user._id ? { ...u, isBlocked: false } : u)));
        toast.success('User unblocked');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Action failed');
    }
  };

  const actionMessages = {
    delete: `Permanently delete ${confirmAction?.user?.name}'s account and all their tasks?`,
    block: `Block ${confirmAction?.user?.name}? They will not be able to log in.`,
    unblock: `Unblock ${confirmAction?.user?.name}? They will regain access immediately.`,
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">User Management</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">View, block, or remove platform users</p>
      </div>

      <div className="relative max-w-sm">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          className="input-field pl-10"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
        />
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-700 text-left text-xs uppercase text-slate-400">
              <th className="p-4">User</th>
              <th className="p-4">Role</th>
              <th className="p-4">Status</th>
              <th className="p-4">Joined</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => <TableRowSkeleton key={i} />)
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <EmptyState title="No users found" />
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u._id} className="border-b border-slate-50 dark:border-slate-800 last:border-0">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      {u.avatar ? (
                        <img src={u.avatar} className="h-9 w-9 rounded-full object-cover" alt={u.name} />
                      ) : (
                        <div className="h-9 w-9 rounded-full bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 flex items-center justify-center text-xs font-semibold">
                          {getInitials(u.name)}
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-slate-800 dark:text-white">{u.name}</p>
                        <p className="text-xs text-slate-400">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="badge bg-primary-50 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300">
                      {u.role === 'admin' && <FiShield className="mr-1 h-3 w-3" />}
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4">
                    <span
                      className={`badge ${
                        u.isBlocked
                          ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                      }`}
                    >
                      {u.isBlocked ? 'Blocked' : 'Active'}
                    </span>
                  </td>
                  <td className="p-4 text-slate-500 dark:text-slate-400">{formatDate(u.createdAt)}</td>
                  <td className="p-4">
                    <div className="flex justify-end gap-1">
                      {u._id !== currentUser.id && (
                        <>
                          <button
                            onClick={() =>
                              setConfirmAction({ type: u.isBlocked ? 'unblock' : 'block', user: u })
                            }
                            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-amber-600"
                            title={u.isBlocked ? 'Unblock' : 'Block'}
                          >
                            {u.isBlocked ? <FiUnlock className="h-4 w-4" /> : <FiLock className="h-4 w-4" />}
                          </button>
                          <button
                            onClick={() => setConfirmAction({ type: 'delete', user: u })}
                            className="rounded-lg p-2 text-slate-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600"
                            title="Delete"
                          >
                            <FiTrash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            className="btn-secondary disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-sm text-slate-500 px-2">
            Page {page} of {pages}
          </span>
          <button
            disabled={page === pages}
            onClick={() => setPage((p) => p + 1)}
            className="btn-secondary disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleAction}
        title={
          confirmAction?.type === 'delete'
            ? 'Delete User'
            : confirmAction?.type === 'block'
            ? 'Block User'
            : 'Unblock User'
        }
        message={confirmAction ? actionMessages[confirmAction.type] : ''}
        confirmText={confirmAction?.type === 'delete' ? 'Delete' : 'Confirm'}
        danger={confirmAction?.type !== 'unblock'}
      />
    </div>
  );
};

export default AdminUsers;
