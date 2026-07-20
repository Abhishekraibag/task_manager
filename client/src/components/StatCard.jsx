import { motion } from 'framer-motion';

const StatCard = ({ label, value, icon: Icon, gradient = false, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.3 }}
    className={gradient ? 'gradient-card p-5' : 'card p-5'}
  >
    <div className="flex items-center justify-between">
      <div>
        <p className={`text-xs font-medium ${gradient ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'}`}>
          {label}
        </p>
        <p className={`mt-1 text-2xl font-bold ${gradient ? 'text-white' : 'text-slate-800 dark:text-white'}`}>
          {value}
        </p>
      </div>
      {Icon && (
        <div className={`rounded-xl p-2.5 ${gradient ? 'bg-white/20' : 'bg-primary-50 dark:bg-slate-700'}`}>
          <Icon className={`h-5 w-5 ${gradient ? 'text-white' : 'text-primary-600 dark:text-primary-400'}`} />
        </div>
      )}
    </div>
  </motion.div>
);

export default StatCard;
