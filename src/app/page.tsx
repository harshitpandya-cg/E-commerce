"use client";

import Navbar from "@/components/Navbar";

export default function Home() {
  return (
    <div>
      <img src="/images/logo.jpeg" alt="" className="h-15" />

      <h1 className="text-2xl font-bold">
        {process.env.NEXT_PUBLIC_STORE_NAME}
      </h1>

      <Navbar />
    </div>
  );
}