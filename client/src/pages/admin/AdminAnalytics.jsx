import { useEffect, useState } from 'react';
import { Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import toast from 'react-hot-toast';
import { FiUsers, FiCheckSquare, FiUserX, FiUserCheck } from 'react-icons/fi';
import { userService } from '../../services/userService';
import StatCard from '../../components/StatCard';
import { StatCardSkeleton } from '../../components/Skeletons';

ChartJS.register(ArcElement, Tooltip, Legend);

const AdminAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await userService.getAnalytics();
        setAnalytics(data.analytics);
      } catch (err) {
        toast.error('Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const buildChartData = (agg, palette) => ({
    labels: agg?.map((a) => a._id) || [],
    datasets: [
      {
        data: agg?.map((a) => a.count) || [],
        backgroundColor: palette,
        borderWidth: 0,
      },
    ],
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Platform Analytics</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Overview of platform-wide usage and activity
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading || !analytics ? (
          Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard label="Total Users" value={analytics.totalUsers} icon={FiUsers} gradient />
            <StatCard label="Total Tasks" value={analytics.totalTasks} icon={FiCheckSquare} />
            <StatCard label="Verified Users" value={analytics.verifiedUsers} icon={FiUserCheck} />
            <StatCard label="Blocked Users" value={analytics.blockedUsers} icon={FiUserX} />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 dark:text-white mb-4">Tasks by Status</h3>
          {loading || !analytics ? (
            <div className="skeleton h-56 w-full" />
          ) : (
            <Pie
              data={buildChartData(analytics.tasksByStatus, ['#fbbf24', '#3b82f6', '#10b981', '#94a3b8'])}
              options={{ plugins: { legend: { position: 'bottom' } } }}
            />
          )}
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 dark:text-white mb-4">Tasks by Priority</h3>
          {loading || !analytics ? (
            <div className="skeleton h-56 w-full" />
          ) : (
            <Pie
              data={buildChartData(analytics.tasksByPriority, ['#94a3b8', '#38bdf8', '#fb923c', '#ef4444'])}
              options={{ plugins: { legend: { position: 'bottom' } } }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
