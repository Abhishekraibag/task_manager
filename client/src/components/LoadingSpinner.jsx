const LoadingSpinner = ({ size = 'md', full = false }) => {
  const sizes = { sm: 'h-4 w-4', md: 'h-8 w-8', lg: 'h-12 w-12' };
  const spinner = (
    <div
      className={`${sizes[size]} animate-spin rounded-full border-2 border-primary-200 border-t-primary-600`}
    />
  );

  if (full) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-white dark:bg-slate-900">
        {spinner}
      </div>
    );
  }
  return <div className="flex items-center justify-center p-4">{spinner}</div>;
};

export default LoadingSpinner;
