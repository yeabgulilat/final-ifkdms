import { Component } from 'react';
import { AlertCircle } from 'lucide-react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error,
      errorInfo,
    });
    console.error('Error caught by boundary:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    const { hasError, error } = this.state;
    const { children, fallback } = this.props;

    if (hasError) {
      return (
        fallback || (
          <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <AlertCircle className="w-6 h-6 text-red-600" />
                <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Something went wrong
                </h1>
              </div>
              
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                We encountered an unexpected error. Please try again.
              </p>

              {process.env.NODE_ENV === 'development' && error && (
                <details className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 rounded text-sm">
                  <summary className="cursor-pointer font-mono text-red-600 dark:text-red-400">
                    Error details
                  </summary>
                  <pre className="mt-2 text-xs overflow-auto max-h-40 whitespace-pre-wrap break-words">
                    {error.toString()}
                  </pre>
                </details>
              )}

              <div className="flex gap-3">
                <button
                  onClick={this.handleReset}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                >
                  Try again
                </button>
                <button
                  onClick={() => window.location.href = '/'}
                  className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                >
                  Home
                </button>
              </div>
            </div>
          </div>
        )
      );
    }

    return children;
  }
}

export default ErrorBoundary;
