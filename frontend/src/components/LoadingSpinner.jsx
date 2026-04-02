function LoadingSpinner() {
  return (
    <div className="flex min-h-[220px] items-center justify-center">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-brand-300/20 border-t-brand-400" />
    </div>
  );
}

export default LoadingSpinner;
