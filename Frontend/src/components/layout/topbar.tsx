"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/features/auth/auth-context";
import { usePathname } from "next/navigation";
import {
  Search,
  Plus,
  Sun,
  Moon,
  Bell,
  User,
  Settings,
  LogOut,
  FolderOpen,
  FileText,
  Calendar,
  Zap,
  Menu
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";

interface TopbarProps {
  onMenuClick: () => void;
  theme: "dark" | "light";
  onThemeToggle: () => void;
}

export default function Topbar({ onMenuClick, theme, onThemeToggle }: TopbarProps) {
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState("");
  const { user, logout } = useAuth();
  const role = user?.role?.toUpperCase() || "CLIENT";

  return (
    <header className="h-16 border-b border-slate-200 dark:border-zinc-900 bg-white/80 dark:bg-black/40 backdrop-blur-xl px-4 md:px-6 flex items-center justify-between shrink-0 transition-colors duration-300">
      {/* Sidebar toggle & breadcrumbs */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={onMenuClick}
          className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 rounded-lg"
        >
          <Menu className="w-5 h-5" />
        </Button>

        <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-slate-400 dark:text-slate-500">
          <span>Suites App</span>
          <span>/</span>
          <span className="text-teal-600 dark:text-teal-500 capitalize">
            {pathname.split("/").filter(Boolean).join(" / ") || "Dashboard"}
          </span>
        </div>
      </div>

      {/* Quick search, notifications, theme, profile */}
      <div className="flex items-center gap-3">
        {/* Search input */}
        <div className="relative max-w-xs hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
          <Input
            type="text"
            placeholder="Quick search... (⌘K)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-48 lg:w-64 pl-9 pr-3 bg-slate-100/60 dark:bg-zinc-950/40 border-slate-200 dark:border-zinc-900 text-slate-900 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-600 rounded-xl text-xs focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-teal-500"
          />
        </div>

        {/* Quick Actions trigger */}
        <DropdownMenu>
          <DropdownMenuTrigger render={
            <Button className="bg-teal-600 hover:bg-teal-700 text-white dark:bg-teal-600 dark:hover:bg-teal-700 dark:text-white font-semibold text-xs px-3 h-9 rounded-xl flex items-center gap-1.5 shadow-sm active:scale-95">
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span className="hidden sm:inline">Actions</span>
            </Button>
          } />
          <DropdownMenuContent align="end" className="w-48 bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-700 dark:text-slate-200 rounded-xl shadow-lg">
            <DropdownMenuLabel className="text-slate-500 dark:text-slate-400 text-[10px] uppercase tracking-wider font-semibold">
              Quick Actions
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-800" />
            {(role === "CLIENT" || role === "ADMIN") && (
              <DropdownMenuItem className="hover:bg-slate-50 focus:bg-slate-50 dark:hover:bg-zinc-900 dark:focus:bg-zinc-900 focus:text-teal-600 dark:focus:text-teal-500 rounded-lg cursor-pointer">
                <Link href="/cases" className="flex items-center gap-2 w-full text-xs">
                  <FolderOpen className="w-4 h-4" /> Create Case
                </Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem className="hover:bg-slate-50 focus:bg-slate-50 dark:hover:bg-zinc-900 dark:focus:bg-zinc-900 focus:text-teal-600 dark:focus:text-teal-500 rounded-lg cursor-pointer">
              <Link href="/documents" className="flex items-center gap-2 w-full text-xs">
                <FileText className="w-4 h-4" /> Upload Document
              </Link>
            </DropdownMenuItem>
            {role === "JUDGE" && (
              <DropdownMenuItem className="hover:bg-slate-50 focus:bg-slate-50 dark:hover:bg-zinc-900 dark:focus:bg-zinc-900 focus:text-teal-600 dark:focus:text-teal-500 rounded-lg cursor-pointer">
                <Link href="/hearings" className="flex items-center gap-2 w-full text-xs">
                  <Calendar className="w-4 h-4" /> Schedule Hearing
                </Link>
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Theme toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onThemeToggle}
          className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 rounded-lg"
        >
          {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </Button>

        {/* Notification drop */}
        <DropdownMenu>
          <DropdownMenuTrigger render={
            <Button
              variant="ghost"
              size="icon"
              className="relative text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 rounded-lg"
            />
          }>
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-700 dark:text-slate-200 rounded-xl p-2 space-y-1 shadow-lg">
            <div className="flex justify-between items-center px-2 py-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Notifications
              </span>
              <span className="text-[10px] bg-teal-50 dark:bg-teal-500/10 text-teal-600 dark:text-teal-500 px-2 py-0.5 rounded-full font-medium">
                3 New
              </span>
            </div>
            <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-800" />
            {[
              {
                title: "Hearing Scheduled",
                desc: "Land dispute case trial scheduled for June 5",
                time: "10m ago",
                icon: Calendar,
                color: "text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-500/10",
              },
              {
                title: "AI Analysis Ready",
                desc: "Contracts.pdf document extraction complete",
                time: "1h ago",
                icon: Zap,
                color: "text-teal-600 bg-teal-50 dark:text-teal-500 dark:bg-teal-500/10",
              },
              {
                title: "Case Updated",
                desc: "John Doe assigned a new task on Case #32",
                time: "4h ago",
                icon: FolderOpen,
                color: "text-teal-600 bg-teal-50 dark:text-teal-500 dark:bg-teal-500/10",
              },
            ].map((notif, index) => (
              <DropdownMenuItem
                key={index}
                className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-zinc-900/60 focus:bg-slate-50 dark:focus:bg-zinc-900/60 cursor-pointer"
              >
                <div className={`p-2 rounded-lg shrink-0 ${notif.color}`}>
                  <notif.icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {notif.title}
                    </span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">
                      {notif.time}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                    {notif.desc}
                  </p>
                </div>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator className="bg-slate-105 dark:bg-slate-800" />
            <div className="text-center py-1">
              <Link
                href="/notifications"
                className="text-[11px] text-teal-600 dark:text-teal-500 hover:text-teal-700 font-semibold"
              >
                View all notifications
              </Link>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Avatar dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger render={
            <Button variant="ghost" className="p-0 hover:bg-transparent rounded-full" />
          }>
            <Avatar className="w-8 h-8 border border-slate-200 dark:border-zinc-900 cursor-pointer">
              <AvatarImage src={user?.profile_picture_url ? `http://localhost:8000${user.profile_picture_url}` : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop"} />
              <AvatarFallback>
                {user?.full_name ? user.full_name.split(" ").map(n => n[0]).join("").substring(0,2).toUpperCase() : "U"}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-700 dark:text-slate-200 rounded-xl shadow-lg">
            <div className="p-3">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                {user?.full_name || "Guest User"}
              </p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate">
                {user?.email || "guest@suiteslegal.com"}
              </p>
            </div>
            <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-800" />
            <DropdownMenuItem className="hover:bg-slate-50 focus:bg-slate-50 dark:hover:bg-zinc-900 dark:focus:bg-zinc-900 rounded-lg cursor-pointer">
              <Link href="/settings" className="flex items-center gap-2 w-full text-xs">
                <User className="w-4 h-4" /> My Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem className="hover:bg-slate-50 focus:bg-slate-50 dark:hover:bg-zinc-900 dark:focus:bg-zinc-900 rounded-lg cursor-pointer">
              <Link href="/settings" className="flex items-center gap-2 w-full text-xs">
                <Settings className="w-4 h-4" /> Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-800" />
            <DropdownMenuItem onClick={logout} className="hover:bg-red-500/10 focus:bg-red-500/10 text-red-600 dark:text-red-400 focus:text-red-400 rounded-lg cursor-pointer flex items-center gap-2 w-full text-xs">
              <LogOut className="w-4 h-4" /> Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
