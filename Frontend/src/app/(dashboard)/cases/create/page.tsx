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

export default function CreateCasePage() {
  const router = useRouter();
  const { user } = useAuth();
  const role = user?.role?.toUpperCase() || "CLIENT";

  const [title, setTitle] = useState("");
  const [caseType, setCaseType] = useState("Civil");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  
  // Admin-only fields
  const [clients, setClients] = useState<any[]>([]);
  const [selectedClientId, setSelectedClientId] = useState("");
  const [lawyers, setLawyers] = useState<any[]>([]);
  const [selectedLawyerId, setSelectedLawyerId] = useState("");
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingParties, setIsLoadingParties] = useState(false);

  useEffect(() => {
    if (role === "ADMIN") {
      const fetchParties = async () => {
        setIsLoadingParties(true);
        try {
          const clientsData = await apiRequest("/admin/users?role=CLIENT");
          setClients(clientsData);
          const lawyersData = await apiRequest("/admin/users?role=LAWYER");
          setLawyers(lawyersData);
        } catch (err) {
          console.error("Failed to load clients/lawyers", err);
          toast.error("Failed to load client or lawyer list.");
        } finally {
          setIsLoadingParties(false);
        }
      };
      fetchParties();
    }
  }, [role]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !caseType) {
      toast.error("Please fill out all required fields.");
      return;
    }

    if (role === "ADMIN" && !selectedClientId) {
      toast.error("Please select a client.");
      return;
    }

    setIsSubmitting(true);
    try {
      const body: any = {
        title,
        case_type: caseType,
        description: description || "No description provided",
        priority: priority.toUpperCase()
      };

      if (role === "ADMIN") {
        body.client_id = parseInt(selectedClientId);
      }

      const created = await apiRequest("/cases/", {
        method: "POST",
        body: JSON.stringify(body)
      });

      if (role === "ADMIN" && selectedLawyerId) {
        try {
          await apiRequest(`/cases/${created.id}/assign-lawyers`, {
            method: "POST",
            body: JSON.stringify({
              lawyer_ids: [parseInt(selectedLawyerId)]
            })
          });
        } catch (assignErr) {
          console.error("Failed to assign lawyer", assignErr);
          toast.warning(`Case created, but assigning lawyer failed.`);
        }
      }

      toast.success(`Case #${created.id} created successfully!`);
      router.push("/cases");
    } catch (err: any) {
      toast.error(err.message || "Failed to create case.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageContainer
      title="Initialize Legal Case"
      description="Register a new legal file workspace, assign lead counsel, and set case parameters."
    >
      <div className="max-w-2xl">
        <Link
          href="/cases"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 transition-colors mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Cases Portfolio
        </Link>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Case Title *</label>
            <Input
              type="text"
              placeholder="e.g. Acme Corp Fair-Use Claim"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl focus-visible:ring-0"
              required
            />
          </div>

          {/* Client Name & Lawyer Assignment select dropdowns (Admin only) */}
          {role === "ADMIN" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Client Name *</label>
                <Select value={selectedClientId} onValueChange={(val) => setSelectedClientId(val || "")}>
                  <SelectTrigger className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl focus:ring-0">
                    <SelectValue placeholder={isLoadingParties ? "Loading clients..." : "Select Client"} />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-700 dark:text-slate-300 rounded-xl">
                    {clients.map((c) => (
                      <SelectItem key={c.id} value={c.id.toString()}>{c.full_name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Assigned Lawyer</label>
                <Select value={selectedLawyerId} onValueChange={(val) => setSelectedLawyerId(val || "")}>
                  <SelectTrigger className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl focus:ring-0">
                    <SelectValue placeholder={isLoadingParties ? "Loading lawyers..." : "Assign Lawyer (Optional)"} />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-700 dark:text-slate-300 rounded-xl">
                    {lawyers.map((l) => (
                      <SelectItem key={l.id} value={l.id.toString()}>{l.full_name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Case Type *</label>
              <Select value={caseType} onValueChange={(val) => setCaseType(val || "Civil")}>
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
            
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Priority</label>
              <Select value={priority} onValueChange={(val) => setPriority(val || "MEDIUM")}>
                <SelectTrigger className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl focus:ring-0">
                  <SelectValue placeholder="Select Priority" />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-700 dark:text-slate-300 rounded-xl">
                  <SelectItem value="LOW">Low</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="HIGH">High</SelectItem>
                  <SelectItem value="URGENT">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Case Description</label>
            <Textarea
              placeholder="Outline case briefs, active claims, and critical milestones..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl min-h-[120px] resize-none"
            />
          </div>

          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/cases")}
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
                  Save Case
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </PageContainer>
  );
}
