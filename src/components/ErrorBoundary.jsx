import { Component } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f3f5f4] dark:bg-[#0d1112] text-[#18201e] dark:text-[#edf2f0] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white dark:bg-[#13191b] border border-[#e4e8e6] dark:border-white/10 rounded-3xl p-7 shadow-xl space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-extrabold font-display">
              Something went wrong
            </h1>
            <p className="text-sm text-[#5f6d68] dark:text-[#8fa09a] leading-relaxed">
              The application encountered an unexpected error while rendering:
            </p>
            <pre className="p-3.5 rounded-xl bg-[#f3f5f4] dark:bg-black/30 text-xs text-rose-600 dark:text-rose-300 overflow-x-auto whitespace-pre-wrap break-words">
              {this.state.error?.message || "Unknown runtime error"}
            </pre>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white transition cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
