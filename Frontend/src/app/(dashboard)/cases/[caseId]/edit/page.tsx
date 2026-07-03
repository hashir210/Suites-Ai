"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PageContainer from "@/components/layout/page-container";
import { useAuth } from "@/features/auth/auth-context";
import { apiRequest } from "@/lib/api";
import { toast } from "sonner";

interface EditCasePageProps {
  params: Promise<{
    caseId: string;
  }>;
}

export default function EditCasePage({ params }: EditCasePageProps) {
  const router = useRouter();
  const { user } = useAuth();
  const role = user?.role?.toUpperCase() || "CLIENT";
  
  // Resolve params
  const { caseId } = React.use(params);

  const [title, setTitle] = useState("");
  const [caseType, setCaseType] = useState("Civil");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [status, setStatus] = useState("SUBMITTED");
  
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Restrict access: Only Admin or Lawyer can edit
    if (user && role !== "ADMIN" && role !== "LAWYER") {
      toast.error("Access denied. You do not have permission to edit cases.");
      router.push(`/cases/${caseId}`);
      return;
    }

    const fetchCaseDetails = async () => {
      setLoading(true);
      try {
        const data = await apiRequest(`/cases/${caseId}`);
        setTitle(data.title);
        setCaseType(data.case_type);
        setDescription(data.description || "");
        setPriority(data.priority);
        setStatus(data.status);
      } catch (err: any) {
        toast.error("Failed to load case details.");
        router.push(`/cases/${caseId}`);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchCaseDetails();
    }
  }, [user, role, caseId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !caseType) {
      toast.error("Please fill in case title and type.");
      return;
    }

    setIsSubmitting(true);
    try {
      await apiRequest(`/cases/${caseId}`, {
        method: "PUT",
        body: JSON.stringify({
          title,
          description,
          case_type: caseType,
          priority,
          status
        })
      });
      toast.success("Case updated successfully!");
      router.push(`/cases/${caseId}`);
    } catch (err: any) {
      toast.error(err.message || "Failed to update case.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <PageContainer title="Modify Case" description="Loading case details...">
        <div className="flex h-48 items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-teal-650" />
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title={`Modify Case: #${caseId}`}
      description="Update lawsuit details, change status, or edit parameters."
    >
      <div className="max-w-2xl">
        <Link
          href={`/cases/${caseId}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 transition-colors mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Case Details
        </Link>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-550 dark:text-slate-400">Case Title *</label>
              <Input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-slate-55 border-slate-200 focus:border-teal-505 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl focus-visible:ring-0"
                required
              />
            </div>
            
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-555 dark:text-slate-400">Case Type *</label>
              <Select value={caseType} onValueChange={(val) => setCaseType(val || "Civil")}>
                <SelectTrigger className="bg-slate-55 border-slate-200 focus:border-teal-505 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl focus:ring-0">
                  <SelectValue placeholder="Select Case Type" />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-zinc-955 border border-slate-200 dark:border-zinc-900 text-slate-705 dark:text-slate-303 rounded-xl">
                  <SelectItem value="Civil">Civil</SelectItem>
                  <SelectItem value="Corporate">Corporate</SelectItem>
                  <SelectItem value="Criminal">Criminal</SelectItem>
                  <SelectItem value="Probate">Probate</SelectItem>
                  <SelectItem value="Family">Family</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-555 dark:text-slate-400">Priority</label>
              <Select value={priority} onValueChange={(val) => setPriority(val || "MEDIUM")}>
                <SelectTrigger className="bg-slate-55 border-slate-200 focus:border-teal-505 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl focus:ring-0">
                  <SelectValue placeholder="Select Priority" />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-zinc-955 border border-slate-200 dark:border-zinc-900 text-slate-705 dark:text-slate-300 rounded-xl">
                  <SelectItem value="LOW">Low</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="HIGH">High</SelectItem>
                  <SelectItem value="URGENT">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-555 dark:text-slate-400">Status</label>
              <Select value={status} onValueChange={(val) => setStatus(val || "SUBMITTED")}>
                <SelectTrigger className="bg-slate-55 border-slate-200 focus:border-teal-505 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl focus:ring-0">
                  <SelectValue placeholder="Select Status" />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-zinc-955 border border-slate-200 dark:border-zinc-900 text-slate-705 dark:text-slate-300 rounded-xl">
                  <SelectItem value="SUBMITTED">Submitted</SelectItem>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="IN PROGRESS">In Progress</SelectItem>
                  <SelectItem value="RESOLVED">Resolved</SelectItem>
                  <SelectItem value="CLOSED">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-555 dark:text-slate-400">Case Description</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-slate-55 border border-slate-200 focus:border-teal-505 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl min-h-[120px] resize-none"
            />
          </div>

          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/cases/${caseId}`)}
              className="border-slate-200 dark:border-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-900 text-xs rounded-xl"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </PageContainer>
  );
}
