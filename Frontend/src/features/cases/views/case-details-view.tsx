"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  FileText,
  Clock,
  User,
  ShieldAlert,
  Brain,
  Paperclip,
  CheckCircle,
  Plus,
  Send,
  Download,
  AlertTriangle,
  History,
  Scale,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/auth-context";
import { apiRequest } from "@/lib/api";

interface CaseDetailsViewProps {
  caseId: string;
}

export default function CaseDetailsView({ caseId }: CaseDetailsViewProps) {
  const router = useRouter();
  const { user } = useAuth();
  const role = user?.role?.toUpperCase() || "CLIENT";

  const [caseData, setCaseData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState<any[]>([]);
  const [hearings, setHearings] = useState<any[]>([]);
  
  // For AI Case Summary
  const [aiSummary, setAiSummary] = useState<string>("");
  const [generatingSummary, setGeneratingSummary] = useState(false);
  const [aiEntities, setAiEntities] = useState<any[]>([]);
  const [aiRisks, setAiRisks] = useState<any[]>([]);
  const [loadingEntities, setLoadingEntities] = useState(false);
  const [loadingRisks, setLoadingRisks] = useState(false);

  // Pass Verdict States
  const [verdictOpen, setVerdictOpen] = useState(false);
  const [verdictNotes, setVerdictNotes] = useState("");
  const [verdictFile, setVerdictFile] = useState<File | null>(null);
  const [isSubmittingVerdict, setIsSubmittingVerdict] = useState(false);

  // States
  const [notes, setNotes] = useState([
    {
      id: 1,
      author: "Jane Doe, Esq.",
      date: "2026-05-24 10:15 AM",
      content: "Reviewed deposition transcripts. Strong backing on breach of contract clauses. We need to prepare the summary judgment motion.",
    },
    {
      id: 2,
      author: "Jane Doe, Esq.",
      date: "2026-05-20 02:30 PM",
      content: "Met with Elizabeth regarding Probate filing. Added missing property tax deeds under documents list.",
    },
  ]);
  const [newNote, setNewNote] = useState("");

  const fetchCaseDetails = async () => {
    setLoading(true);
    try {
      const data = await apiRequest(`/cases/${caseId}`);
      setCaseData(data);

      try {
        const docs = await apiRequest(`/documents/case/${caseId}`);
        setDocuments(docs);
      } catch (err) {
        console.error("Failed to load documents:", err);
      }

      try {
        const allHearings = await apiRequest("/hearings");
        const caseHearings = allHearings.filter((h: any) => h.case_id.toString() === caseId.toString());
        setHearings(caseHearings);
      } catch (err) {
        console.error("Failed to load hearings:", err);
      }
    } catch (err: any) {
      toast.error("Failed to load case details.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePassVerdictSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verdictFile) {
      toast.error("Please select a verdict document file.");
      return;
    }
    if (!verdictNotes.trim()) {
      toast.error("Please enter verdict notes.");
      return;
    }

    setIsSubmittingVerdict(true);
    try {
      // 1. Upload verdict document
      const formData = new FormData();
      formData.append("file", verdictFile);
      formData.append("case_id", caseId);
      formData.append("document_type", "VERDICT");
      formData.append("visibility", "PUBLIC_TO_CASE");
      formData.append("description", verdictNotes);

      await apiRequest("/documents/", {
        method: "POST",
        body: formData,
      });

      // 2. Update case status to RESOLVED
      await apiRequest(`/cases/${caseId}`, {
        method: "PUT",
        body: JSON.stringify({
          status: "RESOLVED",
        }),
      });

      toast.success("Verdict submitted and case marked as RESOLVED!");
      setVerdictOpen(false);
      setVerdictNotes("");
      setVerdictFile(null);
      
      // Reload case details
      fetchCaseDetails();
    } catch (err: any) {
      toast.error(err.message || "Failed to submit verdict.");
    } finally {
      setIsSubmittingVerdict(false);
    }
  };

  useEffect(() => {
    fetchCaseDetails();
  }, [caseId]);

  const handleGenerateSummary = async () => {
    setGeneratingSummary(true);
    setLoadingEntities(true);
    setLoadingRisks(true);
    try {
      const [summaryRes, entitiesRes, risksRes] = await Promise.all([
        apiRequest("/ai/case-summary", {
          method: "POST",
          body: JSON.stringify({ case_id: parseInt(caseId) }),
        }),
        apiRequest("/ai/case-entities", {
          method: "POST",
          body: JSON.stringify({ case_id: parseInt(caseId) }),
        }),
        apiRequest("/ai/case-risks", {
          method: "POST",
          body: JSON.stringify({ case_id: parseInt(caseId) }),
        })
      ]);
      setAiSummary(summaryRes.summary);
      setAiEntities(entitiesRes.entities || []);
      setAiRisks(risksRes.risks || []);
      toast.success("AI case analysis complete!");
    } catch (err: any) {
      toast.error(err.message || "Failed to generate AI analysis.");
    } finally {
      setGeneratingSummary(false);
      setLoadingEntities(false);
      setLoadingRisks(false);
    }
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    const note = {
      id: notes.length + 1,
      author: user?.full_name || "Jane Doe, Esq.",
      date: new Date().toISOString().replace("T", " ").substring(0, 16),
      content: newNote,
    };

    setNotes([note, ...notes]);
    setNewNote("");
    toast.success("Note added successfully.");
  };

  const getStatusColor = (status: string) => {
    if (!status) return "bg-slate-50 text-slate-700 border-slate-100";
    const statusUpper = status.toUpperCase();
    switch (statusUpper) {
      case "ACTIVE":
      case "IN PROGRESS":
        return "bg-teal-50 text-teal-700 border-teal-100 dark:bg-teal-500/10 dark:text-teal-500 dark:border-teal-500/20";
      case "SUBMITTED":
      case "PRE-TRIAL":
        return "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20";
      case "APPEALS":
        return "bg-indigo-50 text-indigo-700 border-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20";
      case "RESOLVED":
        return "bg-teal-50 text-teal-700 border-teal-100 dark:bg-teal-500/10 dark:text-teal-500 dark:border-teal-500/20";
      default:
        return "bg-slate-50 text-slate-700 border-slate-100 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20";
    }
  };

  const getPriorityColor = (priority: string) => {
    if (!priority) return "bg-slate-50 text-slate-700 border-slate-100";
    const priorityUpper = priority.toUpperCase();
    switch (priorityUpper) {
      case "HIGH":
      case "URGENT":
        return "bg-red-50 text-red-700 border-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20";
      case "MEDIUM":
        return "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20";
      case "LOW":
        return "bg-teal-50 text-teal-700 border-teal-100 dark:bg-teal-500/10 dark:text-teal-400 dark:border-teal-500/20";
      default:
        return "bg-slate-50 text-slate-700 border-slate-100 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20";
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600" />
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="flex flex-col gap-6 items-center py-12">
        <AlertTriangle className="w-12 h-12 text-red-500" />
        <h2 className="text-xl font-bold">Case details not found</h2>
        <Link href="/cases" className="text-teal-600 hover:underline">Back to Cases</Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Back to list link */}
      <div>
        <Link
          href="/cases"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Cases Portfolio
        </Link>
      </div>

      {/* Case Header Card */}
      <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                #{caseData.id}
              </span>
              <Badge variant="outline" className={`text-xs py-0.5 rounded-full ${getStatusColor(caseData.status)}`}>
                {caseData.status}
              </Badge>
              <Badge variant="outline" className={`text-xs py-0.5 rounded-full ${getPriorityColor(caseData.priority)}`}>
                {caseData.priority} Priority
              </Badge>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight sm:text-3xl">
              {caseData.title}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {caseData.case_type} • {caseData.court || "US District Court, Northern District"}
            </p>
          </div>
          <div className="flex gap-2">
            {role === "ADMIN" && (
              <Button
                variant="outline"
                className="border-slate-200 dark:border-zinc-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-zinc-900 rounded-xl text-xs font-semibold px-4 py-2.5 h-auto transition-colors"
              >
                Edit Case
              </Button>
            )}
            {role === "JUDGE" && caseData.assigned_judge_id === user?.id && caseData.status !== "RESOLVED" && caseData.status !== "CLOSED" && (
              <Dialog open={verdictOpen} onOpenChange={setVerdictOpen}>
                <DialogTrigger render={
                  <Button className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs px-4 py-2.5 h-auto flex items-center gap-1.5 shadow-sm active:scale-95 transition-all">
                    <Scale className="w-4 h-4" />
                    Pass Verdict
                  </Button>
                } />
                <DialogContent className="sm:max-w-[480px] bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-800 dark:text-slate-200 rounded-2xl p-6 shadow-lg">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Scale className="w-5 h-5 text-teal-600 dark:text-teal-500" />
                      Pass Case Verdict
                    </DialogTitle>
                    <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs">
                      Submit your final decision/verdict document. This will mark the case as RESOLVED and publish the verdict to all parties.
                    </DialogDescription>
                  </DialogHeader>

                  <form onSubmit={handlePassVerdictSubmit} className="space-y-4 my-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Verdict Notes / Description *
                      </label>
                      <Textarea
                        placeholder="Type summary explanation of the verdict..."
                        value={verdictNotes}
                        onChange={(e) => setVerdictNotes(e.target.value)}
                        className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:ring-0 focus:ring-offset-0 min-h-[90px] resize-none"
                        required
                        disabled={isSubmittingVerdict}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Verdict Document File *
                      </label>
                      <Input
                        type="file"
                        onChange={(e) => {
                          if (e.target.files && e.target.files.length > 0) {
                            setVerdictFile(e.target.files[0]);
                          }
                        }}
                        className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl text-xs"
                        required
                        disabled={isSubmittingVerdict}
                      />
                      <span className="text-[10px] text-slate-400">Supports PDF, DOCX, TXT, or images up to 50MB</span>
                    </div>

                    <DialogFooter className="pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setVerdictOpen(false)}
                        className="border-slate-200 dark:border-zinc-900 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-zinc-900 dark:hover:text-white rounded-xl"
                        disabled={isSubmittingVerdict}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl"
                        disabled={isSubmittingVerdict}
                      >
                        {isSubmittingVerdict ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5 text-white" />
                            Submitting...
                          </>
                        ) : (
                          "Submit Verdict"
                        )}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>
      </Card>

      {/* Case Detailed Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="bg-slate-100/80 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 p-1 rounded-2xl w-full grid grid-cols-3 sm:grid-cols-6 h-auto text-slate-600 dark:text-slate-400">
          <TabsTrigger value="overview" className="text-xs py-2 rounded-xl focus:bg-white focus:text-slate-900 dark:focus:bg-zinc-900 dark:focus:text-white data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-900 data-[state=active]:text-teal-600 dark:data-[state=active]:text-teal-500 font-semibold cursor-pointer">
            Overview
          </TabsTrigger>
          <TabsTrigger value="timeline" className="text-xs py-2 rounded-xl focus:bg-white focus:text-slate-900 dark:focus:bg-zinc-900 dark:focus:text-white data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-900 data-[state=active]:text-teal-600 dark:data-[state=active]:text-teal-500 font-semibold cursor-pointer">
            Timeline
          </TabsTrigger>
          <TabsTrigger value="documents" className="text-xs py-2 rounded-xl focus:bg-white focus:text-slate-900 dark:focus:bg-zinc-900 dark:focus:text-white data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-900 data-[state=active]:text-teal-600 dark:data-[state=active]:text-teal-500 font-semibold cursor-pointer">
            Documents
          </TabsTrigger>
          <TabsTrigger value="hearings" className="text-xs py-2 rounded-xl focus:bg-white focus:text-slate-900 dark:focus:bg-zinc-900 dark:focus:text-white data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-900 data-[state=active]:text-teal-600 dark:data-[state=active]:text-teal-500 font-semibold cursor-pointer">
            Hearings
          </TabsTrigger>
          <TabsTrigger value="notes" className="text-xs py-2 rounded-xl focus:bg-white focus:text-slate-900 dark:focus:bg-zinc-900 dark:focus:text-white data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-900 data-[state=active]:text-teal-600 dark:data-[state=active]:text-teal-500 font-semibold cursor-pointer">
            Notes
          </TabsTrigger>
          <TabsTrigger value="ai" className="text-xs py-2 rounded-xl focus:bg-white focus:text-slate-900 dark:focus:bg-zinc-900 dark:focus:text-white data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-900 data-[state=active]:text-teal-600 dark:data-[state=active]:text-teal-500 font-semibold cursor-pointer gap-1">
            <Brain className="w-3.5 h-3.5 text-teal-600 dark:text-teal-500" />
            AI Analysis
          </TabsTrigger>
        </TabsList>

        <div className="mt-6">
          {/* TAB 1: OVERVIEW */}
          <TabsContent value="overview">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-6">
                <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
                  <CardHeader className="p-0 pb-4">
                    <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Lawsuit Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                       {caseData.description || "No description provided."}
                     </p>
                  </CardContent>
                </Card>

                {/* Additional case data points */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-4 flex items-center gap-3 shadow-sm">
                    <div className="p-2 bg-slate-50 border border-slate-100 rounded-lg text-teal-600 dark:bg-zinc-900 dark:border-zinc-900 dark:text-teal-500">
                      <Scale className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block">Court of Jurisdiction</span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{caseData.court || "US District Court, Northern District"}</span>
                    </div>
                  </Card>
                  <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-4 flex items-center gap-3 shadow-sm">
                    <div className="p-2 bg-slate-50 border border-slate-100 rounded-lg text-teal-600 dark:bg-zinc-900 dark:border-zinc-900 dark:text-teal-500">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block">Presiding Judge</span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {caseData.assigned_judge ? `Hon. ${caseData.assigned_judge.full_name}` : "Not Assigned"}
                      </span>
                    </div>
                  </Card>
                </div>
              </div>

              {/* Sidebar participants card */}
              <div className="space-y-4">
                <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
                  <CardHeader className="p-0 pb-4">
                    <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Participants</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0 space-y-4">
                    {/* Client */}
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-500 border border-teal-100 dark:border-teal-500/20 flex items-center justify-center font-bold text-sm shrink-0">
                        C
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider block">Client (Plaintiff)</span>
                        <span className="text-sm font-bold text-slate-800 dark:text-slate-200 block truncate">{caseData.client?.full_name || "Unknown"}</span>
                        <span className="text-xs text-slate-400 dark:text-slate-500 block truncate">{caseData.client?.email || ""}</span>
                      </div>
                    </div>

                    {/* Lawyer */}
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-500 border border-teal-100 dark:border-teal-500/20 flex items-center justify-center font-bold text-sm shrink-0">
                        L
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider block">Lead Attorney</span>
                        <span className="text-sm font-bold text-slate-800 dark:text-slate-200 block truncate">
                          {caseData.lawyer_assignments && caseData.lawyer_assignments.length > 0 
                            ? caseData.lawyer_assignments[0].lawyer.full_name 
                            : "Not Assigned"}
                        </span>
                        <span className="text-xs text-slate-400 dark:text-slate-500 block truncate">
                          {caseData.lawyer_assignments && caseData.lawyer_assignments.length > 0 
                            ? caseData.lawyer_assignments[0].lawyer.email 
                            : ""}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Deadlines Card */}
                <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
                  <CardHeader className="p-0 pb-4">
                    <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Critical Dates</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0 space-y-3">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-500 dark:text-slate-400">Date Opened</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {new Date(caseData.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-500 dark:text-slate-400">Filing Deadline</span>
                      <span className="font-semibold text-red-600 dark:text-red-400">
                        {caseData.deadline ? new Date(caseData.deadline).toLocaleDateString() : "No deadline set"}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* TAB 2: TIMELINE */}
          <TabsContent value="timeline">
            <Card className="bg-white dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm">
              <CardHeader className="p-0 pb-6 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Case History Timeline</CardTitle>
                  <CardDescription className="text-xs text-slate-500 dark:text-slate-400">Chronological history log of updates and hearings</CardDescription>
                </div>
                <Badge variant="outline" className="bg-teal-50 text-teal-700 border-teal-100 dark:bg-teal-500/10 dark:text-teal-400 dark:border-teal-500/20 text-[10px]">
                  Live Tracking
                </Badge>
              </CardHeader>
              <CardContent className="p-0 pl-4 relative border-l border-slate-200 dark:border-slate-800 space-y-6">
                {[
                  {
                    title: "Status Changed: Pre-Trial",
                    date: "May 15, 2026 - 10:15 AM",
                    desc: "Case portfolio classification updated from 'In Preparation' to 'Pre-Trial'. Lead lawyer finalized documents list.",
                    icon: CheckCircle,
                    color: "border-teal-600 bg-teal-600 text-white dark:border-teal-500 dark:bg-teal-500 dark:text-slate-950",
                  },
                  {
                    title: "Hearing Scheduled",
                    date: "May 08, 2026 - 02:00 PM",
                    desc: "Official court scheduler set trial hearings calendar date for June 5 under Presiding Judge Sarah Jenkins.",
                    icon: Calendar,
                    color: "border-amber-600 bg-amber-600 text-white dark:border-amber-500 dark:bg-amber-500 dark:text-slate-950",
                  },
                  {
                    title: "Lease Document Uploaded",
                    date: "May 01, 2026 - 04:30 PM",
                    desc: "Client uploaded 'LeaseAgreement_Draft.pdf' for analysis. AI initiated contract review script.",
                    icon: FileText,
                    color: "border-cyan-600 bg-cyan-600 text-white dark:border-cyan-500 dark:bg-cyan-500 dark:text-slate-950",
                  },
                  {
                    title: "Lawsuit Registered",
                    date: "April 12, 2026 - 09:00 AM",
                    desc: "Initial filing registered under CASE-101. Legal counsel Jane Doe assigned as lead attorney.",
                    icon: History,
                    color: "border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500 dark:text-slate-950",
                  },
                ].map((item, index) => (
                  <div key={index} className="relative">
                    {/* Circle marker */}
                    <div className={`absolute -left-[23px] top-1.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 shadow-sm ${item.color}`}>
                      <item.icon className="w-2.5 h-2.5" />
                    </div>
                    <div className="space-y-1 pl-4">
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">{item.title}</h4>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500">{item.date}</span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
          {/* TAB 3: DOCUMENTS */}
          <TabsContent value="documents">
            <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
              <CardHeader className="p-0 pb-4 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Linked Case Documents</CardTitle>
                  <CardDescription className="text-xs text-slate-555 dark:text-slate-400">Contracts, briefs, and client upload files</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-2 mt-2">
                  {documents.length > 0 ? (
                    documents.map((doc, idx) => (
                      <div
                        key={idx}
                        className="p-3 border border-slate-100 bg-slate-50/50 dark:border-zinc-900 dark:bg-zinc-950/20 rounded-xl flex items-center justify-between gap-3 text-sm hover:border-slate-200 dark:hover:border-zinc-800 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="p-2 bg-slate-100 border border-slate-200 dark:bg-zinc-900 dark:border-zinc-900 text-teal-600 dark:text-teal-500 rounded-lg shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate">{doc.file_name}</span>
                            <span className="text-[10px] text-slate-500 block">{doc.document_type}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="hidden sm:inline text-xs text-slate-500">By {doc.uploaded_by?.full_name || "System"}</span>
                          <a
                            href={`http://localhost:8000${doc.file_url}`}
                            download
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 hover:bg-slate-100 dark:hover:bg-zinc-900 rounded-lg text-slate-400 hover:text-slate-700 shrink-0"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500 py-4">No documents uploaded for this case yet.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          {/* TAB 4: HEARINGS */}
          <TabsContent value="hearings">
            <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Scheduled Case Hearings</CardTitle>
                <CardDescription className="text-xs text-slate-555 dark:text-slate-400">Court dates details registered on docket calendars</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-3 mt-2">
                  {hearings.length > 0 ? (
                    hearings.map((hearing, idx) => (
                      <div
                        key={idx}
                        className="p-4 border border-slate-100 bg-slate-50/50 dark:border-zinc-900 dark:bg-zinc-950/40 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-4 text-sm"
                      >
                        <div className="flex gap-4 items-start">
                          <div className="p-2.5 bg-slate-100 border border-slate-200 dark:bg-zinc-900 dark:border-zinc-900 rounded-lg flex flex-col items-center min-w-[65px] shrink-0">
                            <span className="text-[10px] font-bold text-teal-600 dark:text-teal-500 uppercase">
                              {new Date(hearing.scheduled_date).toLocaleString('en-US', { month: 'short' })}
                            </span>
                            <span className="text-base font-extrabold text-slate-800 dark:text-white leading-none mt-0.5">
                              {new Date(hearing.scheduled_date).getDate()}
                            </span>
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">{hearing.notes || "Case Hearing"}</h4>
                            <p className="text-[10px] text-slate-500">
                              {new Date(hearing.scheduled_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {hearing.courtroom}
                            </p>
                            <p className="text-[10px] text-slate-600 dark:text-slate-400">Presiding Officer: {hearing.judge?.full_name || "Honorable Judge"}</p>
                          </div>
                        </div>
                        <div>
                          <Badge variant="outline" className="text-xs py-0.5 rounded-full bg-teal-50 text-teal-700 border-teal-100 dark:bg-teal-500/10 dark:text-teal-500 dark:border-teal-500/20">
                            {hearing.status}
                          </Badge>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500 py-4">No hearings scheduled for this case.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          {/* TAB 5: NOTES */}
          <TabsContent value="notes" className="space-y-6">
            <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Add Internal Log Note</CardTitle>
                <CardDescription className="text-xs text-slate-555 dark:text-slate-400">Collaborator notes are shared internally with authorized counsel</CardDescription>
              </CardHeader>
              <form onSubmit={handleAddNote} className="space-y-3 mt-2">
                <Textarea
                  placeholder="Record summary details, attorney review checklist, or updates..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  className="bg-slate-50 border border-slate-200 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-white rounded-xl placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:ring-0 focus:ring-offset-0 min-h-[90px] resize-none"
                />
                <div className="flex justify-between items-center">
                  <Button
                    type="button"
                    variant="ghost"
                    className="text-slate-500 hover:text-slate-850 dark:hover:text-slate-300 text-xs px-2 flex items-center gap-1.5"
                  >
                    <Paperclip className="w-4 h-4" />
                    Attach File
                  </Button>
                  <Button
                    type="submit"
                    className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs px-4 py-2.5 h-auto flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Post Note
                  </Button>
                </div>
              </form>
            </Card>

            <div className="space-y-4">
              {notes.map((note) => (
                <Card key={note.id} className="bg-white dark:bg-zinc-950/20 border border-slate-200 dark:border-zinc-900 rounded-2xl p-4 shadow-sm">
                  <div className="flex justify-between items-center mb-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-slate-600 dark:text-slate-400">
                        {note.author.charAt(0)}
                      </div>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-300">{note.author}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">{note.date}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-wrap">
                    {note.content}
                  </p>
                </Card>
              ))}
            </div>
          </TabsContent>
          {/* TAB 6: AI ANALYSIS */}
          <TabsContent value="ai">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-6">
                <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 relative overflow-hidden group shadow-sm">
                  <div className="absolute inset-0 bg-gradient-to-r from-teal-500/5 to-teal-600/5 opacity-50 pointer-events-none" />
                  <CardHeader className="p-0 pb-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Brain className="w-5 h-5 text-teal-600 dark:text-teal-500" />
                        <CardTitle className="text-base font-bold text-slate-900 dark:text-white">AI Case Executive Summary</CardTitle>
                      </div>
                      <Button
                        onClick={handleGenerateSummary}
                        disabled={generatingSummary}
                        className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs px-3 font-semibold h-8"
                      >
                        {generatingSummary ? "Analyzing..." : "Generate AI Summary"}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0 space-y-3 pt-2">
                    {aiSummary ? (
                      <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line bg-slate-50/50 dark:bg-zinc-900/40 p-3 rounded-xl border border-slate-100 dark:border-zinc-900">
                        {aiSummary}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 py-4">
                        Click the button above to generate a secure AI case summary based on the lawsuit parameters and linked documents.
                      </p>
                    )}
                  </CardContent>
                </Card>

                <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
                  <CardHeader className="p-0 pb-4">
                    <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Extracted Contract Entities</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                      {aiEntities.length > 0 ? (
                        aiEntities.map((item, idx) => (
                          <div
                            key={idx}
                            className="p-3 border border-slate-100 bg-slate-50 dark:border-zinc-900 dark:bg-zinc-950/40 rounded-xl flex flex-col gap-1 text-sm"
                          >
                            <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">{item.label}</span>
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{item.val}</span>
                          </div>
                        ))
                      ) : loadingEntities ? (
                        <div className="col-span-2 text-center py-6 text-xs text-slate-500 flex items-center justify-center gap-2">
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-600" />
                          Extracting contract entities...
                        </div>
                      ) : (
                        <p className="col-span-2 text-xs text-slate-500 py-4 text-center">No entities extracted yet. Click Generate Summary.</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
                  <CardHeader className="p-0 pb-4">
                    <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Risk Detection Alert</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0 space-y-3">
                    {aiRisks.length > 0 ? (
                      aiRisks.map((risk, idx) => {
                        const isHigh = risk.level?.toLowerCase().includes("high");
                        const isMedium = risk.level?.toLowerCase().includes("medium");
                        const IconComponent = isHigh ? ShieldAlert : AlertTriangle;
                        const color = isHigh
                          ? "text-red-700 bg-red-50 border-red-100 dark:text-red-400 dark:bg-red-500/10 dark:border-red-500/20"
                          : isMedium
                          ? "text-amber-700 bg-amber-50 border-amber-100 dark:text-amber-400 dark:bg-amber-500/10 dark:border-amber-500/20"
                          : "text-teal-700 bg-teal-50 border-teal-100 dark:text-teal-400 dark:bg-teal-500/10 dark:border-teal-500/20";
                        
                        return (
                          <div
                            key={idx}
                            className={`p-3 border rounded-xl flex items-start gap-2.5 text-sm ${color}`}
                          >
                            <IconComponent className="w-4 h-4 shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <div className="flex justify-between items-center gap-1">
                                <span className="font-bold text-xs text-slate-900 dark:text-slate-200">{risk.title}</span>
                                <span className="text-[9px] uppercase tracking-wide font-extrabold shrink-0">{risk.level}</span>
                              </div>
                              <p className="text-[10px] text-slate-655 dark:text-slate-400 mt-1 leading-normal">
                                {risk.desc}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    ) : loadingRisks ? (
                      <div className="text-center py-6 text-xs text-slate-500 flex items-center justify-center gap-2">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-600" />
                        Scanning for contract risks...
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 py-4 text-center">No risks spotted yet. Click Generate Summary.</p>
                    )}
                  </CardContent>
                </Card>

                <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-5 shadow-sm">
                  <CardHeader className="p-0 pb-4">
                    <CardTitle className="text-base font-bold text-slate-900 dark:text-white">AI Suggested Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0 space-y-2">
                    {[
                      "Draft addendum amendment resolving the liability insurance limits mismatch.",
                      "Formulate deposition questions focusing on database structure sharing.",
                      "Request tax deed documents regarding the probate real estate asset.",
                    ].map((sugg, idx) => (
                      <div key={idx} className="flex gap-2 text-xs items-start">
                        <CheckCircle className="w-4 h-4 text-teal-600 dark:text-teal-500 shrink-0 mt-0.5" />
                        <span className="text-slate-600 dark:text-slate-400 leading-normal">{sugg}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
