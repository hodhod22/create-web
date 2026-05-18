"use client";

import { useConvexAuth } from "@convex-dev/auth/react";
import { useIsAdmin } from "@/lib/adminCheck";
import AdminClient from "./AdminClient";

export default function AdminPage() {
  const { isLoading: authLoading, isAuthenticated } = useConvexAuth();
  const isAdmin = useIsAdmin();

  if (authLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center p-8">
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-red-600">Inte inloggad</h2>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center p-8">
          <div className="text-6xl mb-4">⛔</div>
          <h2 className="text-2xl font-bold text-red-600">Åtkomst nekad</h2>
        </div>
      </div>
    );
  }

  return <AdminClient />;
}
