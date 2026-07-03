"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileText,
  Search,
  UploadCloud,
  Download,
  Trash2,
  AlertCircle,
  FolderOpen,
  FileCode,
  FileImage,
  Loader2,
  Scale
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/features/auth/auth-context";

export default function DocumentsListView() {
  const { user } = useAuth();
  const role = user?.role?.toUpperCase() || "CLIENT";
  const [docs, setDocs] = useState<any[]>([]);
  const [cases, setCases] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  // Upload dialog form states
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [newFileName, setNewFileName] = useState("");
  const [newDocType, setNewDocType] = useState("CONTRACT");
  const [linkedCaseId, setLinkedCaseId] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (role === "JUDGE") {
      setNewDocType("VERDICT");
    }
  }, [role]);

  const fetchDocs = async () => {
    setLoading(true);
    try {
      // 1. Fetch all cases user has access to
      const casesList = await apiRequest("/cases");
      setCases(casesList);

      if (casesList.length > 0) {
        // Set default linked case in dropdown
        setLinkedCaseId(casesList[0].id.toString());

        // 2. Fetch documents for each case
        const allDocs: any[] = [];
        for (const c of casesList) {
          try {
            const caseDocs = await apiRequest(`/documents/case/${c.id}`);
            // Append case title info for display helper
            const docsWithCase = caseDocs.map((d: any) => ({
              ...d,
              case_title: c.title,
            }));
            allDocs.push(...docsWithCase);
          } catch (e) {
            console.error(`Failed to fetch documents for case ${c.id}`, e);
          }
        }
        // Sort documents by upload date desc
        allDocs.sort((a, b) => new Date(b.uploaded_at).getTime() - new Date(a.uploaded_at).getTime());
        setDocs(allDocs);
      }
    } catch (err: any) {
      toast.error("Failed to load documents library.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.error("Please choose a file first.");
      return;
    }
    if (!linkedCaseId) {
      toast.error("Please select a case to link.");
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("case_id", linkedCaseId);
      formData.append("document_type", newDocType);
      formData.append("visibility", "PUBLIC_TO_CASE");
      formData.append("description", `Uploaded file: ${newFileName}`);

      await apiRequest("/documents/", {
        method: "POST",
        body: formData,
      });

      toast.success("Document uploaded successfully!");
      setUploadOpen(false);
      setSelectedFile(null);
      setNewFileName("");
      fetchDocs();
    } catch (err: any) {
      toast.error(err.message || "Failed to upload file.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      setSelectedFile(file);
      setNewFileName(file.name);
      setUploadOpen(true);
    }
  };

  const handleFileSelectChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      setSelectedFile(file);
      setNewFileName(file.name);
      setUploadOpen(true);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const getDocTypeIcon = (type: string) => {
    const typeUpper = type.toUpperCase();
    if (typeUpper.includes("VERDICT")) {
      return <Scale className="w-4 h-4 text-teal-650 dark:text-teal-500" />;
    } else if (typeUpper.includes("CONTRACT")) {
      return <FileText className="w-4 h-4 text-teal-600 dark:text-teal-500" />;
    } else if (typeUpper.includes("COURT") || typeUpper.includes("LEGAL") || typeUpper.includes("BRIEF")) {
      return <FileCode className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
    } else if (typeUpper.includes("EVIDENCE") || typeUpper.includes("UPLOAD")) {
      return <FileImage className="w-4 h-4 text-teal-600 dark:text-teal-500" />;
    }
    return <FileText className="w-4 h-4 text-slate-500 dark:text-slate-400" />;
  };

  // Filter documents
  const filteredDocs = docs.filter((d) => {
    const matchesSearch =
      d.file_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (d.uploaded_by?.full_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.document_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.case_title.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      categoryFilter === "all" || 
      d.document_type.toUpperCase().includes(categoryFilter.toUpperCase());

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelectChange}
        className="hidden"
      />

      {/* Title + Action */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Documents Library
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Store, search, and run AI summaries on legal briefs, evidence, and filings.
          </p>
        </div>

        {/* Upload dialog */}
        <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
          <DialogTrigger render={
            <Button className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-4 py-2.5 h-auto rounded-xl flex items-center gap-1.5 active:scale-95 transition-all shadow-sm">
              <UploadCloud className="w-4 h-4" />
              Upload Document
            </Button>
          } />
          <DialogContent className="sm:max-w-[450px] bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-800 dark:text-slate-200 rounded-2xl p-6">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-teal-650 dark:text-teal-500" />
                Upload Legal Document
              </DialogTitle>
              <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs">
                Upload contracts or court filings to run security scans and contract summaries.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleUploadSubmit} className="space-y-4 my-4">
              {/* File name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  File Selected *
                </label>
                <Input
                  type="text"
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl placeholder:text-slate-405 focus-visible:ring-0 focus-visible:ring-offset-0"
                  required
                  disabled={isUploading}
                />
              </div>

              {/* Document Category type */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Document Type
                </label>
                {role === "JUDGE" ? (
                  <Select value="VERDICT" disabled={true}>
                    <SelectTrigger className="bg-slate-50 border-slate-200 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl focus:ring-0">
                      <SelectValue placeholder="Verdict" />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-202 dark:border-zinc-900 text-slate-700 dark:text-slate-300 rounded-xl">
                      <SelectItem value="VERDICT">Verdict</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Select value={newDocType} onValueChange={(val) => setNewDocType(val || "")} disabled={isUploading}>
                    <SelectTrigger className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl focus:ring-0 focus:ring-offset-0">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-202 dark:border-zinc-900 text-slate-700 dark:text-slate-305 rounded-xl">
                      <SelectItem value="CONTRACT">Contract / Lease</SelectItem>
                      <SelectItem value="LEGAL_DOCUMENT">Court Filing / Brief</SelectItem>
                      <SelectItem value="EVIDENCE">Evidence Document</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>

              {/* Linked Case */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Link To Case
                </label>
                <Select value={linkedCaseId} onValueChange={(val) => setLinkedCaseId(val || "")} disabled={isUploading}>
                  <SelectTrigger className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white rounded-xl focus:ring-0 focus:ring-offset-0">
                    <SelectValue placeholder="Select case" />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-202 dark:border-zinc-900 text-slate-700 dark:text-slate-300 rounded-xl">
                    {cases.map((c) => (
                      <SelectItem key={c.id} value={c.id.toString()}>
                        #{c.id}: {c.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <DialogFooter className="pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setUploadOpen(false)}
                  className="border-slate-200 dark:border-zinc-900 text-slate-500 hover:bg-slate-50 dark:hover:bg-zinc-900 rounded-xl"
                  disabled={isUploading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl"
                  disabled={isUploading}
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin text-white" />
                      Uploading...
                    </>
                  ) : (
                    "Upload File"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={triggerFileSelect}
        className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center transition-all cursor-pointer ${
          dragOver
            ? "border-teal-500 bg-teal-500/5"
            : "border-slate-200 dark:border-zinc-800 bg-slate-50/50 hover:bg-slate-100/60 dark:bg-zinc-950/10 dark:hover:border-zinc-850 dark:hover:bg-zinc-950/5"
        }`}
      >
        <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 border border-teal-100 dark:bg-teal-500/10 dark:border-teal-500/20 dark:text-teal-500 flex items-center justify-center">
          <UploadCloud className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Drag and drop file here</p>
          <p className="text-xs text-slate-500 mt-1">Supports PDF, DOCX, TXT, or images up to 50MB</p>
        </div>
        <span className="text-slate-400 text-xs">or</span>
        <Button
          variant="outline"
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            triggerFileSelect();
          }}
          className="border-slate-200 dark:border-zinc-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-zinc-900 rounded-xl text-xs font-semibold px-4 py-2 h-auto"
        >
          Select File
        </Button>
      </div>

      {/* Filter and Search */}
      <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl p-4 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search documents by name, type, or case title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 bg-slate-50/50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-955/50 dark:border-zinc-900 dark:text-white rounded-xl text-sm focus-visible:ring-0 focus-visible:ring-offset-0"
            />
          </div>

          <div className="flex w-full md:w-auto gap-3 items-center justify-end">
            <span className="text-xs text-slate-500 font-medium whitespace-nowrap">Category:</span>
            <Select value={categoryFilter} onValueChange={(val) => setCategoryFilter(val || "all")}>
              <SelectTrigger className="w-[140px] bg-slate-50/50 border-slate-200 text-slate-705 dark:bg-zinc-955/50 dark:border-zinc-900 dark:text-slate-300 rounded-xl text-xs focus:ring-0 h-9">
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-750 dark:text-slate-300 rounded-xl text-xs">
                <SelectItem value="all">All Files</SelectItem>
                <SelectItem value="CONTRACT">Contract / Lease</SelectItem>
                <SelectItem value="LEGAL_DOCUMENT">Court Filing / Brief</SelectItem>
                <SelectItem value="EVIDENCE">Evidence</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Document Records Table */}
      <Card className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-zinc-900 bg-slate-50/70 dark:bg-zinc-950/50">
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">File Details</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Category</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Linked Case</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Uploaded By</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Upload Date</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-900">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-teal-650" />
                  </td>
                </tr>
              ) : filteredDocs.length > 0 ? (
                filteredDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50 dark:hover:bg-zinc-900/20 transition-colors group text-slate-750 dark:text-slate-300">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-50 border border-slate-200 dark:bg-zinc-950 dark:border-zinc-900 rounded-lg shrink-0">
                          {getDocTypeIcon(doc.document_type)}
                        </div>
                        <div className="min-w-0">
                          <span className="font-semibold text-slate-800 dark:text-slate-100 group-hover:text-teal-600 transition-colors block truncate">
                            {doc.file_name}
                          </span>
                          <span className="text-[10px] text-slate-550 block mt-0.5">{doc.document_type}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge variant="outline" className="text-xs font-semibold py-0.5 px-2 rounded-full border-slate-200 dark:border-zinc-800 text-slate-650 dark:text-slate-405 bg-slate-50 dark:bg-zinc-950/40">
                        {doc.document_type}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <span className="font-semibold text-xs flex items-center gap-1">
                        <FolderOpen className="w-3.5 h-3.5 text-slate-400" />
                        {doc.case_title}
                      </span>
                    </td>
                    <td className="p-4 text-slate-800 dark:text-slate-300">{doc.uploaded_by?.full_name || "System"}</td>
                    <td className="p-4 text-slate-400 dark:text-slate-500">{new Date(doc.uploaded_at).toLocaleDateString()}</td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-1.5">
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
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    <div className="flex flex-col items-center gap-2">
                      <AlertCircle className="w-8 h-8 text-slate-400" />
                      <p className="font-semibold text-slate-500 text-sm">No files registered</p>
                      <p className="text-xs text-slate-400">Try modifying search or upload a new file above</p>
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
