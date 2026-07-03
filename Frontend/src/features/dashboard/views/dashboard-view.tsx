"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FolderOpen,
  Calendar,
  FileText,
  AlertCircle,
  BrainCircuit,
  TrendingUp,
  ArrowUpRight,
  UserCheck,
  Zap,
  Users,
  ShieldCheck,
  Plus,
  Scale,
  Activity,
  UserPlus,
  Play,
  Pause,
  RotateCcw,
  Clock,
  Send,
  Check,
  Mail,
  MessageSquare,
  Inbox,
  Loader2
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/features/auth/auth-context";
import { toast } from "sonner";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie
} from "recharts";

// Default chart tooltip
const CustomChartTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 p-3 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 shadow-md">
        <p className="font-bold text-slate-900 dark:text-white mb-0.5">
          {payload[0].name || payload[0].payload.month || "Data"}
        </p>
        <p className="text-teal-600 dark:text-teal-500">
          Value: <span className="font-bold">{payload[0].value}</span>
        </p>
      </div>
    );
  }
  return null;
};

export default function DashboardView() {
  const { user } = useAuth();
  const role = user?.role?.toUpperCase() || "CLIENT";
  
  const [cases, setCases] = useState<any[]>([]);
  const [hearings, setHearings] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [adminStats, setAdminStats] = useState<any>(null);
  const [systemUsers, setSystemUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Admin Assignment state
  const [selectedCaseId, setSelectedCaseId] = useState<string>("");
  const [selectedJudgeId, setSelectedJudgeId] = useState<string>("");
  const [selectedLawyerId, setSelectedLawyerId] = useState<string>("");
  
  // Client File Case state
  const [caseTitle, setCaseTitle] = useState("");
  const [caseType, setCaseType] = useState("Civil");
  const [caseDesc, setCaseDesc] = useState("");
  const [casePriority, setCasePriority] = useState("MEDIUM");

  // Admin Inbox/Queries filter
  const [inboxFilter, setInboxFilter] = useState<"all" | "unread">("all");

  // Contact Administrator query state
  const [queryTitle, setQueryTitle] = useState("");
  const [queryMessage, setQueryMessage] = useState("");
  const [isSendingQuery, setIsSendingQuery] = useState(false);

  // Time Tracker state
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [trackerCaseId, setTrackerCaseId] = useState("");
  const [trackerDesc, setTrackerDesc] = useState("");
  const [loggedEntries, setLoggedEntries] = useState<any[]>([
    { id: 1, caseTitle: "Acme Patent Review", desc: "Reviewed discovery responses", date: "May 29, 2026", duration: "1.50" },
    { id: 2, caseTitle: "Smith Land Dispute", desc: "Drafted summary judgment motion", date: "May 30, 2026", duration: "2.10" }
  ]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Common data
      const casesData = await apiRequest("/cases");
      setCases(casesData);
      
      const notificationsData = await apiRequest("/notifications");
      setNotifications(notificationsData);

      if (role === "LAWYER" || role === "JUDGE") {
        const hearingsData = await apiRequest("/hearings");
        setHearings(hearingsData);
      }

      if (role === "ADMIN") {
        const stats = await apiRequest("/admin/stats");
        setAdminStats(stats);
        const usersList = await apiRequest("/admin/users");
        setSystemUsers(usersList);
      }
    } catch (err: any) {
      console.error("Failed to load dashboard data", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user, role]);

  // Handler to file case (Client)
  const handleFileCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseTitle || !caseDesc) {
      toast.error("Please fill in case title and description.");
      return;
    }
    try {
      await apiRequest("/cases/", {
        method: "POST",
        body: JSON.stringify({
          title: caseTitle,
          description: caseDesc,
          case_type: caseType,
          priority: casePriority
        })
      });
      toast.success("Case filed successfully!");
      setCaseTitle("");
      setCaseDesc("");
      fetchData();
    } catch (err: any) {
      toast.error(err.message || "Failed to file case.");
    }
  };

  // Handler to assign Judge
  const handleAssignJudge = async () => {
    if (!selectedCaseId || !selectedJudgeId) {
      toast.error("Select both a case and a judge.");
      return;
    }
    try {
      await apiRequest(`/cases/${selectedCaseId}/assign-judge?judge_id=${selectedJudgeId}`, {
        method: "POST"
      });
      toast.success("Judge assigned successfully!");
      fetchData();
    } catch (err: any) {
      toast.error(err.message || "Failed to assign judge.");
    }
  };

  // Handler to assign Lawyer
  const handleAssignLawyers = async () => {
    if (!selectedCaseId || !selectedLawyerId) {
      toast.error("Select both a case and a lawyer.");
      return;
    }
    try {
      await apiRequest(`/cases/${selectedCaseId}/assign-lawyers`, {
        method: "POST",
        body: JSON.stringify({
          lawyer_ids: [parseInt(selectedLawyerId)]
        })
      });
      toast.success("Lawyer assigned successfully!");
      fetchData();
    } catch (err: any) {
      toast.error(err.message || "Failed to assign lawyer.");
    }
  };

  // Handler to change user role (Admin)
  const handleChangeRole = async (userId: number, newRole: string) => {
    try {
      await apiRequest(`/admin/users/${userId}/role?new_role=${newRole}`, {
        method: "PUT"
      });
      toast.success("User role updated successfully!");
      fetchData();
    } catch (err: any) {
      toast.error(err.message || "Failed to update role.");
    }
  };

  // Timer effect
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const formatTimer = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleLogTime = () => {
    if (timerSeconds === 0) {
      toast.error("Please start the timer before logging.");
      return;
    }
    const matchedCase = cases.find(c => c.id.toString() === trackerCaseId);
    const cTitle = matchedCase ? matchedCase.title : "General Consultation";
    const hrs = (timerSeconds / 3600).toFixed(2);
    
    const newEntry = {
      id: Date.now(),
      caseTitle: cTitle,
      desc: trackerDesc || "Unspecified client work",
      date: new Date().toLocaleDateString(),
      duration: hrs
    };
    
    setLoggedEntries([newEntry, ...loggedEntries]);
    toast.success(`Logged ${hrs} billable hours successfully!`);
    setTimerSeconds(0);
    setIsTimerRunning(false);
    setTrackerDesc("");
  };

  const handleSendAdminQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryTitle || !queryMessage) {
      toast.error("Please enter a subject and message.");
      return;
    }
    setIsSendingQuery(true);
    try {
      await apiRequest("/notifications/admin-query", {
        method: "POST",
        body: JSON.stringify({
          title: queryTitle,
          message: queryMessage
        })
      });
      toast.success("Your query has been sent to the administrator.");
      setQueryTitle("");
      setQueryMessage("");
    } catch (err: any) {
      toast.error(err.message || "Failed to send query.");
    } finally {
      setIsSendingQuery(false);
    }
  };

  const renderStatsGrid = (stats: any[]) => {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((c, i) => (
          <Card
            key={i}
            className={`rounded-2xl p-5 shadow-sm border transition-all ${
              c.primary
                ? "bg-teal-600 border-teal-500 text-white dark:bg-teal-700 dark:border-teal-600"
                : "bg-white border-slate-200 dark:bg-zinc-950 dark:border-zinc-900 text-slate-900 dark:text-white hover:border-slate-300 dark:hover:border-zinc-800"
            }`}
          >
            <CardContent className="p-0 flex justify-between items-start">
              <div className="space-y-1">
                <p
                  className={`text-[10px] font-bold uppercase tracking-wider ${
                    c.primary ? "text-teal-100" : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {c.title}
                </p>
                <p className="text-3xl font-extrabold tracking-tight mt-1">{c.value}</p>
                <span
                  className={`text-[10px] block mt-1.5 ${
                    c.primary ? "text-teal-150/80" : "text-slate-500 dark:text-slate-500"
                  }`}
                >
                  {c.desc}
                </span>
              </div>
              <div
                className={`p-3 rounded-xl shrink-0 ${
                  c.primary ? "bg-teal-500/20 text-white" : "bg-teal-50 text-teal-600 dark:bg-teal-950/20 dark:text-teal-500"
                }`}
              >
                <c.icon className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  const CaseProgressGauge = () => {
    const resolvedCases = cases.filter(c => c.status?.toUpperCase() === "RESOLVED").length;
    const activeCasesCount = cases.filter(c => c.status?.toUpperCase() !== "RESOLVED").length;
    const totalCasesCount = cases.length;
    const progressPercent = totalCasesCount > 0 ? Math.round((resolvedCases / totalCasesCount) * 100) : 0;

    return (
      <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 flex flex-col justify-between shadow-sm">
        <CardHeader className="p-0 pb-4">
          <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Case Progress Gauge</CardTitle>
          <CardDescription className="text-xs text-slate-500">Overall ratio of resolved matters</CardDescription>
        </CardHeader>
        <div className="h-[200px] w-full flex items-center justify-center relative my-2">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={[
                  { name: "Resolved", value: progressPercent },
                  { name: "Active", value: 100 - progressPercent }
                ]}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={80}
                startAngle={90}
                endAngle={-270}
                paddingAngle={0}
                dataKey="value"
              >
                <Cell fill="#0d9488" />
                <Cell fill="rgba(226, 232, 240, 0.4)" />
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute flex flex-col items-center justify-center">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{progressPercent}%</span>
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-0.5">Resolved</span>
          </div>
        </div>
        <div className="flex justify-between text-xs pt-4 border-t border-slate-100 dark:border-zinc-900">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-650 animate-pulse" />
            <span className="text-slate-600 dark:text-slate-400 font-medium">Resolved ({resolvedCases})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-200 dark:bg-zinc-800" />
            <span className="text-slate-600 dark:text-slate-400 font-medium">Active ({activeCasesCount})</span>
          </div>
        </div>
      </Card>
    );
  };

  const ContactAdminCard = () => {
    return (
      <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
        <CardHeader className="p-0 pb-4">
          <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-teal-650" />
            Contact Administrator
          </CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Submit questions, technical issues, or requests directly to system admins.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0 pt-4">
          <form onSubmit={handleSendAdminQuery} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Query Title / Subject *</label>
              <Input
                required
                placeholder="e.g. Schedule conflict or role access change"
                value={queryTitle}
                onChange={(e) => setQueryTitle(e.target.value)}
                className="bg-slate-50 border-slate-200 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-slate-200 text-xs rounded-xl focus:border-teal-500 focus-visible:ring-0"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Message *</label>
              <textarea
                required
                placeholder="Describe your issue or query details here..."
                value={queryMessage}
                onChange={(e) => setQueryMessage(e.target.value)}
                rows={3}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-slate-205 text-xs p-3 rounded-xl focus:border-teal-500 outline-none"
              />
            </div>
            <Button
              type="submit"
              disabled={isSendingQuery}
              className="bg-teal-650 hover:bg-teal-700 text-white rounded-xl text-xs py-2.5 px-4 font-bold flex gap-1.5 shadow-sm active:scale-95 transition-all w-full justify-center"
            >
              {isSendingQuery ? (
                <Loader2 className="animate-spin w-4 h-4" />
              ) : (
                <>
                  <Send className="w-4 h-4" /> Send Query
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    );
  };

  const BillableHoursTracker = () => {
    return (
      <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
        <CardHeader className="p-0 pb-4">
          <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-teal-650" />
            Billable Hours Time Tracker
          </CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Track and log your active case consultancy sessions in real-time.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0 pt-4 space-y-4">
          {/* Timer Display */}
          <div className="bg-slate-50 dark:bg-zinc-900/50 rounded-2xl p-5 border border-slate-100 dark:border-zinc-900 flex flex-col items-center justify-center">
            <span className="font-mono text-4xl font-extrabold text-slate-800 dark:text-slate-150 tracking-wider">
              {formatTimer(timerSeconds)}
            </span>
            <div className="flex gap-3 mt-4">
              <Button
                type="button"
                onClick={() => setIsTimerRunning(!isTimerRunning)}
                className={`h-9 px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                  isTimerRunning
                    ? "bg-amber-600 hover:bg-amber-700 text-white"
                    : "bg-teal-650 hover:bg-teal-700 text-white"
                }`}
              >
                {isTimerRunning ? (
                  <>
                    <Pause className="w-3.5 h-3.5" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-white" /> Start
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsTimerRunning(false);
                  setTimerSeconds(0);
                }}
                className="h-9 px-4 rounded-xl text-xs font-semibold border-slate-200 text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="w-3.5 h-3.5 mr-1" /> Reset
              </Button>
            </div>
          </div>

          {/* Form */}
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-505">Associate Case</label>
              <Select value={trackerCaseId} onValueChange={(val) => setTrackerCaseId(val || "")}>
                <SelectTrigger className="bg-slate-50/50 border-slate-200 text-slate-900 text-xs rounded-xl h-9">
                  <SelectValue placeholder="General / Consultation" />
                </SelectTrigger>
                <SelectContent className="bg-white border-slate-200 rounded-xl text-xs">
                  <SelectItem value="general">General / Consultation</SelectItem>
                  {cases.map((c) => (
                    <SelectItem key={c.id} value={c.id.toString()}>
                      #{c.id}: {c.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-505">Work Description</label>
              <Input
                placeholder="e.g. Researching precedents or drafting files"
                value={trackerDesc}
                onChange={(e) => setTrackerDesc(e.target.value)}
                className="bg-slate-50 border-slate-200 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-slate-205 text-xs rounded-xl focus:border-teal-500 focus-visible:ring-0"
              />
            </div>
            <Button
              onClick={handleLogTime}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold py-2.5"
            >
              Log Tracked Time
            </Button>
          </div>

          {/* Log History */}
          <div className="pt-4 border-t border-slate-100 dark:border-zinc-900">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-3">
              Logged Sessions History
            </span>
            <div className="space-y-2.5 max-h-[180px] overflow-y-auto pr-1">
              {loggedEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="p-3 border border-slate-100 dark:border-zinc-900/60 dark:bg-zinc-950/20 rounded-xl flex justify-between items-center text-xs"
                >
                  <div className="min-w-0 pr-2">
                    <span className="font-bold text-slate-800 dark:text-slate-250 block truncate">
                      {entry.caseTitle}
                    </span>
                    <span className="text-[10px] text-slate-500 block truncate mt-0.5">
                      {entry.desc}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-bold text-teal-650 dark:text-teal-500 block">
                      {entry.duration} hrs
                    </span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">
                      {entry.date}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const AdminInboxList = () => {
    const getInboxIcon = (title: string) => {
      const t = title.toUpperCase();
      if (t.includes("[DEMO REQUEST]")) return Mail;
      if (t.includes("[STAFF QUERY]")) return MessageSquare;
      if (t.includes("HEARING")) return Calendar;
      return Inbox;
    };

    const getInboxColor = (title: string) => {
      const t = title.toUpperCase();
      if (t.includes("[DEMO REQUEST]")) {
        return "text-indigo-650 bg-indigo-50 border-indigo-100 dark:text-indigo-500 dark:bg-indigo-950/30 dark:border-indigo-900/40";
      }
      if (t.includes("[STAFF QUERY]")) {
        return "text-teal-650 bg-teal-50 border-teal-100 dark:text-teal-500 dark:bg-teal-950/30 dark:border-teal-900/40";
      }
      return "text-slate-600 bg-slate-50 border-slate-100 dark:text-slate-450 dark:bg-zinc-900/40 dark:border-zinc-800/40";
    };

    const handleMarkAsRead = async (id: number) => {
      try {
        await apiRequest(`/notifications/${id}/read`, {
          method: "PUT",
        });
        toast.success("Notification marked as read");
        fetchData();
      } catch (err: any) {
        toast.error(err.message || "Failed to mark as read");
      }
    };

    const filteredInbox = notifications.filter((n) => {
      if (inboxFilter === "unread") return !n.is_read;
      return true;
    });

    return (
      <Card className="bg-white dark:bg-zinc-950 border border-slate-205 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
        <CardHeader className="p-0 pb-4 flex flex-row items-center justify-between border-b border-slate-100 dark:border-zinc-900">
          <div>
            <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Inbox className="w-5 h-5 text-teal-600" />
              Admin Inbox & Queries
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              System alerts, demo requests, and direct staff queries
            </CardDescription>
          </div>
          <div className="flex bg-slate-105 dark:bg-zinc-900 p-0.5 rounded-lg text-[10px] shrink-0 ml-2">
            <button
              onClick={() => setInboxFilter("all")}
              className={`px-2 py-1 rounded-md font-semibold cursor-pointer ${
                inboxFilter === "all" ? "bg-white dark:bg-zinc-800 shadow-sm text-slate-900 dark:text-white" : "text-slate-500"
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              onClick={() => setInboxFilter("unread")}
              className={`px-2 py-1 rounded-md font-semibold cursor-pointer ${
                inboxFilter === "unread" ? "bg-white dark:bg-zinc-800 shadow-sm text-slate-900 dark:text-white" : "text-slate-500"
              }`}
            >
              Unread ({notifications.filter((n) => !n.is_read).length})
            </button>
          </div>
        </CardHeader>
        <CardContent className="p-0 pt-4">
          <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
            {filteredInbox.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">Your inbox is clean!</p>
            ) : (
              filteredInbox.map((n) => {
                const IconComp = getInboxIcon(n.title);
                const colorClasses = getInboxColor(n.title);
                return (
                  <div
                    key={n.id}
                    className={`p-3 border rounded-xl flex items-start gap-3 transition-all ${
                      n.is_read
                        ? "bg-slate-50/50 border-slate-100 dark:bg-black/20 dark:border-zinc-900/60"
                        : "bg-teal-50/20 border-teal-100 shadow-sm dark:bg-teal-950/5 dark:border-teal-900/20"
                    }`}
                  >
                    <div className={`p-2 rounded-lg border shrink-0 ${colorClasses}`}>
                      <IconComp className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-slate-805 dark:text-slate-200 block truncate">
                          {n.title}
                        </span>
                        {!n.is_read && <span className="w-1.5 h-1.5 rounded-full bg-teal-650 shrink-0" />}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 whitespace-pre-line leading-normal pr-4">
                        {n.message}
                      </p>
                      <span className="text-[9px] text-slate-405 block mt-2">
                        {new Date(n.created_at).toLocaleString()}
                      </span>
                    </div>
                    {!n.is_read && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleMarkAsRead(n.id)}
                        className="h-7 w-7 text-teal-600 hover:text-teal-850 rounded-lg shrink-0 self-center"
                        title="Mark as Read"
                      >
                        <Check className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-650" />
      </div>
    );
  }

  // RENDER CLIENT DASHBOARD
  if (role === "CLIENT") {
    const activeMatters = cases.filter(c => c.status?.toUpperCase() !== "RESOLVED").length;
    const resolvedMatters = cases.filter(c => c.status?.toUpperCase() === "RESOLVED").length;
    const clientAlerts = notifications.length;

    const clientStats = [
      { title: "Active Matters", value: activeMatters, icon: FolderOpen, desc: "Pending legal cases", primary: true },
      { title: "Resolved Cases", value: resolvedMatters, icon: Scale, desc: "Closed legal cases", primary: false },
      { title: "Platform Alerts", value: clientAlerts, icon: Zap, desc: "Recent system notifications", primary: false },
      { title: "Total Portfolio", value: cases.length, icon: Activity, desc: "Overall items filed", primary: false }
    ];

    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Client Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track case progress, file new submissions, and review updates.
          </p>
        </div>

        {renderStatsGrid(clientStats)}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left panel - Cases and new case */}
          <div className="lg:col-span-2 space-y-6">
            {/* Active Cases list */}
            <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-base font-bold text-slate-900 dark:text-white">My Cases</CardTitle>
                <CardDescription className="text-xs text-slate-500">Legal matters submitted by you</CardDescription>
              </CardHeader>
              <CardContent className="p-0 space-y-3 pt-2">
                {cases.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4">No cases filed yet. Use the form below to file a case.</p>
                ) : (
                  cases.map((c) => (
                    <div key={c.id} className="p-4 border border-slate-100 dark:border-zinc-900 dark:bg-zinc-950/20 rounded-xl flex items-center justify-between gap-4">
                      <div>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">{c.title}</span>
                        <span className="text-[10px] text-slate-500 block mt-1">Type: {c.case_type} • Priority: {c.priority}</span>
                        {c.assigned_judge && (
                          <span className="text-[10px] text-teal-650 dark:text-teal-500 block mt-0.5">Judge: Hon. {c.assigned_judge.full_name}</span>
                        )}
                      </div>
                      <Badge className="capitalize bg-teal-50 text-teal-750 dark:bg-teal-500/10 dark:text-teal-500 border-none">{c.status}</Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* File case form */}
            <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Scale className="w-5 h-5 text-teal-600" />
                  File a New Case
                </CardTitle>
                <CardDescription className="text-xs text-slate-500">Submit a new legal inquiry to the administrators</CardDescription>
              </CardHeader>
              <CardContent className="p-0 pt-4">
                <form onSubmit={handleFileCase} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Case Title</label>
                    <Input
                      placeholder="e.g. Estate Dispute or Business Breach"
                      value={caseTitle}
                      onChange={(e) => setCaseTitle(e.target.value)}
                      className="bg-slate-50 border-slate-205 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-slate-200 text-xs rounded-xl focus:border-teal-500 focus-visible:ring-0"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Case Type</label>
                      <Select value={caseType} onValueChange={(val) => setCaseType(val || "")}>
                        <SelectTrigger className="bg-slate-50 border-slate-205 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-slate-200 text-xs rounded-xl">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-200 text-slate-755 dark:text-slate-200 rounded-xl">
                          <SelectItem value="Civil">Civil</SelectItem>
                          <SelectItem value="Corporate">Corporate</SelectItem>
                          <SelectItem value="Criminal">Criminal</SelectItem>
                          <SelectItem value="Probate">Probate</SelectItem>
                          <SelectItem value="Family">Family</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Priority</label>
                      <Select value={casePriority} onValueChange={(val) => setCasePriority(val || "")}>
                        <SelectTrigger className="bg-slate-50 border-slate-205 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-slate-200 text-xs rounded-xl">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-white dark:bg-zinc-955 border border-slate-200 text-slate-700 dark:text-slate-200 rounded-xl">
                          <SelectItem value="LOW">Low</SelectItem>
                          <SelectItem value="MEDIUM">Medium</SelectItem>
                          <SelectItem value="HIGH">High</SelectItem>
                          <SelectItem value="URGENT">Urgent</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Case Description</label>
                    <textarea
                      placeholder="Outline details of the claims, events, and key issues involved..."
                      value={caseDesc}
                      onChange={(e) => setCaseDesc(e.target.value)}
                      rows={4}
                      className="w-full bg-slate-50 border border-slate-205 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-slate-200 text-xs p-3 rounded-xl focus:border-teal-500 outline-none"
                    />
                  </div>
                  <Button type="submit" className="bg-teal-650 hover:bg-teal-700 text-white rounded-xl text-xs py-2.5 px-4 font-bold flex gap-1 shadow-sm active:scale-95 transition-all w-full sm:w-auto justify-center">
                    <Plus className="w-4 h-4" /> File Case
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Right panel - progress gauge and recent updates */}
          <div className="space-y-6">
            <CaseProgressGauge />

            <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm h-fit">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Recent Updates</CardTitle>
                <CardDescription className="text-xs text-slate-500">Latest case notification alerts</CardDescription>
              </CardHeader>
              <CardContent className="p-0 space-y-4 pt-2">
                {notifications.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4">No recent notification logs.</p>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className="text-xs border-b border-slate-100 dark:border-zinc-900 pb-3 last:border-0 last:pb-0">
                      <span className="font-bold text-slate-800 dark:text-slate-200 block">{n.title}</span>
                      <p className="text-slate-550 dark:text-slate-400 mt-0.5 leading-relaxed">{n.message}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // RENDER LAWYER DASHBOARD
  if (role === "LAWYER") {
    const totalTrackedHours = loggedEntries.reduce((sum, entry) => sum + parseFloat(entry.duration), 0).toFixed(2);

    const lawyerStats = [
      { title: "My Caseload", value: cases.length, icon: FolderOpen, desc: "Assigned active trials", primary: true },
      { title: "Scheduled Hearings", value: hearings.length, icon: Calendar, desc: "Court dates booked", primary: false },
      { title: "AI Insights", value: "Ready", icon: BrainCircuit, desc: "Document anomaly checks", primary: false },
      { title: "Hours Logged", value: `${totalTrackedHours} hrs`, icon: Clock, desc: "Tracked billable hours", primary: false }
    ];

    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Lawyer Workspace
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your caseload, track docket hearings, and explore AI assistant summaries.
          </p>
        </div>

        {renderStatsGrid(lawyerStats)}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left panel - Caseload, Tracker and Contact Admin */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Active Caseload</CardTitle>
                <CardDescription className="text-xs text-slate-500">Legal trials and client representations currently led by you</CardDescription>
              </CardHeader>
              <CardContent className="p-0 space-y-3 pt-2">
                {cases.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4">No cases assigned yet.</p>
                ) : (
                  cases.map((c) => (
                    <div key={c.id} className="p-4 border border-slate-100 dark:border-zinc-900 dark:bg-zinc-950/10 rounded-xl flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold text-slate-850 dark:text-slate-200 block">{c.title}</span>
                        <span className="text-[10px] text-slate-500 block mt-1">Client: {c.client?.full_name} • Type: {c.case_type}</span>
                      </div>
                      <Button variant="outline" className="text-[10px] border-slate-205 dark:border-zinc-900 h-8 rounded-lg">View Workspace</Button>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <BillableHoursTracker />

            <ContactAdminCard />
          </div>

          {/* Right panel - Progress Gauge and hearing docket */}
          <div className="space-y-6">
            <CaseProgressGauge />

            <Card className="bg-white dark:bg-zinc-955 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Hearing Docket</CardTitle>
                <CardDescription className="text-xs text-slate-500">Upcoming court appearances</CardDescription>
              </CardHeader>
              <CardContent className="p-0 space-y-3 pt-2">
                {hearings.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4">No hearings scheduled.</p>
                ) : (
                  hearings.map((h) => (
                    <div key={h.id} className="p-3 border border-slate-100 dark:border-zinc-900 rounded-xl text-xs">
                      <span className="font-bold text-slate-800 dark:text-slate-200 block truncate">{h.case_title}</span>
                      <span className="text-slate-500 block mt-1">{new Date(h.scheduled_date).toLocaleDateString()} • {h.courtroom}</span>
                      <Badge className="mt-1.5 bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border-none">{h.status}</Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // RENDER JUDGE DASHBOARD
  if (role === "JUDGE") {
    const judgeStats = [
      { title: "Active Docket", value: cases.length, icon: FolderOpen, desc: "Cases assigned to court", primary: true },
      { title: "Trial Sessions", value: hearings.length, icon: Calendar, desc: "Upcoming scheduled hearings", primary: false },
      { title: "Decisions Pending", value: Math.max(cases.filter(c => c.status?.toUpperCase() === "HEARING").length, 1), icon: Scale, desc: "Matters requiring final orders", primary: false },
      { title: "Chamber Room", value: "Chamber 10C", icon: ShieldCheck, desc: "Branch chamber location", primary: false }
    ];

    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Judge Chambers
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your court trials, schedules, decisions, and judicial dockets.
          </p>
        </div>

        {renderStatsGrid(judgeStats)}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left panel - Active cases and Contact Admin */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Active Case Docket</CardTitle>
                <CardDescription className="text-xs text-slate-500">Cases assigned to your court branch</CardDescription>
              </CardHeader>
              <CardContent className="p-0 space-y-3 pt-2">
                {cases.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4">No cases assigned to your court.</p>
                ) : (
                  cases.map((c) => (
                    <div key={c.id} className="p-4 border border-slate-100 dark:border-zinc-900 dark:bg-zinc-950/10 rounded-xl flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">{c.title}</span>
                        <span className="text-[10px] text-slate-505 block mt-1">Client: {c.client?.full_name} • Type: {c.case_type}</span>
                      </div>
                      <Badge className="bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-500 border-none capitalize">{c.status}</Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <ContactAdminCard />
          </div>

          {/* Right panel - Progress Gauge and upcoming trials */}
          <div className="space-y-6">
            <CaseProgressGauge />

            <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Upcoming Trial Sessions</CardTitle>
                <CardDescription className="text-xs text-slate-500">Courtroom schedules</CardDescription>
              </CardHeader>
              <CardContent className="p-0 space-y-3 pt-2">
                {hearings.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4">No trials scheduled.</p>
                ) : (
                  hearings.map((h) => (
                    <div key={h.id} className="p-3 border border-slate-100 dark:border-zinc-900 rounded-xl text-xs">
                      <span className="font-bold text-slate-800 dark:text-slate-200 block truncate">{h.case_title}</span>
                      <span className="text-slate-500 block mt-1">{new Date(h.scheduled_date).toLocaleDateString()} • {h.courtroom}</span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // RENDER ADMIN DASHBOARD
  if (role === "ADMIN") {
    const adminStatsCards = [
      { title: "Total Users", value: adminStats?.total_users || systemUsers.length || "0", icon: Users, desc: "Clients, Lawyers, & Judges", primary: true },
      { title: "Total Cases", value: adminStats?.total_cases || cases.length || "0", icon: FolderOpen, desc: "Submitted legal matters", primary: false },
      { title: "Hearings Scheduled", value: adminStats?.total_hearings || "0", icon: Calendar, desc: "Court dates booked", primary: false },
      { title: "Platform Documents", value: adminStats?.total_documents || "0", icon: FileText, desc: "Evidence & files", primary: false }
    ];

    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            System Admin Console
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Oversee the Legal Case Management SaaS platform, update user roles, and assign case parties.
          </p>
        </div>

        {renderStatsGrid(adminStatsCards)}

        {/* User Management and Assignments */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* User Role Management */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <UserCheck className="w-5 h-5 text-teal-600" />
                  User Access Control
                </CardTitle>
                <CardDescription className="text-xs text-slate-500">Modify system roles (Admins capped at maximum of 2)</CardDescription>
              </CardHeader>
              <CardContent className="p-0 space-y-3 pt-2">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-zinc-900 text-slate-450 uppercase font-bold tracking-wider">
                        <th className="py-2.5">User Name</th>
                        <th className="py-2.5">Email</th>
                        <th className="py-2.5">Current Role</th>
                        <th className="py-2.5">Change Role</th>
                      </tr>
                    </thead>
                    <tbody>
                      {systemUsers.map((u) => (
                        <tr key={u.id} className="border-b border-slate-50 dark:border-zinc-950 text-slate-805">
                          <td className="py-3 font-bold text-slate-850 dark:text-slate-200">{u.full_name}</td>
                          <td className="py-3 text-slate-500 dark:text-slate-505">{u.email}</td>
                          <td className="py-3">
                            <Badge className="bg-teal-50 text-teal-705 border-none capitalize">{u.role.toLowerCase()}</Badge>
                          </td>
                          <td className="py-3">
                            <Select
                              defaultValue={u.role}
                              onValueChange={(val) => handleChangeRole(u.id, val)}
                            >
                              <SelectTrigger className="h-8 w-28 text-[10px] rounded-lg">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="bg-white dark:bg-zinc-955 border border-slate-200 rounded-lg text-[10px]">
                                <SelectItem value="CLIENT">Client</SelectItem>
                                <SelectItem value="LAWYER">Lawyer</SelectItem>
                                <SelectItem value="JUDGE">Judge</SelectItem>
                                <SelectItem value="ADMIN">Admin</SelectItem>
                              </SelectContent>
                            </Select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right column - Progress Gauge, Admin Inbox and Case Assignments */}
          <div className="space-y-6">
            <CaseProgressGauge />

            <AdminInboxList />

            <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-5 h-5 text-teal-600" />
                  Case Assignments
                </CardTitle>
                <CardDescription className="text-xs text-slate-500">Link Judges and Lawyers to filed cases</CardDescription>
              </CardHeader>
              <CardContent className="p-0 pt-4 space-y-4">
                {/* Select Case */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-550">Select Case</label>
                  <Select value={selectedCaseId} onValueChange={(val) => setSelectedCaseId(val || "")}>
                    <SelectTrigger className="bg-slate-50 border-slate-205 text-slate-900 text-xs rounded-xl">
                      <SelectValue placeholder="Choose case" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-slate-200 rounded-xl text-xs">
                      {cases.map((c) => (
                        <SelectItem key={c.id} value={c.id.toString()}>
                          #{c.id}: {c.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Assign Judge */}
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-555 block">Assign Judge</span>
                  <div className="flex gap-2">
                    <Select value={selectedJudgeId} onValueChange={(val) => setSelectedJudgeId(val || "")}>
                      <SelectTrigger className="bg-slate-50 border-slate-205 text-slate-900 text-xs rounded-xl flex-1">
                        <SelectValue placeholder="Choose judge" />
                      </SelectTrigger>
                      <SelectContent className="bg-white border-slate-200 rounded-xl text-xs">
                        {systemUsers.filter(u => u.role === "JUDGE").map((j) => (
                          <SelectItem key={j.id} value={j.id.toString()}>
                            {j.full_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button onClick={handleAssignJudge} className="bg-teal-650 hover:bg-teal-700 text-white rounded-xl text-xs px-3 font-semibold h-10">Assign</Button>
                  </div>
                </div>

                {/* Assign Lawyer */}
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-555 block">Assign Lawyer</span>
                  <div className="flex gap-2">
                    <Select value={selectedLawyerId} onValueChange={(val) => setSelectedLawyerId(val || "")}>
                      <SelectTrigger className="bg-slate-50 border-slate-205 text-slate-900 text-xs rounded-xl flex-1">
                        <SelectValue placeholder="Choose lawyer" />
                      </SelectTrigger>
                      <SelectContent className="bg-white border-slate-205 rounded-xl text-xs">
                        {systemUsers.filter(u => u.role === "LAWYER").map((l) => (
                          <SelectItem key={l.id} value={l.id.toString()}>
                            {l.full_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button onClick={handleAssignLawyers} className="bg-teal-650 hover:bg-teal-700 text-white rounded-xl text-xs px-3 font-semibold h-10">Assign</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <p>Please log in to view the dashboard.</p>
    </div>
  );
}
