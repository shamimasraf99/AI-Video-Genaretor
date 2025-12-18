import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
}

const Button: React.FC<ButtonProps> = ({
  children,
  loading = false,
  variant = 'primary',
  className = '',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition ease-in-out duration-150';
  
  const primaryStyles = 'text-white bg-blue-600 hover:bg-blue-700 focus:ring-blue-500';
  const secondaryStyles = 'text-blue-700 bg-blue-100 hover:bg-blue-200 focus:ring-blue-500';
  const dangerStyles = 'text-white bg-red-600 hover:bg-red-700 focus:ring-red-500';

  let variantStyles;
  switch (variant) {
    case 'secondary':
      variantStyles = secondaryStyles;
      break;
    case 'danger':
      variantStyles = dangerStyles;
      break;
    case 'primary':
    default:
      variantStyles = primaryStyles;
      break;
  }

  return (
    <button
      className={`${baseStyles} ${variantStyles} ${loading ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <svg
          className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
      ) : null}
      {children}
    </button>
  );
};

export default Button;