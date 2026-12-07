import ProductSidebar from "@/components/ProductSidebar";

export default function ProductsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div>
      <h1>Products Section</h1>

      <div
        style={{
          display: "flex",
          gap: "30px",
          alignItems: "flex-start",
        }}
      >
        <ProductSidebar />

        <section
          style={{
            flex: 1,
          }}
        >
          {children}
        </section>
      </div>
    </div>
  );
}