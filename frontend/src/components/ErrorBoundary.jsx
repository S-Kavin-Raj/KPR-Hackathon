import React from 'react';
import { Card } from './ui';
import { AlertTriangle, RefreshCcw } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center min-h-[400px] p-4 w-full h-full">
          <Card className="p-8 max-w-lg w-full border-red-900 bg-red-950/20 text-center">
             <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
             <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Component Crashed</h2>
             <p className="text-sm text-red-300 mb-6 font-mono whitespace-pre-wrap text-left bg-black/40 p-3 rounded">
               {this.state.error?.message || "Unknown rendering error."}
             </p>
             <button 
               onClick={() => window.location.reload()}
               className="bg-red-600 hover:bg-red-500 text-gray-900 dark:text-white px-6 py-3 rounded-xl font-bold transition flex items-center justify-center gap-2 mx-auto"
             >
               <RefreshCcw size={16} /> Recover System
             </button>
          </Card>
        </div>
      );
    }
    return this.props.children;
  }
}
