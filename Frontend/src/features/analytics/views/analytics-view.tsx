"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/auth-context";
import {
  BarChart3,
  Award,
  AlertTriangle,
  FolderOpen,
  Filter
} from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

// Mock Analytics Data
const monthlyTrendData = [
  { month: "Jan", opened: 4, resolved: 3 },
  { month: "Feb", opened: 7, resolved: 5 },
  { month: "Mar", opened: 5, resolved: 6 },
  { month: "Apr", opened: 10, resolved: 8 },
  { month: "May", opened: 12, resolved: 9 },
  { month: "Jun", opened: 15, resolved: 11 },
];

const lawyerWorkloadData = [
  { name: "Jane Doe", active: 12, resolved: 14 },
  { name: "Robert Vance", active: 8, resolved: 9 },
  { name: "Sarah Jenkins", active: 5, resolved: 8 },
  { name: "Harry Ross", active: 3, resolved: 4 },
];

const resolutionRateData = [
  { name: "Resolved", value: 35, color: "#0d9488" }, // Teal 600
  { name: "In Progress", value: 20, color: "#0891b2" }, // Cyan 600
  { name: "Pre-Trial", value: 10, color: "#d97706" }, // Amber 600
  { name: "Appeals", value: 5, color: "#dc2626" }, // Red 600
];

const hearingTrendsData = [
  { month: "Jan", hearings: 10 },
  { month: "Feb", hearings: 15 },
  { month: "Mar", hearings: 12 },
  { month: "Apr", hearings: 22 },
  { month: "May", hearings: 28 },
  { month: "Jun", hearings: 30 },
];

const lawyerLeaderboard = [
  { name: "Jane Doe, Esq.", active: 12, resolved: 14, rate: "92%", avgDays: 45 },
  { name: "Robert Vance, Esq.", active: 8, resolved: 9, rate: "88%", avgDays: 52 },
  { name: "Sarah Jenkins, Esq.", active: 5, resolved: 8, rate: "85%", avgDays: 60 },
  { name: "Harry Ross, Esq.", active: 3, resolved: 4, rate: "80%", avgDays: 70 },
];

const overdueCases = [
  { id: "CASE-082", title: "Smith Land Dispute", daysLate: 24, owner: "Jane Doe, Esq.", status: "In Progress" },
  { id: "CASE-091", title: "Acme Patent Review", daysLate: 12, owner: "Robert Vance, Esq.", status: "Pre-Trial" },
  { id: "CASE-095", title: "Vance Estate Probate", daysLate: 8, owner: "Sarah Jenkins, Esq.", status: "In Progress" },
];

// Recharts theme-aware Custom Tooltip
const CustomChartTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-zinc-950 border border-slate-205 dark:border-zinc-900 p-3 rounded-xl text-xs font-semibold text-slate-850 dark:text-slate-200 shadow-md">
        <p className="font-bold text-slate-900 dark:text-white mb-1">
          {payload[0].name || payload[0].payload.month || payload[0].payload.name}
        </p>
        <div className="space-y-0.5">
          {payload.map((item: any, idx: number) => (
            <p key={idx} style={{ color: item.color || item.fill }}>
              {item.name}: <span className="font-bold">{item.value}</span>
            </p>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export default function AnalyticsView() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role?.toUpperCase() !== "ADMIN") {
      router.replace("/dashboard");
    }
  }, [user, router]);

  const [timeRange, setTimeRange] = useState("6m");
  const [selectedLawyer, setSelectedLawyer] = useState("all");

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
            Analytics Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Analyze case volumes, attorney workloads, resolution metrics, and schedule trends.
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-teal-655 dark:text-teal-500" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Filters</span>
          </div>

          <div className="flex flex-wrap gap-4 items-center justify-end w-full sm:w-auto">
            {/* Time range */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-505">Range:</span>
              <Select value={timeRange} onValueChange={(val) => setTimeRange(val || "6m")}>
                <SelectTrigger className="w-[120px] bg-slate-50/50 border-slate-200 text-slate-700 dark:bg-zinc-950/50 dark:border-zinc-900 dark:text-slate-300 rounded-xl text-xs focus:ring-0 h-9">
                  <SelectValue placeholder="Range" />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-705 dark:text-slate-300 rounded-xl text-xs">
                  <SelectItem value="30d">Last 30 Days</SelectItem>
                  <SelectItem value="6m">Last 6 Months</SelectItem>
                  <SelectItem value="1y">Last Year</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Counsel focus */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Counsel:</span>
              <Select value={selectedLawyer} onValueChange={(val) => setSelectedLawyer(val || "all")}>
                <SelectTrigger className="w-[140px] bg-slate-50/50 border-slate-200 text-slate-705 dark:bg-zinc-950/50 dark:border-zinc-900 dark:text-slate-300 rounded-xl text-xs focus:ring-0 h-9">
                  <SelectValue placeholder="Counsel" />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-202 dark:border-zinc-900 text-slate-705 dark:text-slate-300 rounded-xl text-xs">
                  <SelectItem value="all">All Counsel</SelectItem>
                  <SelectItem value="jane">Jane Doe, Esq.</SelectItem>
                  <SelectItem value="robert">Robert Vance, Esq.</SelectItem>
                  <SelectItem value="sarah">Sarah Jenkins, Esq.</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </Card>

      {/* Row 1: Charts (Monthly Trend, Lawyer Workload) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Monthly Trend */}
        <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
          <CardHeader className="p-0 pb-4">
            <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Monthly Case Velocity</CardTitle>
            <CardDescription className="text-xs text-slate-555 dark:text-slate-400">Opened cases vs resolved cases monthly trend</CardDescription>
          </CardHeader>
          <div className="h-[250px] w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorOpened" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0891b2" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#0891b2" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomChartTooltip />} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
                <Area type="monotone" name="Cases Opened" dataKey="opened" stroke="#0891b2" strokeWidth={2} fillOpacity={1} fill="url(#colorOpened)" />
                <Area type="monotone" name="Cases Resolved" dataKey="resolved" stroke="#0d9488" strokeWidth={2} fillOpacity={1} fill="url(#colorResolved)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Lawyer Workload */}
        <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
          <CardHeader className="p-0 pb-4">
            <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Counsel Workloads</CardTitle>
            <CardDescription className="text-xs text-slate-555 dark:text-slate-400">Total active cases vs resolved cases per lawyer</CardDescription>
          </CardHeader>
          <div className="h-[250px] w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={lawyerWorkloadData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomChartTooltip />} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
                <Bar name="Active Cases" dataKey="active" fill="#0891b2" radius={[4, 4, 0, 0]} />
                <Bar name="Resolved Cases" dataKey="resolved" fill="#0d9488" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Row 2: Resolution Rates and Hearings Trend */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Resolution Rate (Pie Chart) */}
        <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 flex flex-col justify-between shadow-sm">
          <CardHeader className="p-0 pb-4">
            <CardTitle className="text-base font-bold text-slate-900 dark:text-white">General Resolution Rate</CardTitle>
            <CardDescription className="text-xs text-slate-555 dark:text-slate-400">Distribution ratio of lawsuit statuses</CardDescription>
          </CardHeader>
          <div className="h-[200px] w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={resolutionRateData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {resolutionRateData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white">70</span>
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Total Portfolio</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-4 border-t border-slate-100 dark:border-zinc-900 text-xs">
            {resolutionRateData.map((item, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-slate-600 dark:text-slate-400 truncate">{item.name}: {item.value}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Hearings Trends (Bar Chart) */}
        <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 lg:col-span-2 shadow-sm">
          <CardHeader className="p-0 pb-4">
            <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Hearings Calendar Volume</CardTitle>
            <CardDescription className="text-xs text-slate-555 dark:text-slate-400">Total trials and status conferences held monthly</CardDescription>
          </CardHeader>
          <div className="h-[220px] w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hearingTrendsData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomChartTooltip />} />
                <Bar name="Hearings Conducted" dataKey="hearings" fill="#0d9488" radius={[4, 4, 0, 0]}>
                  {hearingTrendsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 4 || index === 5 ? "#0891b2" : "#0d9488"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Row 3: Leaderboard & Backlogs */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Lawyers Leaderboard */}
        <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 overflow-hidden shadow-sm">
          <CardHeader className="p-0 pb-4 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-teal-655 dark:text-teal-500" />
              <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Counsel Leaderboard</CardTitle>
            </div>
            <Badge variant="outline" className="bg-teal-50 text-teal-705 border-teal-100 dark:bg-teal-500/10 dark:text-teal-500 dark:border-teal-500/20 text-[10px]">
              Q2 Performance
            </Badge>
          </CardHeader>
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-105 dark:border-zinc-900 bg-slate-50/50 dark:bg-zinc-950/20">
                  <th className="p-3 font-bold uppercase text-slate-505">Lawyer</th>
                  <th className="p-3 font-bold uppercase text-slate-500 text-center">Active</th>
                  <th className="p-3 font-bold uppercase text-slate-500 text-center">Resolved</th>
                  <th className="p-3 font-bold uppercase text-slate-505 text-center">Success Rate</th>
                  <th className="p-3 font-bold uppercase text-slate-500 text-right">Avg Days</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-900/40 text-slate-700 dark:text-slate-300">
                {lawyerLeaderboard.map((lawyer, i) => (
                  <tr key={i} className="hover:bg-slate-50 dark:hover:bg-zinc-900/10 transition-colors">
                    <td className="p-3 font-semibold text-slate-850 dark:text-slate-200">{lawyer.name}</td>
                    <td className="p-3 text-center text-slate-600 dark:text-slate-350">{lawyer.active}</td>
                    <td className="p-3 text-center text-slate-600 dark:text-slate-355">{lawyer.resolved}</td>
                    <td className="p-3 text-center text-teal-650 dark:text-teal-505 font-bold">{lawyer.rate}</td>
                    <td className="p-3 text-right text-slate-500">{lawyer.avgDays} Days</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Backlog / Overdue Cases */}
        <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 overflow-hidden shadow-sm">
          <CardHeader className="p-0 pb-4 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500 dark:text-red-400 animate-pulse" />
              <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Overdue File Backlogs</CardTitle>
            </div>
            <span className="text-[10px] text-slate-450 dark:text-slate-500 font-bold uppercase tracking-wider">Requires Action</span>
          </CardHeader>
          <div className="space-y-3">
            {overdueCases.map((c, i) => (
              <div
                key={i}
                className="p-3 border border-red-100 bg-red-50/50 dark:border-red-500/10 dark:bg-red-950/5 rounded-xl flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-50 border border-red-100 text-red-700 dark:bg-red-500/10 dark:border-red-500/20 dark:text-red-400 rounded-lg shrink-0">
                    <FolderOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-200 block truncate">{c.title}</span>
                    <span className="text-[10px] text-slate-500 block">Owner: {c.owner} • {c.id}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-bold text-red-700 dark:text-red-400 block">{c.daysLate} Days Overdue</span>
                  <Badge variant="outline" className="text-[8px] mt-1 scale-90 border-red-100 bg-red-50 text-red-750 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400 uppercase tracking-wide">
                    {c.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
