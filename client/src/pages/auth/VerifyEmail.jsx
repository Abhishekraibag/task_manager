import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiCheckCircle, FiXCircle, FiLoader } from 'react-icons/fi';
import { authService } from '../../services/authService';

const VerifyEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('loading'); // loading | success | error

  useEffect(() => {
    const verify = async () => {
      try {
        await authService.verifyEmail(token);
        setStatus('success');
      } catch (err) {
        setStatus('error');
      }
    };
    verify();
  }, [token]);

  return (
    <div className="text-center py-4">
      {status === 'loading' && (
        <>
          <FiLoader className="mx-auto h-12 w-12 text-primary-500 animate-spin" />
          <h2 className="mt-4 text-lg font-bold text-slate-800 dark:text-white">
            Verifying your email...
          </h2>
        </>
      )}
      {status === 'success' && (
        <>
          <FiCheckCircle className="mx-auto h-12 w-12 text-emerald-500" />
          <h2 className="mt-4 text-lg font-bold text-slate-800 dark:text-white">Email verified!</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Your email has been verified successfully.
          </p>
        </>
      )}
      {status === 'error' && (
        <>
          <FiXCircle className="mx-auto h-12 w-12 text-red-500" />
          <h2 className="mt-4 text-lg font-bold text-slate-800 dark:text-white">
            Verification failed
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            This link is invalid or has expired.
          </p>
        </>
      )}
      <Link to="/dashboard" className="mt-6 inline-block text-sm font-semibold text-primary-600 hover:underline">
        Go to Dashboard
      </Link>
    </div>
  );
};

export default VerifyEmail;
