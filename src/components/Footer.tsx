import Link from "next/link";

export default function Footer() {
  return (
    <footer
      style={{
        marginTop: "50px",
        padding: "30px",
        borderTop: "1px solid #ddd",
        textAlign: "center",
      }}
    >
      <h3>My Ecommerce Store</h3>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "20px",
          margin: "15px 0",
        }}
      >
        <Link href="/">Home</Link>
        <Link href="/products">Products</Link>
        <Link href="/categories">Categories</Link>
        <Link href="/contact">Contact</Link>
      </div>
      <p>© 2026 My Ecommerce Store. All rights reserved.</p>
    </footer>
  );
}