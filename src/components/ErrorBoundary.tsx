import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Ocurrió un error inesperado.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F2F0EC] flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white border border-stone-200 p-6 shadow-xl text-center space-y-3">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-[#F97316]" />
            </div>
            <h1 className="text-lg font-extrabold text-[#1C1917]">
              Algo salió mal en ChefNevera
            </h1>
            <p className="text-xs text-stone-600 leading-relaxed">
              No pudimos completar esta operación. Revisá tu conexión o recargá
              la aplicación.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1C1917] py-3 text-xs font-bold text-white hover:bg-stone-800 transition-colors min-h-[44px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Recargar ChefNevera</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
