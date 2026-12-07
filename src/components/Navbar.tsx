import Link from "next/link";

export default function Navbar() {
  return (
    <nav
      style={{
        padding: "20px",
        borderBottom: "1px solid #ddd",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <Link
        href="/"
        style={{
          fontSize: "24px",
          fontWeight: "bold",
        }}
      >
        My Ecommerce Store
      </Link>

      <div
        style={{
          display: "flex",
          gap: "20px",
        }}
      >
        <Link href="/">Home</Link>

        <Link href="/products">Products</Link>

        <Link href="/categories">Categories</Link>

        <Link href="/contact">Contact</Link>
      </div>
    </nav>
  );
}