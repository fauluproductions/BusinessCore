import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#F4F6F8] px-6 text-center">
          <div className="max-w-md border border-slate-200 bg-white p-8">
            <h1 className="text-xl font-bold text-[#102A43]">Unable to display this page</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Something went wrong while loading this view. Please refresh the page or return to the homepage.
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.assign('/');
              }}
              className="mt-6 bg-[#102A43] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1B3A5C]"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
