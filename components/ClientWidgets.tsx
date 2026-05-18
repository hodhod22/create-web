"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import ChatWidget from "./ChatWidget";
import AdminHeartbeat from "./AdminHeartbeat";

export default function ClientWidgets() {
  const me = useQuery(api.adminStatus.getMyAdminStatus);
  const isAdmin = me?.isAdmin ?? false;

  return (
    <>
      {!isAdmin && <ChatWidget />}
      <AdminHeartbeat />
    </>
  );
}
