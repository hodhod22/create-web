// app/components/AdminGuard.tsx
"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const me = useQuery(api.adminStatus.getMyAdminStatus);

  if (me === undefined) {
    return <div>Laddar...</div>;
  }

  if (!me.isLoggedIn || !me.isAdmin) {
    return (
      <div className="text-center p-8">
        <h2 className="text-2xl font-bold text-red-600">Åtkomst nekad</h2>
        <p className="mt-2">Du måste vara admin för att se denna sida.</p>
      </div>
    );
  }

  return <>{children}</>;
}
