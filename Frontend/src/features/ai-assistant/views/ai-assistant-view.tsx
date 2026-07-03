"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Brain,
  Send,
  Paperclip,
  Sparkles,
  FileText,
  HelpCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";

// Suggested prompt suggestions
const suggestedPrompts = [
  { text: "Summarize case liability risks", category: "Analysis" },
  { text: "Draft NDA termination notice", category: "Drafting" },
  { text: "Verify property deed tax filings", category: "Checklist" },
  { text: "Explain Section 14.1 breach limits", category: "Legal Insight" },
];

export default function AIAssistantView() {
  // Chat stream
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Hello! I am your Suites AI Legal Assistant. Select a case file on the left and upload documents to get started. How can I assist you with your research, drafting, or docket analysis today?",
      time: "10:00 AM",
    },
  ]);
  const [inputVal, setInputVal] = useState("");
  const [cases, setCases] = useState<any[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState<string>("");
  const [isTyping, setIsTyping] = useState(false);
  const [loadingCases, setLoadingCases] = useState(true);

  // Real case documents & selected context
  const [caseDocuments, setCaseDocuments] = useState<any[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [selectedDocIds, setSelectedDocIds] = useState<number[]>([]);

  // Load documents for selected case
  useEffect(() => {
    if (!selectedCaseId) {
      setCaseDocuments([]);
      setSelectedDocIds([]);
      return;
    }
    const fetchDocs = async () => {
      setLoadingDocs(true);
      try {
        const docs = await apiRequest(`/documents/case/${selectedCaseId}`);
        setCaseDocuments(docs);
        setSelectedDocIds([]);
      } catch (err: any) {
        console.error("Failed to load case documents in AI assistant:", err);
      } finally {
        setLoadingDocs(false);
      }
    };
    fetchDocs();
  }, [selectedCaseId]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Load cases dynamically
  useEffect(() => {
    const fetchCases = async () => {
      try {
        const data = await apiRequest("/cases");
        setCases(data);
        if (data.length > 0) {
          setSelectedCaseId(data[0].id.toString());
        }
      } catch (err: any) {
        console.error("Failed to load cases in AI assistant:", err);
      } finally {
        setLoadingCases(false);
      }
    };
    fetchCases();
  }, []);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    // 1. User message
    const userMsg = {
      sender: "user",
      text: textToSend,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputVal("");
    setIsTyping(true);

    try {
      const response = await apiRequest("/ai/chat", {
        method: "POST",
        body: JSON.stringify({
          prompt: textToSend,
          case_id: selectedCaseId ? parseInt(selectedCaseId) : null,
          document_ids: selectedDocIds,
        }),
      });

      const aiMsg = {
        sender: "ai",
        text: response.response,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      toast.error(err.message || "Failed to get response from AI Assistant.");
      const errorMsg = {
        sender: "ai",
        text: "I couldn't generate a response. Please check your backend connection or make sure the AI endpoint is available.",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleAttachFile = () => {
    toast.info("Select case documents from the control panel check boxes to include them in the chat.");
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-8.5rem)] overflow-hidden">
      {/* LEFT PANE: Context panel */}
      <Card className="w-full lg:w-80 bg-white dark:bg-zinc-950 border border-slate-205 dark:border-zinc-900 rounded-2xl flex flex-col shrink-0 overflow-y-auto shadow-sm">
        <div className="p-4 border-b border-slate-100 dark:border-zinc-900 space-y-4">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-teal-655 dark:text-teal-505 animate-pulse-slow" />
            <h2 className="text-sm font-bold text-slate-850 dark:text-white uppercase tracking-wider">AI Context Control</h2>
          </div>

          {/* Select Case Target */}
          <div className="space-y-1.5">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Target Workspace Case</span>
            <Select value={selectedCaseId} onValueChange={(val) => setSelectedCaseId(val || "")}>
              <SelectTrigger className="bg-slate-50 border-slate-200 focus:border-teal-500 text-slate-900 dark:bg-zinc-950 dark:border-zinc-900 dark:text-slate-200 rounded-xl text-xs focus:ring-0 focus:ring-offset-0">
                <SelectValue placeholder="Select Case" />
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-900 text-slate-700 dark:text-slate-300 rounded-xl text-xs">
                {loadingCases ? (
                  <SelectItem value="">Loading cases...</SelectItem>
                ) : cases.length > 0 ? (
                  cases.map((c) => (
                    <SelectItem key={c.id} value={c.id.toString()}>
                      #{c.id}: {c.title}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="">No active cases found</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Attached files */}
        <div className="flex-1 p-4 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Reference Files ({selectedDocIds.length})</span>
            {selectedDocIds.length > 0 && (
              <button
                onClick={() => setSelectedDocIds([])}
                className="text-[10px] text-red-650 dark:text-red-400 hover:underline flex items-center gap-1 cursor-pointer font-semibold"
              >
                Clear all
              </button>
            )}
          </div>

          <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
            {loadingDocs ? (
              <div className="text-center py-4 text-xs text-slate-500">Loading case documents...</div>
            ) : caseDocuments.length > 0 ? (
              caseDocuments.map((doc) => {
                const isSelected = selectedDocIds.includes(doc.id);
                return (
                  <label
                    key={doc.id}
                    className={`p-2 border rounded-xl flex items-center gap-2.5 text-xs cursor-pointer transition-colors ${
                      isSelected
                        ? "border-teal-500 bg-teal-50/20 dark:border-teal-500/30 dark:bg-teal-500/5"
                        : "border-slate-100 bg-slate-50 dark:border-zinc-900 dark:bg-zinc-950/40 hover:border-slate-205 dark:hover:border-zinc-800"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => {
                        if (isSelected) {
                          setSelectedDocIds(selectedDocIds.filter((id) => id !== doc.id));
                        } else {
                          setSelectedDocIds([...selectedDocIds, doc.id]);
                        }
                      }}
                      className="w-3.5 h-3.5 text-teal-655 focus:ring-teal-500 border-slate-300 rounded cursor-pointer"
                    />
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-3.5 h-3.5 text-teal-600 dark:text-teal-555 shrink-0" />
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold text-slate-750 dark:text-slate-300 block truncate">{doc.file_name}</span>
                        <span className="text-[8px] text-slate-500 block truncate">{doc.document_type}</span>
                      </div>
                    </div>
                  </label>
                );
              })
            ) : (
              <div className="text-center py-6 border border-dashed border-slate-200 dark:border-zinc-900 rounded-xl">
                <HelpCircle className="w-5 h-5 text-slate-400 dark:text-slate-650 mx-auto mb-1.5" />
                <span className="text-[10px] text-slate-500 block">No documents uploaded to this case</span>
              </div>
            )}
          </div>

          {/* Prompt Capabilities */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-zinc-900">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">AI Capabilities</span>
            <div className="space-y-1.5">
              {[
                { title: "Smart Summarization", desc: "Reduces 50pg briefs to key terms." },
                { title: "Risk Spotter", desc: "Locates liability discrepancies." },
                { title: "Template Generator", desc: "Drafts warnings and filings." },
              ].map((cap, i) => (
                <div key={i} className="p-2.5 bg-slate-50 dark:bg-zinc-950/20 border border-slate-100 dark:border-zinc-900 rounded-xl text-[11px] space-y-0.5 shadow-sm">
                  <span className="font-semibold text-slate-850 dark:text-slate-300 block">{cap.title}</span>
                  <span className="text-slate-500 dark:text-slate-500 text-[10px] block leading-normal">{cap.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* RIGHT PANE: Main chat panel */}
      <Card className="flex-1 bg-white dark:bg-zinc-950 border border-slate-205 dark:border-zinc-900 rounded-2xl flex flex-col overflow-hidden shadow-sm">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 dark:border-zinc-900 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-500/10 border border-teal-100 dark:border-teal-500/20 text-teal-655 dark:text-teal-555 flex items-center justify-center">
              <Sparkles className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Suites Copilot</h2>
              <span className="text-[10px] text-teal-650 dark:text-teal-500 flex items-center gap-1 mt-0.5 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-600 dark:bg-teal-500 animate-ping" />
                Online • Active Context: {cases.find((c) => c.id.toString() === selectedCaseId)?.title || "No Case Linked"}
              </span>
            </div>
          </div>
        </div>

        {/* Message area */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {messages.map((msg, index) => {
            const isAI = msg.sender === "ai";
            return (
              <div
                key={index}
                className={`flex gap-3 max-w-[85%] ${isAI ? "mr-auto text-left" : "ml-auto text-right flex-row-reverse"}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border text-[11px] font-bold ${
                  isAI
                    ? "bg-teal-50 text-teal-700 border-teal-100 dark:bg-teal-500/10 dark:text-teal-505 dark:border-teal-500/20"
                    : "bg-slate-100 border-slate-205 text-slate-800 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700"
                }`}>
                  {isAI ? "AI" : "JD"}
                </div>
                <div className="space-y-1">
                  <div className={`p-3 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${
                    isAI
                      ? "bg-slate-50 border border-slate-100 text-slate-750 dark:bg-zinc-900 dark:border-zinc-900 dark:text-slate-300"
                      : "bg-teal-600 text-white font-semibold"
                  }`}>
                    {msg.text}
                  </div>
                  <span className="text-[9px] text-slate-450 dark:text-slate-500 block px-1">
                    {msg.time}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex gap-3 mr-auto items-center">
              <div className="w-8 h-8 rounded-full bg-teal-50 text-teal-700 border-teal-100 dark:bg-teal-500/10 dark:border-teal-500/20 flex items-center justify-center text-teal-600 dark:text-teal-500 text-[11px] font-bold">
                AI
              </div>
              <div className="p-3 bg-slate-50 border border-slate-100 dark:bg-zinc-900 dark:border-zinc-900 rounded-2xl flex items-center gap-1 h-8">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestions Quick Buttons */}
        <div className="px-4 pb-2 pt-1.5 shrink-0 flex flex-wrap gap-2 border-t border-slate-100 dark:border-zinc-900 bg-slate-50/50 dark:bg-zinc-950/20">
          {suggestedPrompts.map((prompt, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(prompt.text)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[10px] text-slate-600 hover:text-slate-900 dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:bg-zinc-900 dark:text-slate-400 dark:hover:text-slate-202 transition-all flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-teal-650 dark:text-teal-500 shrink-0 animate-pulse-slow" />
              <span>{prompt.text}</span>
            </button>
          ))}
        </div>        {/* Input area */}
        <div className="p-3 border-t border-slate-100 dark:border-zinc-900 shrink-0 bg-slate-50/50 dark:bg-zinc-950/40">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputVal);
            }}
            className="flex gap-2 items-center"
          >
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleAttachFile}
              className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 h-10 w-10 shrink-0 border border-slate-200 dark:border-zinc-900 bg-white dark:bg-transparent"
            >
              <Paperclip className="w-4 h-4" />
            </Button>
            <Input
              type="text"
              placeholder="Ask Copilot a question, draft documents, or summarize filings..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              className="flex-1 bg-white border-slate-200 text-slate-900 dark:bg-zinc-900 dark:border-zinc-900 dark:text-white placeholder:text-slate-405 dark:placeholder:text-slate-655 rounded-xl text-xs h-10 focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-teal-500"
            />
            <Button
              type="submit"
              className="bg-teal-600 hover:bg-teal-700 text-white font-bold h-10 w-10 shrink-0 rounded-xl flex items-center justify-center"
            >
              <Send className="w-4 h-4 text-white" />
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
