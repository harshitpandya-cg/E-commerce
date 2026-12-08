import { redirect } from "next/navigation";
import { auth } from "@/auth";
import AccountSidebar from "@/components/AccountSidebar";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/account/orders");
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-10 overflow-x-hidden">
      <div className="flex flex-col md:flex-row gap-6 lg:gap-8 items-start">
        <AccountSidebar />
        <div className="flex-1 min-w-0 w-full">{children}</div>
      </div>
    </div>
  );
}
