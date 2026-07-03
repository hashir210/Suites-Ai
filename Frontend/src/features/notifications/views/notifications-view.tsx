"use client";

import React, { useState } from "react";
import {
  CheckCheck,
  Trash2,
  Calendar,
  Zap,
  FolderOpen,
  Mail,
  SlidersHorizontal,
  Inbox
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

// Initial Mock Notifications
const initialNotifications = [
  {
    id: 1,
    title: "Hearing Trial Scheduled",
    desc: "Hon. Judge Carter scheduled Motions Hearing for Acme Corp vs. Wiley on June 15 at 09:30 AM in Courtroom 10C.",
    time: "10 minutes ago",
    category: "hearing",
    read: false,
    icon: Calendar,
    color: "text-amber-600 bg-amber-50 border-amber-100 dark:text-amber-500 dark:bg-amber-950/30 dark:border-amber-900/40",
  },
  {
    id: 2,
    title: "AI Analysis Complete",
    desc: "Contract review finished for 'LeaseAgreement_Draft.pdf'. Mismatched liability caps detected ($2M limit contradicts $1M clause).",
    time: "1 hour ago",
    category: "ai",
    read: false,
    icon: Zap,
    color: "text-teal-600 bg-teal-50 border-teal-100 dark:text-teal-500 dark:bg-teal-950/30 dark:border-teal-900/40",
  },
  {
    id: 3,
    title: "Case Counsel Assigned",
    desc: "Jane Doe, Esq. has been assigned as Lead Attorney on CASE-104: Discrimination Claim.",
    time: "4 hours ago",
    category: "case",
    read: true,
    icon: FolderOpen,
    color: "text-cyan-600 bg-cyan-50 border-cyan-100 dark:text-teal-500 dark:bg-teal-950/10 dark:border-teal-900/20",
  },
  {
    id: 4,
    title: "Document Upload Confirmation",
    desc: "Elizabeth Pendelton successfully uploaded TaxDeed_Property_Probate.pdf under Case #101.",
    time: "1 day ago",
    category: "case",
    read: true,
    icon: Mail,
    color: "text-indigo-600 bg-indigo-50 border-indigo-100 dark:text-indigo-500 dark:bg-indigo-950/30 dark:border-indigo-900/40",
  },
];

export default function NotificationsView() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [filter, setFilter] = useState("all"); // 'all' | 'unread' | 'hearing' | 'ai' | 'case'

  const handleMarkAllRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
    toast.success("All notifications marked as read.");
  };

  const handleToggleRead = (id: number) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
    );
  };

  const handleDelete = (id: number) => {
    setNotifications(notifications.filter((n) => n.id !== id));
    toast.info("Notification removed.");
  };

  const filteredNotifs = notifications.filter((n) => {
    if (filter === "all") return true;
    if (filter === "unread") return !n.read;
    return n.category === filter;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Notifications Center
          </h1>
          <p className="text-sm text-slate-550 dark:text-slate-400 mt-1">
            Stay updated with alerts regarding cases, hearings, and AI analysis.
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            onClick={handleMarkAllRead}
            className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 dark:bg-zinc-950 dark:border-zinc-900 dark:text-slate-200 dark:hover:bg-zinc-900 rounded-xl gap-2 text-xs font-semibold px-4 py-2.5 h-auto flex items-center shadow-sm active:scale-[0.98] transition-colors"
          >
            <CheckCheck className="w-4 h-4 text-teal-655 dark:text-teal-500" />
            Mark all read
          </Button>
        )}
      </div>

      {/* Main Container */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Filters Panel (Left column) */}
        <Card className="bg-white dark:bg-zinc-950 border border-slate-205 dark:border-zinc-900 rounded-2xl p-5 lg:col-span-1 h-fit shadow-sm">
          <CardHeader className="p-0 pb-4 flex flex-row items-center gap-2">
            <SlidersHorizontal className="w-4.5 h-4.5 text-teal-655 dark:text-teal-500" />
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Alert Filters</CardTitle>
          </CardHeader>
          <CardContent className="p-0 flex flex-col gap-1.5">
            {[
              { id: "all", label: "All Alerts", count: notifications.length },
              { id: "unread", label: "Unread", count: unreadCount, highlight: true },
              { id: "hearing", label: "Hearings", count: notifications.filter((n) => n.category === "hearing").length },
              { id: "ai", label: "AI Insights", count: notifications.filter((n) => n.category === "ai").length },
              { id: "case", label: "Case Updates", count: notifications.filter((n) => n.category === "case").length },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setFilter(cat.id)}
                className={`w-full py-2 px-3 text-xs font-medium rounded-xl text-left transition-all flex items-center justify-between cursor-pointer ${
                  filter === cat.id
                    ? "bg-teal-50 text-teal-700 border border-teal-100 dark:bg-teal-905/30 dark:text-teal-500 dark:border-teal-900/50"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-zinc-900/40 dark:hover:text-slate-200"
                }`}
              >
                <span>{cat.label}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                  cat.highlight && cat.count > 0 
                    ? "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-500" 
                    : "bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-550"
                }`}>
                  {cat.count}
                </span>
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Alerts List Pane (Right 3 columns) */}
        <Card className="bg-white dark:bg-zinc-950 border border-slate-205 dark:border-zinc-900 rounded-2xl p-5 lg:col-span-3 min-h-[350px] flex flex-col shadow-sm">
          <CardHeader className="p-0 pb-4 border-b border-slate-100 dark:border-zinc-900 shrink-0">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Notifications Log</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Showing {filteredNotifs.length} filtered updates</p>
          </CardHeader>
          <div className="flex-1 overflow-y-auto space-y-3 mt-4 pr-1">
            {filteredNotifs.length > 0 ? (
              filteredNotifs.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-4 border rounded-xl flex items-start gap-4 transition-all ${
                    notif.read 
                      ? "bg-slate-50/50 border-slate-100 dark:bg-black/40 dark:border-zinc-900" 
                      : "bg-teal-50/30 border-teal-100 shadow-sm dark:bg-teal-950/10 dark:border-teal-900/40"
                  }`}
                >
                  <div className={`p-2.5 rounded-lg shrink-0 border ${notif.color}`}>
                    <notif.icon className="w-5 h-5 shrink-0" />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-850 dark:text-slate-200">{notif.title}</span>
                        {!notif.read && (
                          <span className="w-2 h-2 rounded-full bg-teal-550 dark:bg-teal-500 shrink-0" title="Unread" />
                        )}
                      </div>
                      <span className="text-[10px] text-slate-450 dark:text-slate-505">{notif.time}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pr-6">{notif.desc}</p>
                  </div>

                  <div className="flex items-center gap-1.5 self-center shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleToggleRead(notif.id)}
                      className={`h-8 w-8 rounded-lg ${notif.read ? "text-slate-400 hover:text-slate-700" : "text-teal-600 hover:text-teal-800 dark:text-teal-500 dark:hover:text-teal-400"}`}
                      title={notif.read ? "Mark as Unread" : "Mark as Read"}
                    >
                      <CheckCheck className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(notif.id)}
                      className="h-8 w-8 text-slate-400 hover:text-red-650 dark:text-slate-500 dark:hover:text-red-400 rounded-lg"
                      title="Delete notification"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center gap-2.5 text-center py-12 text-slate-500">
                <Inbox className="w-10 h-10 text-slate-400 dark:text-zinc-700" />
                <div>
                  <p className="font-bold text-slate-500 dark:text-slate-400 text-sm">Inbox clean</p>
                  <p className="text-xs text-slate-455 dark:text-slate-500 mt-0.5">No notifications fit this category filter.</p>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
