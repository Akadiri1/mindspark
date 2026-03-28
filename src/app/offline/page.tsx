import { WifiOff } from "lucide-react";

export default function OfflinePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="text-center max-w-sm">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
          <WifiOff className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-text-primary mb-2">You&apos;re offline</h1>
        <p className="text-sm text-text-muted mb-6">
          MindSpark needs an internet connection to work. Check your connection and try again.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="px-5 py-2.5 bg-text-primary text-background rounded-xl text-sm font-semibold hover:bg-text-secondary transition-colors"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
