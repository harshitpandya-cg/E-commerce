import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
      <h1 className="text-4xl font-bold text-gray-900">404</h1>
      <p className="text-gray-600">The page you are looking for does not exist.</p>
      <Link
        href="/"
        className="inline-block rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
      >
        Go Home
      </Link>
    </div>
  );
}
