import React from "react";
import { AlertCircle } from "lucide-react";

interface ErrorProps {
  title?: string;
  onRetry?: () => void;
}

const Error: React.FC<ErrorProps> = ({
  title = "Something went wrong on our side",
  onRetry,
}) => (
  <div role="alert" className="max-w-md mx-auto my-8 text-center p-8 bg-red-50 rounded-xl border border-red-100">
    <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" aria-hidden="true" />
    <p className="text-lg font-medium text-gray-900 mb-2">{title}</p>
    <p className="text-gray-600">Please check your connection and try again.</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="mt-6 px-6 py-3 bg-black text-white rounded-xl font-medium hover:bg-gray-900 transition-colors"
      >
        Try again
      </button>
    )}
  </div>
);

export default Error;
