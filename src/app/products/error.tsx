"use client";

export default function ProductsError({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center space-y-3">
      <h2 className="text-lg font-semibold text-red-900">
        Unable to load products
      </h2>
      <p className="text-sm text-red-700">Something went wrong while fetching products.</p>
      <button
        onClick={() => reset()}
        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
      >
        Try Again
      </button>
    </div>
  );
}
