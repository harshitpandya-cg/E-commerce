import Link from "next/link";

export default function ProductSidebar() {
  return (
    <aside
      style={{
        width: "220px",
        padding: "20px",
        border: "1px solid #ddd",
        borderRadius: "10px",
      }}
    >
      <h3>Product Navigation</h3>

      <h4>Categories</h4>

      <ul>
        <li>
          <Link href="/products?category=electronics">
            Electronics
          </Link>
        </li>

        <li>
          <Link href="/products?category=clothing">
            Clothing
          </Link>
        </li>

        <li>
          <Link href="/products?category=books">
            Books
          </Link>
        </li>
      </ul>

      <h4>Brands</h4>

      <ul>
        <li>Apple</li>
        <li>Samsung</li>
        <li>Sony</li>
        <li>Nike</li>
        <li>Adidas</li>
      </ul>
    </aside>
  );
}