"use client";

import { useConvexAuth } from "@convex-dev/auth/react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useEffect, useRef } from "react";

export function AuthHandler() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const me = useQuery(api.adminStatus.getMyAdminStatus);
  const setupAdmin = useMutation(api.adminSetup.setupAdmin);
  const ranForSession = useRef<string | null>(null);

  useEffect(() => {
    if (isLoading || !isAuthenticated || me === undefined || !me.isLoggedIn) {
      return;
    }
    const email = me.email;
    if (!email) return;
    const key = `${email}:${me.name ?? ""}`;
    if (ranForSession.current === key) return;
    ranForSession.current = key;
    void setupAdmin({
      email,
      name: me.name ?? undefined,
    }).catch((error) => {
      console.error("Fel vid admin-setup:", error);
      ranForSession.current = null;
    });
  }, [isLoading, isAuthenticated, me, setupAdmin]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      ranForSession.current = null;
    }
  }, [isLoading, isAuthenticated]);

  return null;
}
