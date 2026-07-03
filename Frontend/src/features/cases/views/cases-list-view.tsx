"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  MoreVertical,
  Eye,
  Edit2,
  Trash2,
  AlertCircle,
  Briefcase,
  User,
  Calendar
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/auth-context";
import { apiRequest } from "@/lib/api";

// Initial Mock Data
const initialCases = [
  {
    id: "CASE-101",
    title: "Estate of Arthur Pendelton",
    client: "Elizabeth Pendelton",
    lawyer: "Jane Doe, Esq.",
    type: "Probate & Estate",
    status: "In Progress",
    priority: "Medium",
    created: "2026-04-12",
  },
  {
    id: "CASE-102",
    title: "Acme Corp vs. Wiley & Sons",
    client: "Acme Corp",
    lawyer: "Jane Doe, Esq.",
    type: "Commercial Litigation",
    status: "Pre-Trial",
    priority: "High",
    created: "2026-04-20",
  },
  {
    id: "CASE-103",
    title: "Intellectual Property Patent Dispute",
    client: "Vance Tech Solutions",
    lawyer: "Robert Vance, Esq.",
    type: "Patent Law",
    status: "Appeals",
    priority: "High",
    created: "2026-05-01",
  },
  {
    id: "CASE-104",
    title: "Employment Discrimination Claim",
    client: "Marcus Henderson",
    lawyer: "Jane Doe, Esq.",
    type: "Employment Law",
    status: "Resolved",
    priority: "Low",
    created: "2026-03-15",
  },
  {
    id: "CASE-105",
    title: "Real Estate Property Dispute",
    client: "Oakridge Holdings",
    lawyer: "Sarah Jenkins, Esq.",
    type: "Property Law",
    status: "In Progress",
    priority: "Medium",
    created: "2026-05-10",
  },
];

export default function CasesListView() {
  const { user } = useAuth();
  const role = user?.role?.toUpperCase() || "CLIENT";

  const [cases, setCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  // Create Case Form States
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState("Civil");
  const [newPriority, setNewPriority] = useState("Medium");
  const [newDesc, setNewDesc] = useState("");
  const [clients, setClients] = useState<any[]>([]);
  const [lawyers, setLawyers] = useState<any[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [selectedLawyerId, setSelectedLawyerId] = useState<string>("");

  useEffect(() => {
    if (role === "ADMIN" && createOpen) {
      const fetchParties = async () => {
        try {
          const clientsData = await apiRequest("/admin/users?role=CLIENT");
          setClients(clientsData);
          const lawyersData = await apiRequest("/admin/users?role=LAWYER");
          setLawyers(lawyersData);
        } catch (err) {
          console.error("Failed to load clients/lawyers", err);
        }
      };
      fetchParties();
    }
  }, [role, createOpen]);

  const fetchCases = async () => {
    setLoading(true);
    try {
      const data = await apiRequest("/cases");
      setCases(data);
    } catch (err: any) {
      toast.error("Failed to load cases portfolio.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, []);

  const handleCreateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newType) {
      toast.error("Please fill out all required fields.");
      return;
    }

    if (role === "ADMIN" && !selectedClientId) {
      toast.error("Please select a client.");
      return;
    }

    try {
      const body: any = {
        title: newTitle,
        description: newDesc || "No description provided",
        case_type: newType,
        priority: newPriority.toUpperCase(),
      };

      if (role === "ADMIN") {
        body.client_id = parseInt(selectedClientId);
      }

      const created = await apiRequest("/cases/", {
        method: "POST",
        body: JSON.stringify(body),
      });

      // If Admin selected a lawyer, assign the lawyer
      if (role === "ADMIN" && selectedLawyerId) {
        try {
          await apiRequest(`/cases/${created.id}/assign-lawyers`, {
            method: "POST",
            body: JSON.stringify({
              lawyer_ids: [parseInt(selectedLawyerId)]
            })
          });
        } catch (assignErr) {
          console.error("Failed to assign lawyer after case creation", assignErr);
          toast.warning(`Case created, but assigning lawyer failed.`);
        }
      }

      toast.success(`Case #${created.id} created successfully!`);

      // Reset Form
      setNewTitle("");
      setNewType("Civil");
      setNewDesc("");
      setNewPriority("Medium");
      setSelectedClientId("");
      setSelectedLawyerId("");
      setCreateOpen(false);

      fetchCases();
    } catch (err: any) {
      toast.error(err.message || "Failed to create case.");
    }
  };

  const handleDeleteCase = (id: string) => {
    setCases(cases.filter((c) => c.id !== id));
    toast.success(`Case ${id} deleted successfully.`);
  };

  // Filters
  const filteredCases = cases.filter((c) => {
    const titleVal = c.title || "";
    const clientVal = c.client?.full_name || "";
    const idVal = c.id?.toString() || "";

    const matchesSearch =
      titleVal.toLowerCase().includes(searchTerm.toLowerCase()) ||
      clientVal.toLowerCase().includes(searchTerm.toLowerCase()) ||
      idVal.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "all" || c.status?.toUpperCase() === statusFilter.toUpperCase();
    const matchesPriority = priorityFilter === "all" || c.priority?.toUpperCase() === priorityFilter.toUpperCase();

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const getStatusColor = (status: string) => {
    if (!status) return "bg-slate-50 text-slate-700 border-slate-100";
    const statusUpper = status.toUpperCase();
    switch (statusUpper) {
      case "ACTIVE":
      case "IN PROGRESS":
        return "bg-teal-55 text-teal-700 border-teal-100 dark:bg-teal-500/10 dark:text-teal-500 dark:border-teal-500/20";
      case "SUBMITTED":
      case "PRE-TRIAL":
        return "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20";
      case "APPEALS":
        return "bg-indigo-50 text-indigo-700 border-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20";
      case "RESOLVED":
        return "bg-teal-55 text-teal-700 border-teal-100 dark:bg-teal-500/10 dark:text-teal-500 dark:border-teal-500/20";
      default:
        return "bg-slate-50 text-slate-700 border-slate-100 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20";
    }
  };

  const getPriorityColor = (priority: string) => {
    if (!priority) return "bg-slate-50 text-slate-750 border-slate-105";
    const priorityUpper = priority.toUpperCase();
    switch (priorityUpper) {
      case "HIGH":
      case "URGENT":
        return "bg-red-50 text-red-750 border-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20";
      case "MEDIUM":
        return "bg-amber-50 text-amber-705 border-amber-100 dark:bg-amber-555/10 dark:text-amber-400 dark:border-amber-500/20";
      case "LOW":
        return "bg-teal-50 text-teal-700 border-teal-100 dark:bg-teal-505/10 dark:text-teal-400 dark:border-teal-500/20";
      default:
        return "bg-slate-55 text-slate-705 border-slate-100 dark:bg-slate-505/10 dark:text-slate-400 dark:border-slate-500/20";
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title + Action Area */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Cases Portfolio
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage legal lawsuit records, briefs, and client allocations.
          </p>
        </div>

        {/* Dialog for creating a case (Only visible to Client or Admin) */}
        {(role === "CLIENT" || role === "ADMIN") && (
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger render={
              <Button className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-4 py-2.5 h-auto rounded-xl flex items-center gap-1.5 active:scale-95 transition-all shadow-sm">
                <Plus className="w-4 h-4 stroke-[2.5]" />
                New Case
              </Button>
            } />
            <DialogContent className="sm:max-w-[500px] bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-800 dark:text-slate-200 rounded-2xl p-6">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-teal-650 dark:text-teal-500" />
                  Initialize Legal Case
                </DialogTitle>
                <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs">
                  Provide basic lawsuit details, priority, and assign participants.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleCreateCase} className="space-y-4 my-4">
                {/* Title */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Case Title *
                  </label>
                  <Input
                    type="text"
                    placeholder="e.g. Acme Corp Fair-Use Claim"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl placeholder:text-slate-400 dark:placeholder:text-slate-650 focus-visible:ring-0 focus-visible:ring-offset-0"
                    required
                  />
                </div>

                {/* Client Name (Admin only) */}
                {role === "ADMIN" && (
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Client Name *
                    </label>
                    <Select value={selectedClientId} onValueChange={(val) => setSelectedClientId(val || "")}>
                      <SelectTrigger className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl focus:ring-0">
                        <SelectValue placeholder="Select Client" />
                      </SelectTrigger>
                      <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-700 dark:text-slate-300 rounded-xl">
                        {clients.map((c) => (
                          <SelectItem key={c.id} value={c.id.toString()}>{c.full_name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  {/* Case Type Dropdown */}
                  <div className="space-y-1.5 col-span-2">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Case Type *
                    </label>
                    <Select value={newType} onValueChange={(val) => setNewType(val || "Civil")}>
                      <SelectTrigger className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl focus:ring-0">
                        <SelectValue placeholder="Select Case Type" />
                      </SelectTrigger>
                      <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-700 dark:text-slate-300 rounded-xl">
                        <SelectItem value="Civil">Civil</SelectItem>
                        <SelectItem value="Corporate">Corporate</SelectItem>
                        <SelectItem value="Criminal">Criminal</SelectItem>
                        <SelectItem value="Probate">Probate</SelectItem>
                        <SelectItem value="Family">Family</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Priority and Assigned Lawyer fields */}
                  {role === "ADMIN" ? (
                    <>
                      <div className="space-y-1.5 col-span-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Assigned Lawyer
                        </label>
                        <Select value={selectedLawyerId} onValueChange={(val) => setSelectedLawyerId(val || "")}>
                          <SelectTrigger className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl focus:ring-0">
                            <SelectValue placeholder="Assign Lawyer" />
                          </SelectTrigger>
                          <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-700 dark:text-slate-300 rounded-xl">
                            {lawyers.map((l) => (
                              <SelectItem key={l.id} value={l.id.toString()}>{l.full_name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5 col-span-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Priority
                        </label>
                        <Select value={newPriority} onValueChange={(val) => setNewPriority(val || "Medium")}>
                          <SelectTrigger className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl focus:ring-0">
                            <SelectValue placeholder="Select priority" />
                          </SelectTrigger>
                          <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-700 dark:text-slate-300 rounded-xl">
                            <SelectItem value="Low">Low</SelectItem>
                            <SelectItem value="Medium">Medium</SelectItem>
                            <SelectItem value="High">High</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-1.5 col-span-2">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Priority
                      </label>
                      <Select value={newPriority} onValueChange={(val) => setNewPriority(val || "Medium")}>
                        <SelectTrigger className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl focus:ring-0">
                          <SelectValue placeholder="Select priority" />
                        </SelectTrigger>
                        <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-700 dark:text-slate-300 rounded-xl">
                          <SelectItem value="Low">Low</SelectItem>
                          <SelectItem value="Medium">Medium</SelectItem>
                          <SelectItem value="High">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Case Description
                  </label>
                  <Textarea
                    placeholder="Outline the case details, goals, and critical notes here..."
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:ring-0 focus:ring-offset-0 min-h-[90px] resize-none"
                  />
                </div>

                <DialogFooter className="pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setCreateOpen(false)}
                    className="border-slate-200 dark:border-zinc-900 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-zinc-900 dark:hover:text-white rounded-xl"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl"
                  >
                    Create Case
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Filter Options */}
      <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-4 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Search */}
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-555" />
            <Input
              type="text"
              placeholder="Search by Case ID, title, or client..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 bg-slate-55/50 border-slate-205 focus:border-teal-505 text-slate-900 dark:bg-zinc-950/50 dark:border-zinc-900 dark:text-white rounded-xl text-sm focus-visible:ring-0 focus-visible:ring-offset-0"
            />
          </div>

          {/* Filters Selects */}
          <div className="flex w-full md:w-auto gap-3 items-center justify-end">
            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium whitespace-nowrap">Status:</span>
              <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val || "all")}>
                <SelectTrigger className="w-[130px] bg-slate-50/50 border-slate-205 text-slate-700 dark:bg-zinc-950/50 dark:border-zinc-900 dark:text-slate-300 rounded-xl text-xs focus:ring-0 h-9">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-205 dark:border-zinc-900 text-slate-750 dark:text-slate-300 rounded-xl text-xs">
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="Pre-Trial">Pre-Trial</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Appeals">Appeals</SelectItem>
                  <SelectItem value="Resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Priority Filter */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium whitespace-nowrap">Priority:</span>
              <Select value={priorityFilter} onValueChange={(val) => setPriorityFilter(val || "all")}>
                <SelectTrigger className="w-[120px] bg-slate-50/50 border-slate-205 text-slate-700 dark:bg-zinc-950/50 dark:border-zinc-900 dark:text-slate-300 rounded-xl text-xs focus:ring-0 h-9">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-205 dark:border-zinc-900 text-slate-750 dark:text-slate-300 rounded-xl text-xs">
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </Card>

      {/* Case Database Table */}
      <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-zinc-900 bg-slate-50/70 dark:bg-zinc-950/50">
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Case ID</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Title</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Client</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Assigned Counsel</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Status</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Priority</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Created Date</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-550 dark:text-slate-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-900">
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-teal-650" />
                      <p className="text-xs text-slate-400 mt-1">Loading cases...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredCases.length > 0 ? (
                filteredCases.map((c) => {
                  const assignedCounsel = c.lawyer_assignments && c.lawyer_assignments.length > 0
                    ? c.lawyer_assignments[0].lawyer.full_name
                    : "Not Assigned";
                  return (
                    <tr
                      key={c.id}
                      className="hover:bg-slate-50 dark:hover:bg-zinc-900/20 transition-colors group text-slate-700 dark:text-slate-300"
                    >
                      <td className="p-4 font-bold text-slate-900 dark:text-slate-200">#{c.id}</td>
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-800 dark:text-slate-100 group-hover:text-teal-600 dark:group-hover:text-teal-500 transition-colors">
                            {c.title}
                          </span>
                          <span className="text-xs text-slate-400 dark:text-slate-500">{c.case_type}</span>
                        </div>
                      </td>
                      <td className="p-4">{c.client?.full_name || "Unknown"}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 dark:bg-zinc-800 dark:border-zinc-700 flex items-center justify-center text-[10px] font-bold text-slate-700 dark:text-slate-300 shrink-0">
                            {assignedCounsel.charAt(0)}
                          </div>
                          <span className="truncate">{assignedCounsel}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge variant="outline" className={`text-xs font-semibold py-0.5 px-2 rounded-full ${getStatusColor(c.status)}`}>
                          {c.status}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <Badge variant="outline" className={`text-xs font-semibold py-0.5 px-2 rounded-full ${getPriorityColor(c.priority)}`}>
                          {c.priority}
                        </Badge>
                      </td>
                      <td className="p-4 text-slate-450 dark:text-slate-500">
                        {c.created_at ? new Date(c.created_at).toLocaleDateString() : "Pending"}
                      </td>
                      <td className="p-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger render={
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-650 dark:text-slate-500 dark:hover:text-slate-200 rounded-lg">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          } />
                          <DropdownMenuContent align="end" className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-700 dark:text-slate-300 rounded-xl w-32 p-1 shadow-md">
                            <DropdownMenuItem className="hover:bg-slate-50 focus:bg-slate-50 dark:hover:bg-zinc-900 dark:focus:bg-zinc-900 rounded-lg cursor-pointer">
                              <Link href={`/cases/${c.id}`} className="flex items-center gap-2 w-full text-xs">
                                <Eye className="w-3.5 h-3.5" /> View Details
                              </Link>
                            </DropdownMenuItem>
                            {role === "ADMIN" && (
                              <DropdownMenuItem className="hover:bg-slate-50 focus:bg-slate-50 dark:hover:bg-zinc-900 dark:focus:bg-zinc-900 rounded-lg cursor-pointer">
                                <Link href={`/cases/${c.id}/edit`} className="flex items-center gap-2 w-full text-xs">
                                  <Edit2 className="w-3.5 h-3.5" /> Edit Case
                                </Link>
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-500">
                    <div className="flex flex-col items-center gap-2">
                      <AlertCircle className="w-8 h-8 text-slate-400 dark:text-slate-650" />
                      <p className="font-semibold text-slate-500 dark:text-slate-400 text-sm">No cases found</p>
                      <p className="text-xs text-slate-400 dark:text-slate-500">Try modifying your filters or search keywords</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
