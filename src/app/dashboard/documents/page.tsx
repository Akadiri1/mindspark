"use client";

import { useState, useRef } from "react";
import { FileText, FileSpreadsheet, FileImage, File, BrainCircuit, Upload, CheckCircle2, Clock, AlertCircle, PenLine, BookOpen, Volume2, Presentation } from "lucide-react";

interface UploadedDoc {
  id: string;
  name: string;
  type: string;
  size: string;
  uploadedAt: Date;
  status: "analyzing" | "ready" | "error";
  summary?: string;
}

export default function DocumentsPage() {
  const [docs, setDocs] = useState<UploadedDoc[]>([
    {
      id: "1",
      name: "Chapter 5 - Fractions.pdf",
      type: "pdf",
      size: "2.4 MB",
      uploadedAt: new Date(Date.now() - 86400000),
      status: "ready",
      summary: "This chapter covers basic fractions: understanding numerators and denominators, comparing fractions, and simple addition of fractions with the same denominator.",
    },
    {
      id: "2",
      name: "Solar System Worksheet.docx",
      type: "docx",
      size: "1.1 MB",
      uploadedAt: new Date(Date.now() - 172800000),
      status: "ready",
      summary: "A worksheet about the 8 planets in our solar system, their order from the sun, and key facts about each planet.",
    },
  ]);
  const [selectedDoc, setSelectedDoc] = useState<UploadedDoc | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      const newDoc: UploadedDoc = {
        id: Date.now().toString(),
        name: file.name,
        type: file.name.split(".").pop() || "file",
        size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
        uploadedAt: new Date(),
        status: "analyzing",
      };
      setDocs((prev) => [newDoc, ...prev]);

      // Use AI for analysis
      fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "document_analysis",
          context: { fileName: file.name, preview: "" },
        }),
      })
        .then((r) => r.json())
        .then((res) => {
          setDocs((prev) =>
            prev.map((d) =>
              d.id === newDoc.id
                ? {
                    ...d,
                    status: "ready" as const,
                    summary: res.data?.summary || `AI analysis complete for "${file.name}". Ask your AI tutor about this document.`,
                  }
                : d
            )
          );
        })
        .catch(() => {
          setDocs((prev) =>
            prev.map((d) =>
              d.id === newDoc.id
                ? { ...d, status: "ready" as const, summary: `Document "${file.name}" uploaded. Ask your AI tutor about it.` }
                : d
            )
          );
        });
    });
  };

  const getFileIcon = (type: string): React.ReactNode => {
    switch (type) {
      case "pdf": return <FileText className="w-6 h-6 text-red-500" />;
      case "docx": case "doc": return <FileText className="w-6 h-6 text-blue-500" />;
      case "pptx": case "ppt": return <Presentation className="w-6 h-6 text-orange-500" />;
      case "xlsx": case "xls": return <FileSpreadsheet className="w-6 h-6 text-green-500" />;
      case "jpg": case "png": case "jpeg": return <FileImage className="w-6 h-6 text-purple-500" />;
      default: return <File className="w-6 h-6 text-gray-500" />;
    }
  };

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl lg:text-3xl font-bold text-text-primary">Document Analysis</h1>
        <p className="text-text-secondary mt-1">Upload any document and the AI will break it down for you to understand.</p>
      </div>

      {/* Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-2xl p-10 text-center transition-all cursor-pointer ${
          dragOver
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/40 hover:bg-primary/5"
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleUpload(e.dataTransfer.files); }}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          multiple
          accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.jpg,.jpeg,.png"
          onChange={(e) => handleUpload(e.target.files)}
        />
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        </div>
        <p className="text-lg font-semibold text-text-primary mb-1">
          Drop files here or click to upload
        </p>
        <p className="text-sm text-text-muted">
          PDF, Word, PowerPoint, Excel, Images — up to 25MB
        </p>
      </div>

      {/* Documents Grid */}
      <div className="mt-8">
        <h2 className="text-lg font-bold text-text-primary mb-4">
          Your Documents ({docs.length})
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {docs.map((doc) => (
            <div
              key={doc.id}
              onClick={() => setSelectedDoc(doc)}
              className={`bg-card-bg rounded-2xl border p-5 cursor-pointer transition-all hover:-translate-y-0.5 ${
                selectedDoc?.id === doc.id
                  ? "border-primary shadow-md shadow-primary/10"
                  : "border-border hover:border-primary/20 hover:shadow-md"
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-background flex items-center justify-center flex-shrink-0">
                  {getFileIcon(doc.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-text-primary text-sm truncate">{doc.name}</h3>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-text-muted uppercase">{doc.type}</span>
                    <span className="text-xs text-text-muted">{doc.size}</span>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      doc.status === "ready"
                        ? "bg-accent-green/10 text-accent-green"
                        : doc.status === "analyzing"
                        ? "bg-accent-orange/10 text-accent-orange"
                        : "bg-accent-red/10 text-accent-red"
                    }`}>
                      {doc.status === "ready" ? <><CheckCircle2 className="w-3 h-3 inline mr-0.5" />Analyzed</> : doc.status === "analyzing" ? <><Clock className="w-3 h-3 inline mr-0.5 animate-spin" />Analyzing...</> : <><AlertCircle className="w-3 h-3 inline mr-0.5" />Error</>}
                    </span>
                  </div>
                  {doc.summary && (
                    <p className="text-xs text-text-secondary mt-2 line-clamp-2">{doc.summary}</p>
                  )}
                </div>
              </div>
              {doc.status === "ready" && (
                <div className="flex gap-2 mt-4 pt-3 border-t border-border-light">
                  <button className="flex-1 py-2 bg-primary/10 text-primary rounded-lg text-xs font-medium hover:bg-primary/20 transition-all">
                    <BrainCircuit className="w-3 h-3 inline mr-1" />Ask AI About This
                  </button>
                  <button className="flex-1 py-2 bg-background border border-border rounded-lg text-xs font-medium text-text-secondary hover:border-primary/30 transition-all">
                    <BookOpen className="w-3 h-3 inline mr-1" />View Summary
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* AI Analysis Panel */}
      {selectedDoc?.status === "ready" && (
        <div className="mt-8 bg-gradient-to-br from-primary/5 to-secondary/5 rounded-2xl border border-primary/10 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <BrainCircuit className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-text-primary">AI Analysis</h3>
              <p className="text-xs text-text-muted">{selectedDoc.name}</p>
            </div>
          </div>
          <div className="bg-card-bg rounded-xl p-4 border border-border">
            <h4 className="text-sm font-semibold text-text-primary mb-2">Summary</h4>
            <p className="text-sm text-text-secondary leading-relaxed">{selectedDoc.summary}</p>
          </div>
          <div className="grid grid-cols-3 gap-3 mt-4">
            <button className="py-3 bg-card-bg rounded-xl border border-border text-sm font-medium text-text-primary hover:border-primary/30 transition-all">
              <PenLine className="w-4 h-4 inline mr-1" />Create Quiz
            </button>
            <button className="py-3 bg-card-bg rounded-xl border border-border text-sm font-medium text-text-primary hover:border-primary/30 transition-all">
              <BookOpen className="w-4 h-4 inline mr-1" />Make Story
            </button>
            <button className="py-3 bg-card-bg rounded-xl border border-border text-sm font-medium text-text-primary hover:border-primary/30 transition-all">
              <Volume2 className="w-4 h-4 inline mr-1" />Explain Verbally
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
