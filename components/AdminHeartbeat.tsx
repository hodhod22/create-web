"use client";

import { useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { useConvexAuth } from "@convex-dev/auth/react";
import { api } from "@/convex/_generated/api";

export default function AdminHeartbeat() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const me = useQuery(api.adminStatus.getMyAdminStatus);
  const isAdmin = me?.isAdmin ?? false;
  const updateAdminStatus = useMutation(api.adminStatus.updateAdminStatus);

  useEffect(() => {
    if (isLoading || !isAuthenticated || !isAdmin) return;

    void updateAdminStatus({ isOnline: true });
    const interval = setInterval(
      () => void updateAdminStatus({ isOnline: true }),
      15000,
    );
    const handleBeforeUnload = () =>
      void updateAdminStatus({ isOnline: false });
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      clearInterval(interval);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      void updateAdminStatus({ isOnline: false });
    };
  }, [isLoading, isAuthenticated, isAdmin, updateAdminStatus]);

  return null;
}
