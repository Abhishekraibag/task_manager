import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';

const AuthLayout = () => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 px-4 py-12">
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-md"
    >
      <div className="mb-8 flex flex-col items-center">
        <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-primary-500/30">
          T
        </div>
        <h1 className="mt-3 text-2xl font-bold text-slate-800 dark:text-white">Task Manager</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Organize. Prioritize. Achieve.</p>
      </div>
      <div className="card p-6 sm:p-8">
        <Outlet />
      </div>
    </motion.div>
  </div>
);

export default AuthLayout;
