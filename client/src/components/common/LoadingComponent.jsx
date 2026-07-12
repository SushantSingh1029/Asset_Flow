import { Loader2 } from 'lucide-react';

const LoadingComponent = ({ fullScreen = false }) => {
  const containerClass = fullScreen 
    ? "flex items-center justify-center min-h-screen bg-[var(--color-background-dark)]"
    : "flex items-center justify-center w-full h-full min-h-[200px]";

  return (
    <div className={containerClass}>
      <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
    </div>
  );
};

export default LoadingComponent;
