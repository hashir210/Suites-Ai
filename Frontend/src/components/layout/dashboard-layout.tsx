"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Scale,
  X,
  Menu,
  LayoutDashboard,
  Calendar,
  FolderOpen,
  FileText,
  MessageSquare,
  BarChart3,
  Settings,
  ShieldCheck
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import Sidebar from "./sidebar";
import Topbar from "./topbar";

import { useAuth } from "@/features/auth/auth-context";
import { toast } from "sonner";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const role = user?.role?.toUpperCase() || "CLIENT";
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  const navigation = {
    menu: [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { name: "Calendar (Hearings)", href: "/hearings", icon: Calendar },
    ],
    modules: [
      { name: "Cases", href: "/cases", icon: FolderOpen },
      { name: "Documents", href: "/documents", icon: FileText },
      { name: "AI Assistant", href: "/ai-assistant", icon: MessageSquare },
      ...(role === "ADMIN" ? [{ name: "Analytics", href: "/analytics", icon: BarChart3 }] : []),
    ],
    other: [
      { name: "Settings", href: "/settings", icon: Settings },
      ...(role === "ADMIN" ? [{ name: "Admin Panel", href: "/admin", icon: ShieldCheck }] : []),
    ],
  };

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }
    return pathname.startsWith(href);
  };

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  useEffect(() => {
    // Default to stored theme or dark mode on initial load
    const storedTheme = localStorage.getItem("theme") as "dark" | "light" | null;
    if (storedTheme === "light") {
      setTheme("light");
      document.documentElement.classList.remove("dark");
    } else {
      setTheme("dark");
      document.documentElement.classList.add("dark");
    }
  }, []);

  // WebSocket notifications connection
  useEffect(() => {
    if (!user?.id) return;
    
    const wsProto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsHost = process.env.NEXT_PUBLIC_API_URL 
      ? process.env.NEXT_PUBLIC_API_URL.replace("http://", "").replace("https://", "").replace("/api/v1", "")
      : "localhost:8000";
      
    const wsUrl = `${wsProto}//${wsHost}/ws/notifications/${user.id}`;
    let socket: WebSocket | null = null;
    let reconnectTimeout: any = null;

    const connectWebSocket = () => {
      console.log(`Connecting to WebSocket notifications: ${wsUrl}`);
      socket = new WebSocket(wsUrl);

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          toast.info(data.title || "Case Update Alert", {
            description: data.content || "",
            duration: 6000,
          });
        } catch (err) {
          console.error("Failed to parse WebSocket message:", err);
        }
      };

      socket.onerror = (error) => {
        console.error("WebSocket error:", error);
      };

      socket.onclose = (event) => {
        console.log("WebSocket connection closed. Reconnecting in 5s...", event.reason);
        reconnectTimeout = setTimeout(() => {
          connectWebSocket();
        }, 5000);
      };
    };

    connectWebSocket();

    return () => {
      if (socket) {
        socket.onclose = null;
        socket.close();
      }
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
      }
    };
  }, [user?.id]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black text-slate-800 dark:text-slate-100 font-sans antialiased transition-colors duration-300">
      {/* BACKGROUND EFFECTS */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-100 via-slate-50 to-white dark:from-zinc-950/20 dark:via-black dark:to-black pointer-events-none" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-teal-500/2 dark:hidden rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 flex min-h-screen overflow-hidden">
        {/* DESKTOP SIDEBAR */}
        <Sidebar isOpen={sidebarOpen} />

        {/* MOBILE DRAWER SIDEBAR */}
        <AnimatePresence>
          {mobileSidebarOpen && (
            <>
              {/* Overlay */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileSidebarOpen(false)}
                className="fixed inset-0 z-40 bg-black md:hidden"
              />

              {/* Sidebar content */}
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="fixed inset-y-0 left-0 z-50 w-72 bg-white dark:bg-zinc-950 border-r border-slate-200 dark:border-zinc-900 p-6 flex flex-col md:hidden"
              >
                <div className="flex items-center justify-between mb-8">
                  <Link href="/" className="flex items-center gap-2.5">
                    <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-teal-600 text-white shrink-0 shadow-sm">
                      <Scale className="w-4 h-4 stroke-[2.5]" />
                    </div>
                    <span className="font-bold text-lg text-slate-900 dark:text-white">
                      Suites
                    </span>
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setMobileSidebarOpen(false)}
                    className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </Button>
                </div>

                {/* Mobile Nav Links */}
                <div className="flex-1 space-y-6 overflow-y-auto">
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase px-2">
                      Menu
                    </p>
                    <nav className="space-y-1">
                      {navigation.menu.map((item) => {
                        const active = isActive(item.href);
                        return (
                          <Link
                            key={item.name}
                            href={item.href}
                            onClick={() => setMobileSidebarOpen(false)}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                              active
                                ? "bg-teal-50 text-teal-700 border border-teal-100 dark:bg-teal-500/10 dark:text-teal-500 dark:border-teal-500/10"
                                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-zinc-900/40"
                            }`}
                          >
                            <item.icon className="w-5 h-5 shrink-0" />
                            <span>{item.name}</span>
                          </Link>
                        );
                      })}
                    </nav>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase px-2">
                      Modules
                    </p>
                    <nav className="space-y-1">
                      {navigation.modules.map((item) => {
                        const active = isActive(item.href);
                        return (
                          <Link
                            key={item.name}
                            href={item.href}
                            onClick={() => setMobileSidebarOpen(false)}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                              active
                                ? "bg-teal-50 text-teal-700 border border-teal-100 dark:bg-teal-500/10 dark:text-teal-500 dark:border-teal-500/10"
                                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-zinc-900/40"
                            }`}
                          >
                            <item.icon className="w-5 h-5 shrink-0" />
                            <span>{item.name}</span>
                          </Link>
                        );
                      })}
                    </nav>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase px-2">
                      Other
                    </p>
                    <nav className="space-y-1">
                      {navigation.other.map((item) => {
                        const active = isActive(item.href);
                        return (
                          <Link
                            key={item.name}
                            href={item.href}
                            onClick={() => setMobileSidebarOpen(false)}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                              active
                                ? "bg-teal-50 text-teal-700 border border-teal-100 dark:bg-teal-500/10 dark:text-teal-500 dark:border-teal-500/10"
                                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-zinc-900/40"
                            }`}
                          >
                            <item.icon className="w-5 h-5 shrink-0" />
                            <span>{item.name}</span>
                          </Link>
                        );
                      })}
                    </nav>
                  </div>
                </div>

                {/* Mobile Profile Block */}
                <div className="pt-6 border-t border-slate-150 dark:border-zinc-900 mt-auto">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-9 h-9 border border-slate-200 dark:border-zinc-900">
                      <AvatarImage src={user?.profile_picture_url ? `http://localhost:8000${user.profile_picture_url}` : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop"} />
                      <AvatarFallback>
                        {user?.full_name ? user.full_name.split(" ").map(n => n[0]).join("").substring(0,2).toUpperCase() : "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {user?.full_name || "Guest User"}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-500 truncate">
                        {user?.email || "guest@suiteslegal.com"}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* MAIN PANEL */}
        <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
          {/* TOP BAR */}
          <Topbar
            onMenuClick={() => {
              if (window.innerWidth >= 768) {
                setSidebarOpen(!sidebarOpen);
              } else {
                setMobileSidebarOpen(true);
              }
            }}
            theme={theme}
            onThemeToggle={toggleTheme}
          />

          {/* PAGE INNER CONTENT WRAPPER */}
          <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-white/40 dark:bg-transparent border-l border-slate-200/50 dark:border-l-0">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
