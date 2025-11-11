import React from 'react';
import './LoadingSpinner.css';

const LoadingSpinner = ({ 
  size = 'medium', 
  color = 'primary', 
  text = '', 
  overlay = false,
  fullscreen = false,
  type = 'spinner'
}) => {
  const sizeClasses = {
    small: 'loading-small',
    medium: 'loading-medium',
    large: 'loading-large'
  };

  const colorClasses = {
    primary: 'loading-primary',
    secondary: 'loading-secondary',
    success: 'loading-success',
    warning: 'loading-warning',
    error: 'loading-error'
  };

  const typeClasses = {
    spinner: 'loading-spinner',
    dots: 'loading-dots',
    pulse: 'loading-pulse',
    bars: 'loading-bars',
    orbit: 'loading-orbit'
  };

  const containerClass = `
    loading-container
    ${overlay ? 'loading-overlay' : ''}
    ${fullscreen ? 'loading-fullscreen' : ''}
  `.trim();

  const spinnerClass = `
    loading-element
    ${sizeClasses[size]}
    ${colorClasses[color]}
    ${typeClasses[type]}
  `.trim();

  const renderSpinner = () => {
    switch (type) {
      case 'dots':
        return (
          <div className={spinnerClass}>
            <div className="dot"></div>
            <div className="dot"></div>
            <div className="dot"></div>
          </div>
        );
      
      case 'pulse':
        return (
          <div className={spinnerClass}>
            <div className="pulse-ring"></div>
            <div className="pulse-ring"></div>
            <div className="pulse-ring"></div>
          </div>
        );
      
      case 'bars':
        return (
          <div className={spinnerClass}>
            <div className="bar"></div>
            <div className="bar"></div>
            <div className="bar"></div>
            <div className="bar"></div>
            <div className="bar"></div>
          </div>
        );
      
      case 'orbit':
        return (
          <div className={spinnerClass}>
            <div className="orbit-center"></div>
            <div className="orbit-ring">
              <div className="orbit-dot"></div>
            </div>
          </div>
        );
      
      default: // spinner
        return (
          <div className={spinnerClass}>
            <div className="spinner-ring"></div>
          </div>
        );
    }
  };

  return (
    <div className={containerClass}>
      <div className="loading-content">
        {renderSpinner()}
        {text && (
          <div className="loading-text">
            {text}
          </div>
        )}
      </div>
    </div>
  );
};

// Componente per loading inline
export const InlineLoader = ({ size = 'small', color = 'primary' }) => (
  <LoadingSpinner size={size} color={color} />
);

// Componente per loading con overlay
export const OverlayLoader = ({ text = 'Caricamento...', type = 'spinner' }) => (
  <LoadingSpinner overlay={true} text={text} type={type} />
);

// Componente per loading fullscreen
export const FullscreenLoader = ({ text = 'Caricamento...', type = 'orbit' }) => (
  <LoadingSpinner fullscreen={true} text={text} type={type} size="large" />
);

// Hook personalizzato per gestire stati di loading
export const useLoading = (initialState = false) => {
  const [isLoading, setIsLoading] = React.useState(initialState);
  
  const startLoading = React.useCallback(() => setIsLoading(true), []);
  const stopLoading = React.useCallback(() => setIsLoading(false), []);
  const toggleLoading = React.useCallback(() => setIsLoading(prev => !prev), []);
  
  return {
    isLoading,
    startLoading,
    stopLoading,
    toggleLoading,
    setIsLoading
  };
};

export default LoadingSpinner;