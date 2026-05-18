"use client";

import { useEffect, useRef } from "react";
import { useQuery } from "convex/react";
import { useConvexAuth } from "@convex-dev/auth/react";
import { api } from "@/convex/_generated/api";

export default function GlobalSound() {
  const { isAuthenticated: isSignedIn } = useConvexAuth();
  const me = useQuery(api.adminStatus.getMyAdminStatus);
  const isAdmin = me?.isAdmin ?? false;
  const userEmail = me?.email ?? undefined;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const adminUnreadInit = useRef(false);
  const lastUnreadRef = useRef(0);
  const customerInit = useRef(false);
  const lastCustomerLen = useRef(0);
  const playedAdminMsgIds = useRef<Set<string>>(new Set());

  const activeConversations = useQuery(api.admin.getActiveConversations) || [];
  const totalUnread = activeConversations.reduce(
    (sum, c) => sum + (c.unreadCount || 0),
    0,
  );

  const customerMessages = useQuery(
    api.chat.getMessagesByEmail,
    !isAdmin && userEmail ? { email: userEmail } : "skip",
  );

  useEffect(() => {
    audioRef.current = new Audio("/sound2.mp3");
    audioRef.current.volume = 0.4;
  }, []);

  useEffect(() => {
    if (!isSignedIn || !isAdmin) {
      adminUnreadInit.current = false;
      return;
    }
    if (!adminUnreadInit.current) {
      adminUnreadInit.current = true;
      lastUnreadRef.current = totalUnread;
      return;
    }
    if (totalUnread > lastUnreadRef.current) {
      void audioRef.current?.play().catch(() => {});
    }
    lastUnreadRef.current = totalUnread;
  }, [isSignedIn, isAdmin, totalUnread]);

  useEffect(() => {
    if (isAdmin || !isSignedIn || !customerMessages) {
      customerInit.current = false;
      return;
    }
    if (!customerInit.current) {
      customerInit.current = true;
      for (const msg of customerMessages) {
        if (msg.isFromAdmin) playedAdminMsgIds.current.add(msg._id);
      }
      lastCustomerLen.current = customerMessages.length;
      return;
    }
    if (customerMessages.length > lastCustomerLen.current) {
      for (const msg of customerMessages) {
        if (
          msg.isFromAdmin &&
          !playedAdminMsgIds.current.has(msg._id)
        ) {
          playedAdminMsgIds.current.add(msg._id);
          void audioRef.current?.play().catch(() => {});
          break;
        }
      }
    }
    lastCustomerLen.current = customerMessages.length;
  }, [isAdmin, isSignedIn, customerMessages]);

  return null;
}
