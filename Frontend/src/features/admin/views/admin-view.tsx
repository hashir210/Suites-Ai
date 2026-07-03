"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/auth-context";
import {
  ShieldCheck,
  UserPlus,
  Terminal,
  Activity,
  UserCheck,
  MoreVertical,
  Database,
  Search,
  Sliders,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";

export default function AdminView() {
  const { user } = useAuth();
  const router = useRouter();

  const [users, setUsers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [logFilter, setLogFilter] = useState("all");
  const [userSearch, setUserSearch] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(true);

  // Create User Form state
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState("Lawyer");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Temporary password dialog state
  const [tempPassword, setTempPassword] = useState<string | null>(null);
  const [createdUserInfo, setCreatedUserInfo] = useState<any>(null);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const data = await apiRequest("/admin/users");
      // Map database users to display scheme
      setUsers(
        data.map((u: any) => ({
          id: u.id,
          name: u.full_name,
          email: u.email,
          role: u.role.charAt(0) + u.role.slice(1).toLowerCase(),
          status: u.is_active ? "Active" : "Suspended",
        }))
      );
    } catch (err: any) {
      toast.error("Failed to fetch system users.");
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchLogs = async () => {
    try {
      const data = await apiRequest("/admin/audit-logs");
      setLogs(
        data.map((l: any) => ({
          time: new Date(l.created_at).toLocaleString(),
          level: l.action.includes("CRITICAL") || l.action.includes("LOCKOUT") ? "critical" : l.action.includes("FAILED") ? "warning" : "info",
          module: l.action.split("_")[0],
          msg: l.description,
          ip: "127.0.0.1",
        }))
      );
    } catch (err: any) {
      console.error("Failed to load audit logs:", err);
    }
  };

  useEffect(() => {
    if (user && user.role?.toUpperCase() !== "ADMIN") {
      router.replace("/dashboard");
    } else if (user) {
      fetchUsers();
      fetchLogs();
    }
  }, [user, router]);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) {
      toast.error("Please fill in name and email.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await apiRequest("/admin/users", {
        method: "POST",
        body: JSON.stringify({
          full_name: newName,
          email: newEmail,
          role: newRole,
        }),
      });

      // Open temp password dialog
      setTempPassword(response.temporary_password);
      setCreatedUserInfo(response.user);
      setShowPasswordDialog(true);

      // Reset create user form & close it
      setNewName("");
      setNewEmail("");
      setAddOpen(false);

      // Refresh data
      await fetchUsers();
      await fetchLogs();
      toast.success("User registered successfully!");
    } catch (err: any) {
      toast.error(err.message || "Failed to create user. Please make sure email domain exists.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (id: number) => {
    try {
      const updatedUser = await apiRequest(`/admin/users/${id}/status`, {
        method: "PUT",
      });
      const nextStatus = updatedUser.is_active ? "Active" : "Suspended";
      
      setUsers(
        users.map((u) => {
          if (u.id === id) {
            return { ...u, status: nextStatus };
          }
          return u;
        })
      );
      toast.success(`User ${updatedUser.full_name} is now ${nextStatus}.`);
      fetchLogs();
    } catch (err: any) {
      toast.error(err.message || "Failed to change user status.");
    }
  };

  const filteredUsers = users.filter((u) => {
    return (
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.role.toLowerCase().includes(userSearch.toLowerCase())
    );
  });

  const filteredLogs = logs.filter((log) => {
    if (logFilter === "all") return true;
    return log.level === logFilter;
  });

  const getLogLevelBadge = (level: string) => {
    switch (level) {
      case "info":
        return <Badge variant="outline" className="bg-teal-50 text-teal-700 border-teal-100 dark:bg-teal-950/30 dark:text-teal-500 dark:border-teal-900/50 text-[10px]">Info</Badge>;
      case "warning":
        return <Badge variant="outline" className="bg-amber-50 text-amber-705 border-amber-100 dark:bg-amber-950/30 dark:text-amber-500 dark:border-amber-900/50 text-[10px]">Warning</Badge>;
      case "critical":
        return <Badge variant="outline" className="bg-red-50 text-red-750 border-red-100 dark:bg-red-950/30 dark:text-red-500 dark:border-red-900/50 text-[10px] animate-pulse">Critical</Badge>;
      default:
        return <Badge variant="outline">Log</Badge>;
    }
  };

  if (!user || user.role?.toUpperCase() !== "ADMIN") {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-650" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Admin Management Console
          </h1>
          <p className="text-sm text-slate-555 dark:text-slate-400 mt-1">
            Supervise application workspaces, manage staff permissions, and audit security events.
          </p>
        </div>

        {/* Add User trigger */}
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger render={
            <Button className="bg-teal-600 text-white dark:bg-teal-600 dark:hover:bg-teal-700 dark:text-white font-bold px-4 py-2.5 h-auto rounded-xl flex items-center gap-1.5 active:scale-95 transition-all shadow-sm">
              <UserPlus className="w-4 h-4" />
              Add User
            </Button>
          } />
          <DialogContent className="sm:max-w-[420px] bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-800 dark:text-slate-200 rounded-2xl p-6">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-zinc-950 dark:text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-teal-600 dark:text-teal-500" />
                Register Staff or Client
              </DialogTitle>
              <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs">
                Provide system account registration details and role configurations.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleAddUser} className="space-y-4 my-4">
              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Full Name *
                </label>
                <Input
                  type="text"
                  placeholder="e.g. John Doe"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-white rounded-xl placeholder:text-slate-400 dark:placeholder:text-zinc-700 focus-visible:ring-0"
                  required
                />
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Email Address *
                </label>
                <Input
                  type="email"
                  placeholder="john.doe@suiteslegal.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-white rounded-xl placeholder:text-slate-400 dark:placeholder:text-zinc-700 focus-visible:ring-0"
                  required
                />
              </div>

              {/* Role */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Staff Role
                </label>
                <Select value={newRole} onValueChange={(val) => setNewRole(val || "Lawyer")}>
                  <SelectTrigger className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-white rounded-xl focus:ring-0">
                    <SelectValue placeholder="Select Role" />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-700 dark:text-slate-300 rounded-xl">
                    <SelectItem value="Lawyer">Lawyer / Counsel</SelectItem>
                    <SelectItem value="Client">Client Representative</SelectItem>
                    <SelectItem value="Judge">Judge / Magistrate</SelectItem>
                    <SelectItem value="Admin">Administrator</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <DialogFooter className="pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setAddOpen(false)}
                  className="border-slate-200 dark:border-zinc-900 text-slate-550 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-zinc-900 dark:hover:text-white rounded-xl"
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-gradient-to-r from-teal-500 to-teal-600 text-white dark:bg-none dark:bg-teal-600 dark:hover:bg-teal-700 dark:text-white font-bold rounded-xl"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5 text-white" />
                      Registering...
                    </>
                  ) : (
                    "Register"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="users" className="w-full">
        <TabsList className="bg-slate-100/80 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 p-1 rounded-2xl w-full sm:w-[420px] grid grid-cols-3 h-auto mb-6 text-slate-600 dark:text-slate-400">
          <TabsTrigger value="users" className="text-xs py-2 rounded-xl focus:bg-white focus:text-slate-900 dark:focus:bg-zinc-900 dark:focus:text-white data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-900 data-[state=active]:text-teal-600 dark:data-[state=active]:text-teal-500 font-semibold cursor-pointer">
            User Accounts
          </TabsTrigger>
          <TabsTrigger value="logs" className="text-xs py-2 rounded-xl focus:bg-white focus:text-slate-900 dark:focus:bg-zinc-900 dark:focus:text-white data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-900 data-[state=active]:text-teal-600 dark:data-[state=active]:text-teal-500 font-semibold cursor-pointer">
            System logs
          </TabsTrigger>
          <TabsTrigger value="oversight" className="text-xs py-2 rounded-xl focus:bg-white focus:text-slate-900 dark:focus:bg-zinc-900 dark:focus:text-white data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-900 data-[state=active]:text-teal-600 dark:data-[state=active]:text-teal-500 font-semibold cursor-pointer">
            Oversight
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: USERS */}
        <TabsContent value="users" className="space-y-4">
          {/* Filters card */}
          <Card className="bg-white dark:bg-zinc-950 border border-slate-205 dark:border-zinc-900 rounded-2xl p-4 shadow-sm">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <Input
                type="text"
                placeholder="Search registered staff by name or email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="pl-10 pr-4 bg-slate-50/50 border-slate-205 focus:border-teal-500 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-white rounded-xl text-sm focus-visible:ring-0"
              />
            </div>
          </Card>

          {/* User portfolio table */}
          <Card className="bg-white dark:bg-zinc-950 border border-slate-205 dark:border-zinc-900 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-zinc-900 bg-slate-50/70 dark:bg-zinc-950/50">
                    <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-505 dark:text-slate-400">ID</th>
                    <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-505 dark:text-slate-400">User Account</th>
                    <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-505 dark:text-slate-400">Role</th>
                    <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-550 dark:text-slate-400">Status</th>
                    <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-505 dark:text-slate-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-105 dark:divide-zinc-900 text-slate-700 dark:text-slate-300">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-zinc-900/40 transition-colors">
                      <td className="p-4 font-bold text-slate-900 dark:text-slate-200">{user.id}</td>
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-850 dark:text-slate-200">{user.name}</span>
                          <span className="text-xs text-slate-450 dark:text-slate-500">{user.email}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge variant="outline" className="text-xs border-slate-200 dark:border-zinc-900 bg-slate-50 dark:bg-zinc-900 text-slate-600 dark:text-slate-400">
                          {user.role}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <Badge
                          variant="outline"
                          className={`text-xs py-0.5 rounded-full ${
                            user.status === "Active"
                              ? "bg-teal-50 text-teal-700 border-teal-100 dark:bg-teal-950/30 dark:text-teal-500 dark:border-teal-900/50"
                              : "bg-red-50 text-red-755 border-red-100 dark:bg-red-950/30 dark:text-red-500 dark:border-red-900/50"
                          }`}
                        >
                          {user.status}
                        </Badge>
                      </td>
                      <td className="p-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger render={
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-650 dark:text-slate-500 dark:hover:text-slate-200 rounded-lg">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          } />
                          <DropdownMenuContent align="end" className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-700 dark:text-slate-300 rounded-xl w-36 p-1 shadow-md">
                            <DropdownMenuItem
                              onClick={() => handleToggleStatus(user.id)}
                              className="hover:bg-slate-50 focus:bg-slate-50 dark:hover:bg-zinc-900 dark:focus:bg-zinc-900 rounded-lg cursor-pointer text-xs"
                            >
                              <UserCheck className="w-3.5 h-3.5 mr-2" />
                              {user.status === "Active" ? "Suspend" : "Activate"}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        {/* TAB 2: SYSTEM LOGS */}
        <TabsContent value="logs" className="space-y-4">
          {/* Filter logs bar */}
          <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-4 shadow-sm">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-teal-600 dark:text-teal-500" />
                Filter Log Audits
              </span>
              <Select value={logFilter} onValueChange={(val) => setLogFilter(val || "all")}>
                <SelectTrigger className="w-[140px] bg-slate-50/50 border-slate-200 text-slate-700 dark:bg-zinc-950 dark:border-zinc-900 dark:text-slate-300 rounded-xl text-xs focus:ring-0 h-9">
                  <SelectValue placeholder="All Log Levels" />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-700 dark:text-slate-300 rounded-xl text-xs">
                  <SelectItem value="all">All Logs</SelectItem>
                  <SelectItem value="info">Info Levels</SelectItem>
                  <SelectItem value="warning">Warnings</SelectItem>
                  <SelectItem value="critical">Critical/Sec</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </Card>

          {/* Audit logger feed */}
          <Card className="bg-white dark:bg-zinc-950 border border-slate-205 dark:border-zinc-900 rounded-2xl p-5 flex flex-col gap-4 shadow-sm">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-zinc-900">
              <Terminal className="w-4 h-4 text-teal-655 dark:text-teal-500" />
              <h2 className="text-sm font-bold text-slate-850 dark:text-white uppercase tracking-wider">Live System Logs Console</h2>
            </div>
            <div className="space-y-3 font-mono text-[11px] leading-relaxed">
              {filteredLogs.map((log, idx) => (
                <div
                  key={idx}
                  className="p-3 border border-slate-100 bg-slate-50/50 dark:border-zinc-900 dark:bg-black/40 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-3 text-slate-650 dark:text-slate-300 shadow-inner"
                >
                  <div className="flex flex-wrap gap-2 items-center">
                    <span className="text-slate-450 dark:text-slate-505">{log.time}</span>
                    {getLogLevelBadge(log.level)}
                    <span className="text-slate-600 dark:text-slate-400 font-bold">[{log.module}]</span>
                    <span>{log.msg}</span>
                  </div>
                  <span className="text-slate-500 dark:text-slate-600 self-end sm:self-auto shrink-0 bg-slate-100 dark:bg-zinc-900 px-2 py-0.5 rounded border border-slate-200 dark:border-zinc-800">
                    IP: {log.ip}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        {/* TAB 3: OVERSIGHT */}
        <TabsContent value="oversight">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "Staff Users", value: "8 Active", desc: "No pending approvals", icon: Sliders },
              { title: "Database Size", value: "1.2 GB", desc: "92% storage remaining", icon: Database },
              { title: "Active API Load", value: "Normal", desc: "0.2s average response latency", icon: Activity },
            ].map((stat, i) => (
              <Card key={i} className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
                <CardContent className="p-0 flex justify-between items-start">
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{stat.title}</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{stat.desc}</p>
                  </div>
                  <div className="p-2 bg-slate-50 border border-slate-100 dark:bg-zinc-900 dark:border-zinc-800 text-teal-655 dark:text-teal-500 rounded-lg shrink-0">
                    <stat.icon className="w-5 h-5" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Password display dialog */}
      <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <DialogContent className="sm:max-w-[420px] bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-800 dark:text-slate-200 rounded-2xl p-6 shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-teal-650 dark:text-teal-500 animate-pulse-slow" />
              Account Created Successfully
            </DialogTitle>
            <DialogDescription className="text-slate-555 dark:text-slate-400 text-xs">
              A temporary password has been generated for the new user. Please copy it and share it securely, as it will not be displayed again.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 my-4">
            <div className="p-4 bg-slate-50 border border-slate-100 dark:bg-zinc-900 dark:border-zinc-900 rounded-xl space-y-2.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Name</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{createdUserInfo?.full_name}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Email</span>
                <span className="font-bold text-slate-800 dark:text-slate-200 break-all">{createdUserInfo?.email}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Role</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{createdUserInfo?.role}</span>
              </div>
              <div className="border-t border-slate-200 dark:border-zinc-800 pt-2 flex flex-col gap-1.5">
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Temporary Password</span>
                <div className="flex items-center justify-between bg-white dark:bg-zinc-950 px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 font-mono text-xs select-all text-teal-700 dark:text-teal-500 font-bold break-all">
                  {tempPassword}
                  <button
                    onClick={() => {
                      if (tempPassword) {
                        navigator.clipboard.writeText(tempPassword);
                        toast.success("Password copied to clipboard!");
                      }
                    }}
                    className="text-[10px] text-teal-655 hover:underline cursor-pointer font-bold shrink-0 ml-2"
                  >
                    Copy
                  </button>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              onClick={() => setShowPasswordDialog(false)}
              className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs w-full py-2.5 h-auto"
            >
              Done & Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
