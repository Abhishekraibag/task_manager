import { useEffect, useState, useCallback } from 'react';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';
import {
  FiCheckSquare,
  FiClock,
  FiLoader,
  FiCalendar,
  FiTrendingUp,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { taskService } from '../services/taskService';
import { useAuth } from '../context/AuthContext';
import { useTaskSocket } from '../hooks/useTaskSocket';
import StatCard from '../components/StatCard';
import { StatCardSkeleton } from '../components/Skeletons';
import EmptyState from '../components/EmptyState';
import { timeAgo } from '../utils/formatters';
import { STATUS_STYLES } from '../utils/constants';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await taskService.getDashboardStats();
      setStats(data.stats);
    } catch (err) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Refresh stats live when tasks change anywhere in the app
  useTaskSocket({
    onCreated: fetchStats,
    onUpdated: fetchStats,
    onDeleted: fetchStats,
  });

  const doughnutData = stats && {
    labels: ['Pending', 'In Progress', 'Completed', 'Cancelled'],
    datasets: [
      {
        data: [stats.pending, stats.inProgress, stats.completed, stats.cancelled],
        backgroundColor: ['#fbbf24', '#3b82f6', '#10b981', '#94a3b8'],
        borderWidth: 0,
      },
    ],
  };

  const priorityMap = { Low: 0, Medium: 0, High: 0, Urgent: 0 };
  stats?.priorityBreakdown?.forEach((p) => {
    if (p._id in priorityMap) priorityMap[p._id] = p.count;
  });

  const barData = {
    labels: Object.keys(priorityMap),
    datasets: [
      {
        label: 'Tasks',
        data: Object.values(priorityMap),
        backgroundColor: ['#94a3b8', '#38bdf8', '#fb923c', '#ef4444'],
        borderRadius: 8,
      },
    ],
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Here's what's happening with your tasks today.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {loading || !stats ? (
          Array.from({ length: 5 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard label="Total Tasks" value={stats.total} icon={FiCheckSquare} gradient delay={0} />
            <StatCard label="Completed" value={stats.completed} icon={FiCheckSquare} delay={0.05} />
            <StatCard label="Pending" value={stats.pending} icon={FiClock} delay={0.1} />
            <StatCard label="In Progress" value={stats.inProgress} icon={FiLoader} delay={0.15} />
            <StatCard label="Due Today" value={stats.dueToday} icon={FiCalendar} delay={0.2} />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-5 lg:col-span-1">
          <h3 className="font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
            <FiTrendingUp className="text-primary-500" /> Status Breakdown
          </h3>
          {loading || !stats ? (
            <div className="skeleton h-56 w-full" />
          ) : stats.total === 0 ? (
            <EmptyState title="No tasks yet" description="Create a task to see your progress here." />
          ) : (
            <Doughnut data={doughnutData} options={{ plugins: { legend: { position: 'bottom' } } }} />
          )}
        </div>

        <div className="card p-5 lg:col-span-1">
          <h3 className="font-semibold text-slate-800 dark:text-white mb-4">Tasks by Priority</h3>
          {loading || !stats ? (
            <div className="skeleton h-56 w-full" />
          ) : (
            <Bar
              data={barData}
              options={{
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
              }}
            />
          )}
        </div>

        <div className="card p-5 lg:col-span-1">
          <h3 className="font-semibold text-slate-800 dark:text-white mb-4">Recent Activity</h3>
          {loading || !stats ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="skeleton h-10 w-full" />
              ))}
            </div>
          ) : stats.recentActivities?.length === 0 ? (
            <EmptyState title="No activity yet" />
          ) : (
            <ul className="space-y-3">
              {stats.recentActivities.map((activity) => (
                <li key={activity._id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate text-slate-700 dark:text-slate-200">{activity.title}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`badge ${STATUS_STYLES[activity.status]}`}>{activity.status}</span>
                    <span className="text-xs text-slate-400">{timeAgo(activity.updatedAt)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
