import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHome } from 'react-icons/fi';

const NotFound = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary-50 via-white to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 px-4 text-center">
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >
      <h1 className="text-8xl font-extrabold bg-gradient-to-br from-primary-500 to-purple-600 bg-clip-text text-transparent">
        404
      </h1>
      <h2 className="mt-4 text-xl font-bold text-slate-800 dark:text-white">Page not found</h2>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-sm">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/dashboard" className="btn-primary mt-6 inline-flex">
        <FiHome /> Back to Dashboard
      </Link>
    </motion.div>
  </div>
);

export default NotFound;
