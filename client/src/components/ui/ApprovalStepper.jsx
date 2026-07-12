import { CheckCircle, Circle, ArrowRight } from 'lucide-react';

const ApprovalStepper = ({ currentStatus, type = 'ALLOCATION' }) => {
  let steps = [];

  if (type === 'ALLOCATION') {
    steps = [
      { id: 'REQUESTED', label: 'Requested' },
      { id: 'DEPT_APPROVED', label: 'Dept Approval' },
      { id: 'MANAGER_APPROVED', label: 'Manager Approval' },
      { id: 'ALLOCATED', label: 'Allocated' }
    ];
  } else if (type === 'TRANSFER') {
    steps = [
      { id: 'REQUESTED', label: 'Requested' },
      { id: 'APPROVED', label: 'Approved' },
      { id: 'TRANSFERRED', label: 'Transferred' }
    ];
  }

  const currentIndex = steps.findIndex(s => 
    s.id === currentStatus || 
    (currentStatus === 'RETURN_REQUESTED' && s.id === 'ALLOCATED') ||
    (currentStatus === 'RETURN_INSPECTING' && s.id === 'ALLOCATED') ||
    (currentStatus === 'RETURNED' && s.id === 'ALLOCATED') ||
    (currentStatus === 'CLOSED' && s.id === 'ALLOCATED')
  );

  // If status is rejected/cancelled, we still show the steps but maybe colored red
  const isFailed = ['REJECTED', 'CANCELLED'].includes(currentStatus);

  return (
    <div className="flex items-center w-full">
      {steps.map((step, idx) => {
        const isCompleted = currentIndex >= idx;
        const isLast = idx === steps.length - 1;

        return (
          <div key={step.id} className={`flex items-center ${!isLast ? 'flex-1' : ''}`}>
            <div className="flex flex-col items-center relative group">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 
                ${isFailed && isCompleted ? 'border-red-500 bg-red-500/20 text-red-500' : 
                  isCompleted ? 'border-blue-500 bg-blue-500 text-white' : 
                  'border-slate-700 bg-slate-800 text-slate-500'}`}>
                {isCompleted && !isFailed ? <CheckCircle className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
              </div>
              <span className="absolute top-10 text-xs font-medium text-slate-400 whitespace-nowrap hidden group-hover:block md:block">
                {step.label}
              </span>
            </div>
            {!isLast && (
              <div className={`flex-1 h-1 mx-2 rounded-full ${
                isFailed && isCompleted ? 'bg-red-500/50' :
                currentIndex > idx ? 'bg-blue-500' : 'bg-slate-700'
              }`} />
            )}
          </div>
        );
      })}
    </div>
  );
};

export default ApprovalStepper;
