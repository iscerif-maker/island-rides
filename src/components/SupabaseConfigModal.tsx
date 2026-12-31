import React, { useState } from "react";
import { X, Database, CheckCircle2, AlertCircle, ExternalLink, RefreshCw } from "lucide-react";
import {
  getSupabaseConfig,
  saveSupabaseConfig,
  testSupabaseConnection,
  SupabaseConfig
} from "../utils/supabaseStorage";

interface SupabaseConfigModalProps {
  onClose: () => void;
  onSaved?: () => void;
}

export const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({ onClose, onSaved }) => {
  const current = getSupabaseConfig();
  const [url, setUrl] = useState(current.url);
  const [anonKey, setAnonKey] = useState(current.anonKey);
  const [bucket, setBucket] = useState(current.bucket || "restaurant-assets");

  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    const result = await testSupabaseConnection({ url, anonKey, bucket });
    setTestResult(result);
    setTesting(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveSupabaseConfig({ url, anonKey, bucket });
    setSaveSuccess(true);
    if (onSaved) onSaved();
    setTimeout(() => {
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-70 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div
        className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl my-auto flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 bg-emerald-700 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center font-black">
              ⚡
            </div>
            <div>
              <span className="text-[10px] uppercase font-extrabold tracking-wider text-emerald-200 block">
                Cloud Object Storage
              </span>
              <h3 className="font-extrabold text-base leading-tight">Supabase Storage Configuration</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSave} className="p-5 overflow-y-auto space-y-4 flex-1 text-neutral-800 text-xs">
          <p className="text-neutral-500 font-medium leading-relaxed">
            Connect your Supabase project to permanently store high-resolution restaurant covers and dish
            photos with global Edge CDN caching and automated WebP compression.
          </p>

          {testResult && (
            <div
              className={`p-3.5 rounded-xl border flex items-start gap-2.5 text-xs font-semibold ${
                testResult.ok
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-red-50 border-red-200 text-red-900"
              }`}
            >
              {testResult.ok ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              )}
              <span className="leading-snug">{testResult.message}</span>
            </div>
          )}

          <div className="space-y-3">
            <div>
              <label className="font-bold text-neutral-700 block mb-1">
                Supabase Project URL
              </label>
              <input
                type="url"
                placeholder="https://your-project-id.supabase.co"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs font-mono text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-600"
              />
              <span className="text-[10px] text-neutral-400 mt-1 block">
                Found in Dashboard → Project Settings → API → Project URL
              </span>
            </div>

            <div>
              <label className="font-bold text-neutral-700 block mb-1">
                Supabase Anon Public API Key
              </label>
              <input
                type="text"
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                value={anonKey}
                onChange={(e) => setAnonKey(e.target.value)}
                required
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs font-mono text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-600 truncate"
              />
              <span className="text-[10px] text-neutral-400 mt-1 block">
                Found in Dashboard → Project Settings → API → Project API Keys (anon / public)
              </span>
            </div>

            <div>
              <label className="font-bold text-neutral-700 block mb-1">
                Storage Bucket Name
              </label>
              <input
                type="text"
                value={bucket}
                onChange={(e) => setBucket(e.target.value)}
                required
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs font-bold text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-600"
              />
              <span className="text-[10px] text-neutral-400 mt-1 block">
                Defaults to <code className="bg-neutral-100 px-1 py-0.5 rounded font-mono">restaurant-assets</code>. Must be marked as <strong>Public</strong> in Supabase.
              </span>
            </div>
          </div>

          {/* Setup Hint Box */}
          <div className="p-3.5 bg-neutral-50 rounded-2xl border border-neutral-200 space-y-1.5 text-[11px] text-neutral-600">
            <span className="font-bold text-neutral-900 block">💡 Quick Setup Guide:</span>
            <p>1. Open your Supabase Dashboard → <strong>Storage</strong> → <strong>New Bucket</strong>.</p>
            <p>2. Name it <code className="font-bold text-emerald-700">restaurant-assets</code> and check <strong>Public Bucket</strong>.</p>
            <p>3. Or run the included <code className="font-bold text-neutral-800">supabase-setup.sql</code> in the Supabase SQL Editor.</p>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 border-t border-neutral-200 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleTest}
              disabled={testing || !url || !anonKey}
              className="bg-neutral-100 hover:bg-neutral-200 disabled:opacity-50 text-neutral-800 px-3 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${testing ? "animate-spin" : ""}`} />
              <span>{testing ? "Testing..." : "Test Connection"}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-neutral-200 text-neutral-700 font-bold text-xs hover:bg-neutral-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md transition-all active:scale-98"
              >
                {saveSuccess ? "Saved!" : "Save Configuration"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
