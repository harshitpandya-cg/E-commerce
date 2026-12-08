export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-4">
      <h1 className="text-3xl font-bold text-gray-900">About Us</h1>
      <p className="text-gray-600 leading-relaxed">
        Welcome to {process.env.NEXT_PUBLIC_STORE_NAME || "My Ecommerce Store"}. We offer curated
        electronics, fashion, home essentials, and more with reliable Cash on Delivery.
      </p>
    </div>
  );
}
