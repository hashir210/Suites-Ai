"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  User,
  Plus,
  FolderOpen,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Loader2
} from "lucide-react";
import { useAuth } from "@/features/auth/auth-context";
import { apiRequest } from "@/lib/api";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

// Initial Mock Hearings
const initialHearings = [
  {
    id: "HRG-501",
    title: "Preliminary Status Conference",
    date: "2026-06-05",
    time: "11:00 AM",
    courtroom: "Courtroom 3B",
    location: "US District Court, Northern District",
    judge: "Judge Sarah Jenkins",
    caseId: "CASE-101",
    caseName: "Estate of Arthur Pendelton",
    participants: ["Jane Doe, Esq.", "Elizabeth Pendelton"],
    status: "Scheduled",
  },
  {
    id: "HRG-502",
    title: "Acme Corp vs. Wiley Motions Trial",
    date: "2026-06-15",
    time: "09:30 AM",
    courtroom: "Courtroom 10C",
    location: "US District Court, Northern District",
    judge: "Judge Helen Carter",
    caseId: "CASE-102",
    caseName: "Acme Corp vs. Wiley & Sons",
    participants: ["Jane Doe, Esq.", "Arthur Miller (Acme Rep)"],
    status: "Urgent",
  },
  {
    id: "HRG-503",
    title: "Evidentiary Probate Hearing",
    date: "2026-06-22",
    time: "02:00 PM",
    courtroom: "Probate Court Room A",
    location: "County Court House",
    judge: "Judge Thomas Vance",
    caseId: "CASE-101",
    caseName: "Estate of Arthur Pendelton",
    participants: ["Jane Doe, Esq.", "Elizabeth Pendelton"],
    status: "Tentative",
  },
  {
    id: "HRG-504",
    title: "IP Patent Dispute Scheduling Hearing",
    date: "2026-06-28",
    time: "10:00 AM",
    courtroom: "Chamber Room 12",
    location: "Federal Building",
    judge: "Judge Raymond Stark",
    caseId: "CASE-103",
    caseName: "Intellectual Property Patent Dispute",
    participants: ["Robert Vance, Esq.", "Tech Solutions Corp Rep"],
    status: "Scheduled",
  },
];

export default function HearingsListView() {
  const { user } = useAuth();
  const role = user?.role?.toUpperCase() || "CLIENT";

  const [hearings, setHearings] = useState<any[]>([]);
  const [cases, setCases] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCaseFilter, setSelectedCaseFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  // Create Hearing States
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [newCourt, setNewCourt] = useState("");
  const [linkedCaseId, setLinkedCaseId] = useState("");
  const [newNotes, setNewNotes] = useState("");

  // Reschedule Form States (Admin only)
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [rescheduleHearingId, setRescheduleHearingId] = useState<number | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [rescheduleCourt, setRescheduleCourt] = useState("");

  // Calendar navigation states
  const [currentMonth, setCurrentMonth] = useState("June 2026");

  const fetchHearings = async () => {
    setLoading(true);
    try {
      const data = await apiRequest("/hearings/");
      setHearings(data);
    } catch (err) {
      toast.error("Failed to load hearings docket.");
    } finally {
      setLoading(false);
    }
  };

  const fetchCases = async () => {
    try {
      const data = await apiRequest("/cases");
      setCases(data);
      if (data.length > 0) {
        setLinkedCaseId(data[0].id.toString());
      }
    } catch (err) {
      console.error("Failed to load cases", err);
    }
  };

  useEffect(() => {
    fetchHearings();
    fetchCases();
  }, []);

  const handleScheduleHearing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDate || !newTime || !newCourt || !linkedCaseId) {
      toast.error("Please fill in all required fields.");
      return;
    }

    try {
      const dateParts = newDate.split("-");
      let hours = 9;
      let minutes = 0;
      
      const timeMatch = newTime.match(/(\d+):(\d+)\s*(AM|PM)?/i);
      if (timeMatch) {
        hours = parseInt(timeMatch[1]);
        minutes = parseInt(timeMatch[2]);
        const ampm = timeMatch[3];
        if (ampm && ampm.toUpperCase() === "PM" && hours < 12) hours += 12;
        if (ampm && ampm.toUpperCase() === "AM" && hours === 12) hours = 0;
      }
      
      const scheduledDateTime = new Date(
        parseInt(dateParts[0]),
        parseInt(dateParts[1]) - 1,
        parseInt(dateParts[2]),
        hours,
        minutes
      ).toISOString();

      await apiRequest("/hearings/", {
        method: "POST",
        body: JSON.stringify({
          case_id: parseInt(linkedCaseId),
          scheduled_date: scheduledDateTime,
          courtroom: newCourt,
          notes: newNotes || newTitle || "Case Hearing",
        })
      });

      toast.success("Hearing scheduled successfully!");
      setScheduleOpen(false);
      setNewTitle("");
      setNewDate("");
      setNewTime("");
      setNewCourt("");
      setNewNotes("");
      fetchHearings();
    } catch (err: any) {
      toast.error(err.message || "Failed to schedule hearing.");
    }
  };

  const handleAdjournHearing = async (hearingId: number) => {
    try {
      await apiRequest(`/hearings/${hearingId}`, {
        method: "PUT",
        body: JSON.stringify({
          status: "ADJOURNED"
        })
      });
      toast.success("Hearing adjourned successfully!");
      fetchHearings();
    } catch (err: any) {
      toast.error(err.message || "Failed to adjourn hearing.");
    }
  };

  const handleRescheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleHearingId || !rescheduleDate || !rescheduleTime || !rescheduleCourt) {
      toast.error("Please fill in all fields.");
      return;
    }

    try {
      const dateParts = rescheduleDate.split("-");
      let hours = 9;
      let minutes = 0;
      
      const timeMatch = rescheduleTime.match(/(\d+):(\d+)\s*(AM|PM)?/i);
      if (timeMatch) {
        hours = parseInt(timeMatch[1]);
        minutes = parseInt(timeMatch[2]);
        const ampm = timeMatch[3];
        if (ampm && ampm.toUpperCase() === "PM" && hours < 12) hours += 12;
        if (ampm && ampm.toUpperCase() === "AM" && hours === 12) hours = 0;
      }
      
      const scheduledDateTime = new Date(
        parseInt(dateParts[0]),
        parseInt(dateParts[1]) - 1,
        parseInt(dateParts[2]),
        hours,
        minutes
      ).toISOString();

      await apiRequest(`/hearings/${rescheduleHearingId}`, {
        method: "PUT",
        body: JSON.stringify({
          scheduled_date: scheduledDateTime,
          courtroom: rescheduleCourt,
        })
      });

      toast.success("Hearing rescheduled successfully!");
      setRescheduleOpen(false);
      setRescheduleHearingId(null);
      setRescheduleDate("");
      setRescheduleTime("");
      setRescheduleCourt("");
      fetchHearings();
    } catch (err: any) {
      toast.error(err.message || "Failed to reschedule hearing.");
    }
  };

  const filteredHearings = hearings.filter((h) => {
    const matchesSearch =
      h.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      h.judge.toLowerCase().includes(searchTerm.toLowerCase()) ||
      h.caseName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCase = selectedCaseFilter === "all" || h.caseId === selectedCaseFilter;

    return matchesSearch && matchesCase;
  });

  const getStatusColor = (status: string) => {
    if (!status) return "bg-slate-50 text-slate-705 border-slate-100";
    const statusUpper = status.toUpperCase();
    switch (statusUpper) {
      case "SCHEDULED":
        return "bg-teal-50 text-teal-700 border-teal-100 dark:bg-teal-500/10 dark:text-teal-500 dark:border-teal-500/20";
      case "URGENT":
        return "bg-red-50 text-red-700 border-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20";
      case "ADJOURNED":
      case "CANCELLED":
        return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-zinc-800 dark:text-slate-300 dark:border-zinc-700";
      case "TENTATIVE":
        return "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-500/10 dark:text-amber-500 dark:border-amber-500/20";
      default:
        return "bg-slate-50 text-slate-700 border-slate-100 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20";
    }
  };

  const calendarDays = Array.from({ length: 35 }, (_, idx) => {
    const dayNum = idx; // 0-indexed offset (0 = Monday June 1)
    if (dayNum < 30) {
      const dateStr = `2026-06-${String(dayNum + 1).padStart(2, "0")}`;
      const dayHearings = hearings.filter((h) => {
        const d = new Date(h.scheduled_date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}` === dateStr;
      });
      return {
        day: dayNum + 1,
        dateString: dateStr,
        events: dayHearings,
        isCurrentMonth: true,
      };
    }
    // padding days (July 1, 2, etc.)
    return {
      day: dayNum - 29,
      dateString: `2026-07-${String(dayNum - 29).padStart(2, "0")}`,
      events: [],
      isCurrentMonth: false,
    };
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Title + Schedule */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Hearings Docket
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track courtroom schedules, trials, and case filing deadlines.
          </p>
        </div>

        {/* Schedule Hearing Dialog */}
        {role === "JUDGE" && (
          <Dialog open={scheduleOpen} onOpenChange={setScheduleOpen}>
            <DialogTrigger render={
              <Button className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-4 py-2.5 h-auto rounded-xl flex items-center gap-1.5 active:scale-95 transition-all shadow-sm">
                <Plus className="w-4 h-4 stroke-[2.5]" />
                Schedule Hearing
              </Button>
            } />
          <DialogContent className="sm:max-w-[480px] bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-800 dark:text-slate-200 rounded-2xl p-6 shadow-lg">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-teal-600 dark:text-teal-500" />
                Schedule Hearing Date
              </DialogTitle>
              <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs">
                Register a docket event, assign judges, and link to active case files.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleScheduleHearing} className="space-y-4 my-4">
              {/* Title */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Hearing Title *
                </label>
                <Input
                  type="text"
                  placeholder="e.g. Preliminary Injunction Docket"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl placeholder:text-slate-400 dark:placeholder:text-slate-600 focus-visible:ring-0 focus-visible:ring-offset-0"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Date */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Date *
                  </label>
                  <Input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl focus-visible:ring-0 focus-visible:ring-offset-0"
                    required
                  />
                </div>

                {/* Time */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Time *
                  </label>
                  <Input
                    type="text"
                    placeholder="e.g. 10:00 AM"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl placeholder:text-slate-400 dark:placeholder:text-slate-600 focus-visible:ring-0"
                    required
                  />
                </div>
              </div>

              {/* Courtroom */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Courtroom / Chamber *
                </label>
                <Input
                  type="text"
                  placeholder="Chamber Room 3B"
                  value={newCourt}
                  onChange={(e) => setNewCourt(e.target.value)}
                  className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl placeholder:text-slate-400 dark:placeholder:text-slate-600 focus-visible:ring-0"
                  required
                />
              </div>

              {/* Linked Case */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Link To Case
                </label>
                <Select value={linkedCaseId} onValueChange={(val) => setLinkedCaseId(val || "")}>
                  <SelectTrigger className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl focus:ring-0">
                    <SelectValue placeholder="Select case" />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-700 dark:text-slate-300 rounded-xl">
                    {cases.map((c) => (
                      <SelectItem key={c.id} value={c.id.toString()}>
                        #{c.id}: {c.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Notes */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Agenda Notes
                </label>
                <Textarea
                  placeholder="Outline the docket motion notes or hearing goals..."
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:ring-0 min-h-[70px] resize-none"
                />
              </div>

              <DialogFooter className="pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setScheduleOpen(false)}
                  className="border-slate-200 dark:border-zinc-900 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-zinc-900 dark:hover:text-white rounded-xl"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl"
                >
                  Schedule
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
        )}
      </div>

      {/* Main Grid: Calendar left, Agenda right */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Calendar Card (2 cols) */}
        <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 lg:col-span-2 flex flex-col shadow-sm">
          {/* Header */}
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-100 dark:border-zinc-900">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-teal-600 dark:text-teal-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">{currentMonth}</h2>
            </div>
            <div className="flex gap-1.5">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 border border-slate-200 dark:border-zinc-900 rounded-lg">
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 border border-slate-200 dark:border-zinc-900 rounded-lg">
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Day of Week Headers */}
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div>Sat</div>
            <div>Sun</div>
          </div>

          {/* June Calendar Grid */}
          <div className="grid grid-cols-7 gap-2 flex-1 min-h-[280px]">
            {calendarDays.map((cell, index) => {
              const hasEvents = cell.events.length > 0;
              return (
                <div
                  key={index}
                  className={`min-h-[50px] p-1.5 rounded-xl border flex flex-col justify-between transition-all ${
                    cell.isCurrentMonth
                      ? hasEvents
                        ? "bg-teal-50 border-teal-200/60 dark:bg-teal-500/10 dark:border-teal-500/20 hover:border-teal-350 dark:hover:border-teal-500/40"
                        : "bg-slate-50/50 border-slate-100 hover:border-slate-200 dark:bg-zinc-950/20 dark:border-zinc-900/60 dark:hover:border-zinc-800"
                      : "bg-transparent border-transparent text-slate-300 dark:text-slate-800"
                  }`}
                >
                  <span className={`text-xs font-bold ${cell.isCurrentMonth ? "text-slate-700 dark:text-slate-300" : "text-slate-300 dark:text-slate-700"}`}>
                    {cell.day}
                  </span>
                  {hasEvents && (
                    <div className="flex justify-end gap-0.5">
                      {cell.events.map((e, i) => (
                        <span
                          key={i}
                          className="w-1.5 h-1.5 rounded-full bg-teal-600 dark:bg-teal-500"
                          title={e.title}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {/* Agenda Pane (1 col) */}
        <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 flex flex-col h-full lg:h-[450px] shadow-sm">
          {/* Header */}
          <div className="pb-4 border-b border-slate-100 dark:border-zinc-900 shrink-0">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Upcoming Agenda</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">List of upcoming courtroom events</p>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto pr-1 space-y-3 mt-4">
            {filteredHearings.length > 0 ? (
              filteredHearings.map((hrg) => (
                <div
                  key={hrg.id}
                  className="p-3.5 border border-slate-100 bg-slate-50/50 dark:border-zinc-900 dark:bg-zinc-950/30 rounded-xl space-y-2 hover:border-slate-200 dark:hover:border-zinc-800 transition-colors"
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-1">
                      {hrg.title}
                    </span>
                    <Badge variant="outline" className={`text-[9px] font-semibold py-0.5 ${getStatusColor(hrg.status)}`}>
                      {hrg.status}
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{new Date(hrg.scheduled_date).toLocaleDateString()} • {new Date(hrg.scheduled_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{hrg.courtroom}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                      <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>Presiding: {hrg.judge?.full_name || "Honorable Judge"}</span>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-100 dark:border-zinc-950 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <Link
                        href={`/cases/${hrg.case_id}`}
                        className="text-[10px] text-teal-600 dark:text-teal-500 hover:text-teal-800 dark:hover:text-teal-300 font-semibold flex items-center gap-1"
                      >
                        <FolderOpen className="w-3 h-3" />
                        Case #{hrg.case_id}
                      </Link>
                    </div>
                    {role === "ADMIN" && hrg.status?.toUpperCase() !== "ADJOURNED" && (
                      <div className="pt-1 flex gap-2 w-full">
                        <Button
                          variant="outline"
                          onClick={() => {
                            setRescheduleHearingId(hrg.id);
                            const d = new Date(hrg.scheduled_date);
                            const year = d.getFullYear();
                            const month = String(d.getMonth() + 1).padStart(2, "0");
                            const day = String(d.getDate()).padStart(2, "0");
                            setRescheduleDate(`${year}-${month}-${day}`);
                            setRescheduleTime(d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }));
                            setRescheduleCourt(hrg.courtroom);
                            setRescheduleOpen(true);
                          }}
                          className="text-[10px] h-7 px-2 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 rounded-lg flex-1"
                        >
                          Reschedule
                        </Button>
                        <Button
                          className="text-[10px] h-7 px-2 bg-red-50 hover:bg-red-100 dark:bg-red-500/10 dark:hover:bg-red-500/20 text-red-600 border-none rounded-lg flex-1 font-bold"
                          onClick={() => handleAdjournHearing(hrg.id)}
                        >
                          Adjourn
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center gap-2 py-8 text-center text-slate-400 dark:text-slate-500">
                <AlertCircle className="w-8 h-8 text-slate-400 dark:text-slate-600" />
                <p className="font-semibold text-slate-500 dark:text-slate-400 text-xs">No hearings listed</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Reschedule Dialog (Admin only) */}
      <Dialog open={rescheduleOpen} onOpenChange={setRescheduleOpen}>
        <DialogContent className="sm:max-w-[480px] bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-800 dark:text-slate-200 rounded-2xl p-6 shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-teal-650 dark:text-teal-500" />
              Reschedule Trial Hearing
            </DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs">
              Change the scheduled date, time, or courtroom details for this trial event.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleRescheduleSubmit} className="space-y-4 my-4">
            <div className="grid grid-cols-2 gap-4">
              {/* Date */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  New Date *
                </label>
                <Input
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl focus-visible:ring-0"
                  required
                />
              </div>

              {/* Time */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  New Time *
                </label>
                <Input
                  type="text"
                  placeholder="e.g. 10:00 AM"
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl placeholder:text-slate-400 dark:placeholder:text-slate-600 focus-visible:ring-0"
                  required
                />
              </div>
            </div>

            {/* Courtroom */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                New Courtroom / Chamber *
              </label>
              <Input
                type="text"
                placeholder="Chamber Room 3B"
                value={rescheduleCourt}
                onChange={(e) => setRescheduleCourt(e.target.value)}
                className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl placeholder:text-slate-400 focus-visible:ring-0"
                required
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setRescheduleOpen(false);
                  setRescheduleHearingId(null);
                }}
                className="border-slate-200 dark:border-zinc-900 text-slate-500 hover:bg-slate-50 dark:hover:bg-zinc-900 rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl"
              >
                Save Trial Details
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
