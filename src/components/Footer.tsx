import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-gray-200 bg-white py-10 text-center">
      <div className="max-w-7xl mx-auto px-4 space-y-4">
        <h3 className="text-lg font-bold text-gray-900">
          {process.env.NEXT_PUBLIC_STORE_NAME || "My Ecommerce Store"}
        </h3>
        <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-600">
          <Link href="/" className="hover:text-black">
            Home
          </Link>
          <Link href="/products" className="hover:text-black">
            Products
          </Link>
          <Link href="/categories" className="hover:text-black">
            Categories
          </Link>
          <Link href="/about" className="hover:text-black">
            About
          </Link>
          <Link href="/contact" className="hover:text-black">
            Contact
          </Link>
          <Link href="/terms" className="hover:text-black">
            Terms
          </Link>
        </div>
        <p className="text-xs text-gray-500">
          © {new Date().getFullYear()} {process.env.NEXT_PUBLIC_STORE_NAME || "My Ecommerce Store"}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
