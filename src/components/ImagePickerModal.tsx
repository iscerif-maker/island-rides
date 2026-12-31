import React, { useState } from "react";
import {
  X,
  Upload,
  Link as LinkIcon,
  Sparkles,
  Check,
  Settings,
  Cloud,
  CheckCircle2,
  RefreshCw,
  Zap
} from "lucide-react";
import { compressImage, formatBytes } from "../utils/imageCompressor";
import {
  uploadImageToSupabase,
  isSupabaseConfigured,
  getSupabaseConfig
} from "../utils/supabaseStorage";
import { SupabaseConfigModal } from "./SupabaseConfigModal";

interface ImagePickerModalProps {
  currentImage: string;
  title?: string;
  onSelectImage: (imageUrl: string) => void;
  onClose: () => void;
}

const TROPICAL_PRESETS = [
  {
    category: "Seafood & Grill",
    items: [
      { name: "Grilled Snapper", url: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=600&q=80" },
      { name: "BBQ Squid Skewers", url: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=600&q=80" },
      { name: "Grilled Tiger Prawns", url: "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=600&q=80" },
      { name: "Seafood Platter", url: "https://images.unsplash.com/photo-1551248429-40975aa4de74?auto=format&fit=crop&w=600&q=80" }
    ]
  },
  {
    category: "Curries, Rice & Noodles",
    items: [
      { name: "Fish Amok Curry", url: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80" },
      { name: "Beef Lok Lak", url: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80" },
      { name: "Fried Noodles Mee Cha", url: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=600&q=80" },
      { name: "Thai Pad Thai", url: "https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=600&q=80" }
    ]
  },
  {
    category: "Pizza & Western",
    items: [
      { name: "Stonebaked Margherita", url: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=600&q=80" },
      { name: "Spicy Pepperoni", url: "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=600&q=80" },
      { name: "Crispy Calamari", url: "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80" },
      { name: "Island Cheeseburger", url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80" }
    ]
  },
  {
    category: "Breakfast, Fruits & Drinks",
    items: [
      { name: "Dragonfruit Smoothie Bowl", url: "https://images.unsplash.com/photo-1590301157890-4810ed352733?auto=format&fit=crop&w=600&q=80" },
      { name: "Iced Caramel Coconut Coffee", url: "https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=600&q=80" },
      { name: "Fresh Young Coconut", url: "https://images.unsplash.com/photo-1550258987-190a2d41a8ba?auto=format&fit=crop&w=600&q=80" },
      { name: "Mango Sticky Rice", url: "https://images.unsplash.com/photo-1627308595229-7830a5c91f9f?auto=format&fit=crop&w=600&q=80" }
    ]
  },
  {
    category: "Restaurant Cover & Venues",
    items: [
      { name: "Beachfront BBQ Grill", url: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80" },
      { name: "Woodfired Sand Pizzeria", url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80" },
      { name: "Sunset Beach Bar", url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80" },
      { name: "Jungle Village Kitchen", url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80" }
    ]
  }
];

export const ImagePickerModal: React.FC<ImagePickerModalProps> = ({
  currentImage,
  title = "Select Photo",
  onSelectImage,
  onClose
}) => {
  const [selectedUrl, setSelectedUrl] = useState<string>(currentImage);
  const [customUrl, setCustomUrl] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"presets" | "upload" | "url">("presets");

  // Supabase & compression states
  const [hasSupabase, setHasSupabase] = useState<boolean>(isSupabaseConfigured());
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [compressionStats, setCompressionStats] = useState<{
    original: string;
    compressed: string;
    savings: number;
  } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Handle direct file upload with compression and optional Supabase upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setUploadError("Please choose an image file (JPG, PNG, WebP).");
      return;
    }

    setUploadError(null);
    setIsProcessing(true);
    setStatusMessage("⚡ Compressing image for island mobile network...");

    try {
      // 1. Client-side bicubic WebP compression
      const result = await compressImage(file, 1280, 0.82);
      setCompressionStats({
        original: formatBytes(result.originalSize),
        compressed: formatBytes(result.compressedSize),
        savings: result.savingsPercent
      });

      // 2. If Supabase is configured, upload to cloud bucket
      if (hasSupabase) {
        setStatusMessage("☁️ Uploading to Supabase Storage CDN...");
        const uploadRes = await uploadImageToSupabase(result.compressedBlob, "dishes");
        setSelectedUrl(uploadRes.publicUrl);
        setStatusMessage("✅ Uploaded to Supabase! Public CDN URL active.");
      } else {
        // Local preview fallback
        setSelectedUrl(result.previewUrl);
        setStatusMessage("ℹ️ Compressed locally. Connect Supabase for cloud CDN.");
      }
    } catch (err: unknown) {
      console.error("Image processing/upload failed:", err);
      setUploadError(err instanceof Error ? err.message : "Failed to process image");
      setStatusMessage(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApply = () => {
    if (selectedUrl) {
      onSelectImage(selectedUrl);
      onClose();
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 animate-in fade-in duration-200">
        <div
          className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-4 bg-[#D70F64] text-white flex items-center justify-between shrink-0">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-extrabold tracking-wider text-white/80 block">
                  Photo Management
                </span>
                <button
                  type="button"
                  onClick={() => setShowConfigModal(true)}
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 transition-colors ${
                    hasSupabase
                      ? "bg-emerald-500/90 text-white"
                      : "bg-white/20 text-white hover:bg-white/30"
                  }`}
                >
                  <Cloud className="w-3 h-3" />
                  <span>{hasSupabase ? "Supabase CDN Active" : "Connect Supabase"}</span>
                  <Settings className="w-2.5 h-2.5 opacity-75" />
                </button>
              </div>
              <h3 className="font-extrabold text-base leading-tight mt-0.5">{title}</h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Selected Preview Bar */}
          <div className="p-3 bg-neutral-50 border-b border-neutral-200 flex items-center gap-3">
            <div className="w-14 h-14 rounded-xl overflow-hidden bg-neutral-200 border border-neutral-300 shrink-0">
              {selectedUrl ? (
                <img src={selectedUrl} alt="Selected preview" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-neutral-400 text-xs font-bold">
                  No image
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[10px] uppercase font-bold text-neutral-400 block">Selected Photo</span>
              <p className="text-xs font-bold text-neutral-800 truncate">
                {selectedUrl.startsWith("data:")
                  ? "Local Compressed WebP (Device Upload)"
                  : selectedUrl.includes("supabase.co")
                  ? "⚡ Supabase CDN Asset"
                  : selectedUrl || "None selected"}
              </p>
              {selectedUrl.includes("supabase.co") && (
                <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Stored on Supabase Cloud</span>
                </span>
              )}
            </div>
          </div>

          {/* Picker Mode Tabs */}
          <div className="flex border-b border-neutral-200 bg-white text-xs font-bold text-neutral-600">
            <button
              onClick={() => setActiveTab("presets")}
              className={`flex-1 py-2.5 flex items-center justify-center gap-1.5 border-b-2 transition-all ${
                activeTab === "presets"
                  ? "border-[#D70F64] text-[#D70F64] bg-[#D70F64]/5"
                  : "border-transparent hover:bg-neutral-50"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Curated Presets</span>
            </button>
            <button
              onClick={() => setActiveTab("upload")}
              className={`flex-1 py-2.5 flex items-center justify-center gap-1.5 border-b-2 transition-all ${
                activeTab === "upload"
                  ? "border-[#D70F64] text-[#D70F64] bg-[#D70F64]/5"
                  : "border-transparent hover:bg-neutral-50"
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload / Camera</span>
            </button>
            <button
              onClick={() => setActiveTab("url")}
              className={`flex-1 py-2.5 flex items-center justify-center gap-1.5 border-b-2 transition-all ${
                activeTab === "url"
                  ? "border-[#D70F64] text-[#D70F64] bg-[#D70F64]/5"
                  : "border-transparent hover:bg-neutral-50"
              }`}
            >
              <LinkIcon className="w-3.5 h-3.5" />
              <span>Image URL</span>
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-4 overflow-y-auto flex-1 space-y-4 text-xs">
            {/* Presets Tab */}
            {activeTab === "presets" && (
              <div className="space-y-4">
                {TROPICAL_PRESETS.map((cat) => (
                  <div key={cat.category} className="space-y-2">
                    <h4 className="font-extrabold text-[11px] uppercase tracking-wider text-neutral-400">
                      {cat.category}
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {cat.items.map((item) => {
                        const isChosen = selectedUrl === item.url;
                        return (
                          <div
                            key={item.name}
                            onClick={() => setSelectedUrl(item.url)}
                            className={`group relative aspect-4/3 rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                              isChosen
                                ? "border-[#D70F64] ring-2 ring-[#D70F64]/20"
                                : "border-neutral-200 hover:border-neutral-400"
                            }`}
                          >
                            <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-90" />
                            <span className="absolute bottom-1 left-1.5 right-1 text-[10px] font-bold text-white line-clamp-1 leading-tight">
                              {item.name}
                            </span>
                            {isChosen && (
                              <div className="absolute top-1 right-1 bg-[#D70F64] text-white p-0.5 rounded-full shadow-xs">
                                <Check className="w-3 h-3 stroke-[3]" />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Upload Tab with Client Compression & Supabase */}
            {activeTab === "upload" && (
              <div className="space-y-4 py-2">
                <div className="border-2 border-dashed border-neutral-300 hover:border-[#D70F64] rounded-2xl p-6 text-center transition-colors bg-neutral-50/50">
                  <input
                    type="file"
                    id="photo-upload"
                    accept="image/*"
                    onChange={handleFileUpload}
                    disabled={isProcessing}
                    className="hidden"
                  />
                  <label htmlFor="photo-upload" className="cursor-pointer space-y-2 flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-[#D70F64]/10 text-[#D70F64] flex items-center justify-center">
                      {isProcessing ? (
                        <RefreshCw className="w-6 h-6 animate-spin text-[#D70F64]" />
                      ) : (
                        <Upload className="w-6 h-6" />
                      )}
                    </div>
                    <div>
                      <span className="font-extrabold text-sm text-[#D70F64] block">
                        {isProcessing ? "Processing Photo..." : "Tap to Snap or Choose Photo"}
                      </span>
                      <span className="text-[11px] text-neutral-500 block mt-0.5">
                        Automatic WebP compression before upload
                      </span>
                    </div>
                  </label>
                </div>

                {/* Progress / Status Feedback */}
                {statusMessage && (
                  <div className="p-3 bg-neutral-100 rounded-xl space-y-1.5 border border-neutral-200">
                    <div className="flex items-center gap-2 font-bold text-xs text-neutral-800">
                      {isProcessing ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#D70F64]" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      )}
                      <span>{statusMessage}</span>
                    </div>

                    {compressionStats && (
                      <div className="flex items-center gap-2 text-[11px] font-semibold text-neutral-600 bg-white p-2 rounded-lg border border-neutral-200">
                        <Zap className="w-3.5 h-3.5 text-amber-500" />
                        <span>
                          {compressionStats.original} → <strong>{compressionStats.compressed}</strong> (
                          <span className="text-emerald-600 font-bold">-{compressionStats.savings}% bandwidth saved</span>)
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Supabase Status Hint */}
                {!hasSupabase && (
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between">
                    <div>
                      <span className="font-bold block">⚡ Store on Supabase Cloud</span>
                      <span className="text-[10px] text-emerald-700">
                        Permanent CDN delivery & instant loading
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowConfigModal(true)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg text-[11px] transition-colors"
                    >
                      Connect
                    </button>
                  </div>
                )}

                {uploadError && (
                  <p className="text-red-600 font-bold text-xs text-center">{uploadError}</p>
                )}
              </div>
            )}

            {/* URL Tab */}
            {activeTab === "url" && (
              <div className="space-y-3 py-2">
                <label className="font-bold text-neutral-700 block">External Image URL</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="https://images.example.com/photo.jpg"
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    className="flex-1 bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs font-medium text-neutral-800 focus:outline-hidden focus:ring-2 focus:ring-[#D70F64]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (customUrl.trim()) setSelectedUrl(customUrl.trim());
                    }}
                    className="bg-neutral-800 hover:bg-neutral-900 text-white font-bold px-3 py-2 rounded-xl"
                  >
                    Preview
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-neutral-200 bg-white flex items-center justify-end gap-2 shrink-0">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-neutral-200 text-neutral-700 font-bold text-xs hover:bg-neutral-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleApply}
              disabled={isProcessing}
              className="px-5 py-2.5 rounded-xl bg-[#D70F64] hover:bg-[#c20c58] disabled:opacity-50 text-white font-extrabold text-xs shadow-md transition-all active:scale-98"
            >
              Use This Photo
            </button>
          </div>
        </div>
      </div>

      {/* Supabase Config Modal */}
      {showConfigModal && (
        <SupabaseConfigModal
          onClose={() => setShowConfigModal(false)}
          onSaved={() => setHasSupabase(isSupabaseConfigured())}
        />
      )}
    </>
  );
};
