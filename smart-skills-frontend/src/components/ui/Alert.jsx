import { FiAlertCircle, FiX } from 'react-icons/fi';

const Alert = ({ type = 'info', message, onClose }) => {
  const types = {
    info: 'bg-blue-50 text-blue-800 border-blue-200',
    success: 'bg-green-50 text-green-800 border-green-200',
    warning: 'bg-yellow-50 text-yellow-800 border-yellow-200',
    error: 'bg-red-50 text-red-800 border-red-200'
  };

  const icons = {
    info: 'text-blue-500',
    success: 'text-green-500',
    warning: 'text-yellow-500',
    error: 'text-red-500'
  };

  return (
    <div className={`flex items-center gap-3 p-4 rounded-lg border ${types[type]}`}>
      <FiAlertCircle className={icons[type]} size={20} />
      <span className="flex-1">{message}</span>
      {onClose && (
        <button onClick={onClose} className="opacity-50 hover:opacity-100">
          <FiX size={18} />
        </button>
      )}
    </div>
  );
};

export default Alert;
