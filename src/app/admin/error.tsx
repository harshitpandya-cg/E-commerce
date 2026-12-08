"use client";

export default function AdminError({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center space-y-3">
      <h2 className="text-lg font-semibold text-red-900">Admin Error</h2>
      <p className="text-sm text-red-700">Failed to load admin data.</p>
      <button
        onClick={() => reset()}
        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white"
      >
        Retry
      </button>
    </div>
  );
}
