"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Scale, LayoutDashboard, Calendar, FolderOpen, FileText, MessageSquare, BarChart3, Settings, ShieldCheck } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { useAuth } from "@/features/auth/auth-context";

interface SidebarProps {
  isOpen: boolean;
}

export default function Sidebar({ isOpen }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const role = user?.role?.toUpperCase() || "CLIENT";

  // Dynamic role-based navigation links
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

  const displayName = user?.full_name || "Guest User";
  const displayEmail = user?.email || "guest@suiteslegal.com";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();
  
  const profileImg = user?.profile_picture_url
    ? `http://localhost:8000${user.profile_picture_url}`
    : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop";

  return (
    <aside
      className={`hidden md:flex flex-col border-r border-slate-200 bg-white/95 dark:border-zinc-900 dark:bg-zinc-950/80 backdrop-blur-xl transition-all duration-300 ${
        isOpen ? "w-64" : "w-20"
      }`}
    >
      {/* Logo Area */}
      <div className="h-16 flex items-center px-6 border-b border-slate-100 dark:border-zinc-900 justify-between">
        <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-teal-600 text-white shrink-0 shadow-sm">
            <Scale className="w-4 h-4 stroke-[2.5]" />
          </div>
          {isOpen && (
            <span className="font-bold tracking-tight text-slate-900 dark:text-white truncate">
              Suites
            </span>
          )}
        </Link>
      </div>

      {/* User Profile Block at the Top */}
      <div 
        className="relative group p-4 border-b border-slate-100 dark:border-zinc-900 bg-slate-50/40 dark:bg-black/20"
      >
        <div className="flex items-center gap-3 overflow-hidden">
          <Avatar className="w-9 h-9 border border-slate-200 dark:border-zinc-900">
            <AvatarImage src={profileImg} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          {isOpen && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                {displayName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-500 truncate">
                {displayEmail}
              </p>
            </div>
          )}
        </div>
        {!isOpen && (
          <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-2 bg-slate-900 text-white dark:bg-zinc-900 text-xs font-semibold rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap shadow-md z-50">
            <p className="font-semibold text-slate-100">{displayName}</p>
            <p className="text-[10px] text-slate-400 font-normal">{displayEmail}</p>
          </div>
        )}
      </div>

      {/* Navigation Links */}
      <div className="flex-1 py-6 overflow-y-auto px-4 space-y-7">
        {/* Menu Section */}
        <div className="space-y-2">
          {isOpen && (
            <p className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase px-2">
              Menu
            </p>
          )}
          <nav className="space-y-1">
            {navigation.menu.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`relative group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    active
                      ? "bg-teal-50 text-teal-700 border border-teal-100 dark:bg-teal-500/10 dark:text-teal-500 dark:border-teal-500/10"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-zinc-900/40"
                  }`}
                >
                  <item.icon className="w-5 h-5 shrink-0" />
                  {isOpen ? (
                    <span>{item.name}</span>
                  ) : (
                    <div className="absolute left-full ml-3 px-3 py-1.5 bg-slate-900 text-white dark:bg-zinc-900 text-xs font-semibold rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap shadow-md z-50">
                      {item.name}
                    </div>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Modules Section */}
        <div className="space-y-2">
          {isOpen && (
            <p className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase px-2">
              Modules
            </p>
          )}
          <nav className="space-y-1">
            {navigation.modules.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`relative group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    active
                      ? "bg-teal-50 text-teal-700 border border-teal-100 dark:bg-teal-500/10 dark:text-teal-500 dark:border-teal-500/10"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-zinc-900/40"
                  }`}
                >
                  <item.icon className="w-5 h-5 shrink-0" />
                  {isOpen ? (
                    <span>{item.name}</span>
                  ) : (
                    <div className="absolute left-full ml-3 px-3 py-1.5 bg-slate-900 text-white dark:bg-zinc-900 text-xs font-semibold rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap shadow-md z-50">
                      {item.name}
                    </div>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Other Section */}
        <div className="space-y-2">
          {isOpen && (
            <p className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase px-2">
              Other
            </p>
          )}
          <nav className="space-y-1">
            {navigation.other.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`relative group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    active
                      ? "bg-teal-50 text-teal-700 border border-teal-100 dark:bg-teal-500/10 dark:text-teal-500 dark:border-teal-500/10"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-zinc-900/40"
                  }`}
                >
                  <item.icon className="w-5 h-5 shrink-0" />
                  {isOpen ? (
                    <span>{item.name}</span>
                  ) : (
                    <div className="absolute left-full ml-3 px-3 py-1.5 bg-slate-900 text-white dark:bg-zinc-900 text-xs font-semibold rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap shadow-md z-50">
                      {item.name}
                    </div>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </aside>
  );
}
