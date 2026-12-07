import { products } from "@/data/products";
import Link from "next/link";

export default function ProductsPage() {
  return (
    <div>
      <h2>All Products</h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "20px",
        }}
      >
        {products.map((product) => (
          <div
            key={product.id}
            style={{
              border: "1px solid #ddd",
              borderRadius: "10px",
              padding: "20px",
            }}
          >
            <h3>{product.title}</h3>

            <p>
              <strong>Price:</strong> ₹{product.price}
            </p>

            <p>{product.description}</p>

            <p>
              <strong>Category:</strong> {product.category}
            </p>

            <p>
              <strong>Brand:</strong> {product.brand}
            </p>

            <Link href={`/products/${product.id}`}>
              View Product
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}