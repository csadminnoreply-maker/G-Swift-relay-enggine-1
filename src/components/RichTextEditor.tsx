import React, { useRef, useEffect, useState } from "react";
import { 
  Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, 
  List, ListOrdered, Link2, Type, Palette, Code, Eye, Eraser,
  ChevronDown, Sparkles, Briefcase, Zap, Smile, Target, Loader2
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  minHeight?: string;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = React.memo(({
  value,
  onChange,
  placeholder = "Tulis pesan Anda di sini...",
  minHeight = "200px"
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const [isHtmlMode, setIsHtmlMode] = useState(false);
  const [htmlValue, setHtmlValue] = useState(value);
  const [isImprovingTone, setIsImprovingTone] = useState(false);
  const [toneSuccessMsg, setToneSuccessMsg] = useState<string | null>(null);
  const [fitScale, setFitScale] = useState(1);
  const [activeFormat, setActiveFormat] = useState({
    bold: false,
    italic: false,
    underline: false,
  });

  // Calculate scaling for mobile viewports to fit the entire email draft neatly and centered
  useEffect(() => {
    const updateFitScale = () => {
      if (!containerRef.current) return;
      const availableWidth = containerRef.current.clientWidth - 20; // minus container padding & safe margins
      const baseWidth = 560; // Reference width for full email card template
      if (availableWidth > 0 && availableWidth < baseWidth) {
        // 0.92 multiplier gives comfortable padding on left and right edges
        const scale = Math.min(1, Math.max(0.35, ((availableWidth - 12) / baseWidth) * 0.92));
        setFitScale(scale);
      } else {
        setFitScale(1);
      }
    };

    updateFitScale();
    const ro = new ResizeObserver(updateFitScale);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener("resize", updateFitScale);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateFitScale);
    };
  }, []);

  // Keep raw HTML input in sync with value ONLY when transitioning to/from HTML mode
  useEffect(() => {
    if (isHtmlMode) {
      setHtmlValue(value);
    }
  }, [isHtmlMode, value]);

  // Handle setting initial value or external value changes without resetting cursor while typing
  useEffect(() => {
    if (editorRef.current) {
      if (document.activeElement !== editorRef.current && editorRef.current.innerHTML !== value) {
        editorRef.current.innerHTML = value;
      }
    }
  }, [value]);

  const handleInput = () => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      onChange(html);
      if (isHtmlMode) {
        setHtmlValue(html);
      }
    }
  };

  const executeCommand = (command: string, argument: string = "") => {
    document.execCommand(command, false, argument);
    if (editorRef.current) {
      editorRef.current.focus();
    }
    handleInput();
    updateActiveFormats();
  };

  const updateActiveFormats = () => {
    setActiveFormat((prev) => {
      const bold = document.queryCommandState("bold");
      const italic = document.queryCommandState("italic");
      const underline = document.queryCommandState("underline");
      if (prev.bold !== bold || prev.italic !== italic || prev.underline !== underline) {
        return { bold, italic, underline };
      }
      return prev;
    });
  };

  const handleEditorInteract = () => {
    updateActiveFormats();
  };

  const insertLink = () => {
    const url = prompt("Masukkan URL Link (contoh: https://bank.co.id):");
    if (url) {
      executeCommand("createLink", url);
    }
  };

  const setTextColor = (color: string) => {
    executeCommand("foreColor", color);
  };

  const setFontSize = (size: string) => {
    executeCommand("fontSize", size);
  };

  const handlePaste = () => {
    setTimeout(() => {
      handleInput();
    }, 50);
  };

  const handleHtmlChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newVal = e.target.value;
    setHtmlValue(newVal);
    onChange(newVal);
  };

  const handleImproveTone = async (toneKey: "professional" | "urgent" | "friendly" | "persuasive") => {
    if (isImprovingTone) return;

    let textToImprove = "";
    let isSelection = false;
    let selObj: Selection | null = null;
    let rangeObj: Range | null = null;

    if (typeof window !== "undefined") {
      selObj = window.getSelection();
      if (selObj && selObj.rangeCount > 0 && !selObj.isCollapsed) {
        textToImprove = selObj.toString();
        if (textToImprove.trim().length > 0) {
          isSelection = true;
          rangeObj = selObj.getRangeAt(0);
        }
      }
    }

    if (!isSelection || !textToImprove.trim()) {
      textToImprove = isHtmlMode ? htmlValue : (editorRef.current?.innerHTML || value);
    }

    if (!textToImprove || !textToImprove.trim()) return;

    setIsImprovingTone(true);

    try {
      const res = await fetch("/api/gemini/improve-tone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textToImprove, tone: toneKey })
      });

      const data = await res.json();
      if (data.improvedText) {
        const newText = data.improvedText;

        if (isSelection && selObj && rangeObj && !isHtmlMode) {
          selObj.removeAllRanges();
          selObj.addRange(rangeObj);
          document.execCommand("insertHTML", false, newText);
          handleInput();
        } else if (isHtmlMode) {
          setHtmlValue(newText);
          onChange(newText);
        } else {
          if (editorRef.current) {
            editorRef.current.innerHTML = newText;
          }
          onChange(newText);
        }

        const labels: Record<string, string> = {
          professional: "Profesional",
          urgent: "Mendesak (Urgent)",
          friendly: "Ramah & Hangat",
          persuasive: "Persuasif"
        };
        setToneSuccessMsg(`Nada draf disempurnakan ke '${labels[toneKey] || toneKey}' via Gemini AI!`);
        setTimeout(() => setToneSuccessMsg(null), 3500);
      }
    } catch (err) {
      console.error("Gagal meningkatkan tone:", err);
    } finally {
      setIsImprovingTone(false);
    }
  };

  return (
    <div className="rich-text-editor-container w-full h-full flex flex-col border border-slate-200 rounded-2xl bg-white overflow-hidden shadow-inner ring-1 ring-slate-100 min-w-0 max-w-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-1.5 bg-slate-50 border-b border-slate-200 select-none overflow-hidden min-w-0 max-w-full">
        {!isHtmlMode ? (
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar flex-1 whitespace-nowrap py-1 pr-2 scroll-smooth min-w-0">
            {/* Formatting Actions */}
            <button
              type="button"
              onClick={() => executeCommand("bold")}
              className={`p-1.5 rounded-lg transition-all cursor-pointer shrink-0 ${
                activeFormat.bold ? "bg-[#00aff0] text-white shadow-sm" : "text-slate-600 hover:bg-slate-200"
              }`}
              title="Tebal (Ctrl+B)"
            >
              <Bold className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => executeCommand("italic")}
              className={`p-1.5 rounded-lg transition-all cursor-pointer shrink-0 ${
                activeFormat.italic ? "bg-[#00aff0] text-white shadow-sm" : "text-slate-600 hover:bg-slate-200"
              }`}
              title="Miring (Ctrl+I)"
            >
              <Italic className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => executeCommand("underline")}
              className={`p-1.5 rounded-lg transition-all cursor-pointer shrink-0 ${
                activeFormat.underline ? "bg-[#00aff0] text-white shadow-sm" : "text-slate-600 hover:bg-slate-200"
              }`}
              title="Garis Bawah (Ctrl+U)"
            >
              <Underline className="w-4 h-4" />
            </button>

            <span className="w-px h-5 bg-slate-200 mx-1 shrink-0" />

            {/* Alignment */}
            <button
              type="button"
              onClick={() => executeCommand("justifyLeft")}
              className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 transition-all cursor-pointer shrink-0"
              title="Rata Kiri"
            >
              <AlignLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => executeCommand("justifyCenter")}
              className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 transition-all cursor-pointer shrink-0"
              title="Rata Tengah"
            >
              <AlignCenter className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => executeCommand("justifyRight")}
              className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 transition-all cursor-pointer shrink-0"
              title="Rata Kanan"
            >
              <AlignRight className="w-4 h-4" />
            </button>

            <span className="w-px h-5 bg-slate-200 mx-1 shrink-0" />

            {/* Lists */}
            <button
              type="button"
              onClick={() => executeCommand("insertUnorderedList")}
              className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 transition-all cursor-pointer shrink-0"
              title="Daftar Simbol"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => executeCommand("insertOrderedList")}
              className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 transition-all cursor-pointer shrink-0"
              title="Daftar Nomor"
            >
              <ListOrdered className="w-4 h-4" />
            </button>

            <span className="w-px h-5 bg-slate-200 mx-1 shrink-0" />

            {/* Font Size Dropdown */}
            <div className="relative group/size flex items-center shrink-0">
              <button
                type="button"
                className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 flex items-center gap-1 transition-all cursor-pointer shrink-0"
                title="Ukuran Font"
              >
                <Type className="w-4 h-4" />
                <ChevronDown className="w-3 h-3" />
              </button>
              <div className="absolute top-full left-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-xl py-1 z-50 hidden group-hover/size:block min-w-[120px]">
                {[
                  { label: "Sangat Kecil", size: "1" },
                  { label: "Kecil", size: "2" },
                  { label: "Normal", size: "3" },
                  { label: "Sedang", size: "4" },
                  { label: "Besar", size: "5" },
                  { label: "Sangat Besar", size: "6" },
                  { label: "Raksasa", size: "7" }
                ].map((item) => (
                  <button
                    key={item.size}
                    type="button"
                    onClick={() => setFontSize(item.size)}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Text Color Dropdown */}
            <div className="relative group/color flex items-center shrink-0">
              <button
                type="button"
                className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 flex items-center gap-1 transition-all cursor-pointer shrink-0"
                title="Warna Teks"
              >
                <Palette className="w-4 h-4" />
                <ChevronDown className="w-3 h-3" />
              </button>
              <div className="absolute top-full left-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-xl p-2 z-50 hidden group-hover/color:block">
                <div className="grid grid-cols-5 gap-1.5 min-w-[140px]">
                  {[
                    "#000000", "#475569", "#dc2626", "#ea580c", "#ca8a04",
                    "#16a34a", "#059669", "#0284c7", "#2563eb", "#7c3aed",
                    "#db2777", "#ffffff", "#f1f5f9", "#fee2e2", "#dcfce7"
                  ].map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setTextColor(color)}
                      style={{ backgroundColor: color }}
                      className="w-5 h-5 rounded border border-slate-300 hover:scale-110 active:scale-95 transition-all cursor-pointer"
                      title={color}
                    />
                  ))}
                </div>
              </div>
            </div>

            <span className="w-px h-5 bg-slate-200 mx-1 shrink-0" />

            {/* Link & Clear */}
            <button
              type="button"
              onClick={insertLink}
              className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 transition-all cursor-pointer shrink-0"
              title="Sisipkan Link"
            >
              <Link2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => executeCommand("removeFormat")}
              className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 transition-all cursor-pointer shrink-0"
              title="Hapus Format"
            >
              <Eraser className="w-4 h-4" />
            </button>

            <span className="w-px h-5 bg-slate-200 mx-1 shrink-0" />

            {/* Gemini AI Improve Tone Dropdown */}
            <div className="relative group/tone flex items-center shrink-0">
              <button
                type="button"
                disabled={isImprovingTone}
                className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-50 to-amber-100/80 hover:from-amber-100 hover:to-amber-200 text-amber-900 border border-amber-300/80 flex items-center gap-1.5 transition-all cursor-pointer shrink-0 font-medium text-xs shadow-xs"
                title="Ubah & Sempurnakan Nada Bahasa dengan Gemini AI"
              >
                {isImprovingTone ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-600" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-amber-600 fill-amber-300" />
                )}
                <span className="text-xs font-semibold text-amber-950 hidden xs:inline">
                  {isImprovingTone ? "Proses..." : "Ubah Nada"}
                </span>
                <ChevronDown className="w-3 h-3 text-amber-700" />
              </button>

              <div className="absolute top-full left-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 z-50 hidden group-hover/tone:block min-w-[210px]">
                <div className="px-2.5 py-1 text-[10px] font-bold text-amber-800 bg-amber-50 rounded-md mb-1.5 uppercase tracking-wider flex items-center justify-between">
                  <span>Gemini Tone Improver</span>
                  <Sparkles className="w-3 h-3 text-amber-600" />
                </div>
                
                <button
                  type="button"
                  onClick={() => handleImproveTone("professional")}
                  className="w-full text-left px-2.5 py-2 hover:bg-slate-50 rounded-lg flex items-center gap-2.5 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
                >
                  <Briefcase className="w-4 h-4 text-blue-600 shrink-0" />
                  <div>
                    <div className="font-semibold text-slate-800">Lebih Profesional</div>
                    <div className="text-[10px] text-slate-500">Bahasa bisnis formal & sopan</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleImproveTone("urgent")}
                  className="w-full text-left px-2.5 py-2 hover:bg-slate-50 rounded-lg flex items-center gap-2.5 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
                >
                  <Zap className="w-4 h-4 text-rose-600 shrink-0" />
                  <div>
                    <div className="font-semibold text-slate-800">Lebih Mendesak (Urgent)</div>
                    <div className="text-[10px] text-slate-500">Urgensi tinggi & panggilan bertindak</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleImproveTone("friendly")}
                  className="w-full text-left px-2.5 py-2 hover:bg-slate-50 rounded-lg flex items-center gap-2.5 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
                >
                  <Smile className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <div className="font-semibold text-slate-800">Lebih Ramah & Hangat</div>
                    <div className="text-[10px] text-slate-500">Komunikatif & mudah dipahami</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleImproveTone("persuasive")}
                  className="w-full text-left px-2.5 py-2 hover:bg-slate-50 rounded-lg flex items-center gap-2.5 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
                >
                  <Target className="w-4 h-4 text-purple-600 shrink-0" />
                  <div>
                    <div className="font-semibold text-slate-800">Lebih Persuasif</div>
                    <div className="text-[10px] text-slate-500">Memikat & menonjolkan manfaat</div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-hidden pr-2">
            <span className="text-[9px] sm:text-[10px] font-bold text-[#008cc3] bg-sky-50 px-2 py-1 rounded border border-sky-200 uppercase tracking-wider block truncate shadow-sm">
              Mode Editor HTML (Kode Sumber)
            </span>
          </div>
        )}

        <div className="flex items-center shrink-0 border-l border-slate-200 pl-1.5 gap-1">
          {/* HTML Source Toggle */}
          <button
            type="button"
            onClick={() => setIsHtmlMode(!isHtmlMode)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-200/80 hover:bg-slate-300 text-slate-700 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer shrink-0"
            title={isHtmlMode ? "Beralih ke Visual" : "Beralih ke Kode HTML"}
          >
            {isHtmlMode ? (
              <>
                <Eye className="w-3.5 h-3.5" /> <span className="hidden xs:inline">Visual</span>
              </>
            ) : (
              <>
                <Code className="w-3.5 h-3.5" /> <span className="hidden xs:inline">HTML</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Editor Content Area */}
      <div 
        ref={containerRef}
        className="relative flex-1 overflow-y-auto overflow-x-hidden w-full max-w-full min-w-0 bg-slate-100/60 p-2 sm:p-4 flex flex-col items-center justify-start"
        style={{ minHeight }}
      >
        {/* Tone Improvement Toast Notification */}
        {toneSuccessMsg && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-amber-600 to-amber-500 text-white text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-lg border border-amber-300/40 flex items-center gap-1.5 animate-fade-in pointer-events-none">
            <Sparkles className="w-3.5 h-3.5 fill-amber-200 shrink-0" />
            <span>{toneSuccessMsg}</span>
          </div>
        )}
        
        {!isHtmlMode ? (
          <div 
            className="w-full flex flex-col items-center justify-start transition-all"
            style={{
              width: "100%",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "flex-start",
            }}
          >
            <div
              style={{
                zoom: fitScale < 1 ? fitScale : undefined,
                width: fitScale < 1 ? "520px" : "100%",
                maxWidth: fitScale < 1 ? "520px" : "520px",
                minWidth: fitScale < 1 ? "520px" : "0px",
                margin: "0 auto",
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div
                ref={editorRef}
                contentEditable
                onInput={handleInput}
                onPaste={handlePaste}
                onKeyUp={handleEditorInteract}
                onMouseUp={handleEditorInteract}
                onFocus={handleEditorInteract}
                className="bg-white p-3 sm:p-5 shadow-sm rounded-2xl border border-slate-200/90 text-slate-800 text-sm focus:outline-none leading-relaxed select-text w-full max-w-full box-border"
                style={{ 
                  minHeight: fitScale < 1 ? `calc(${minHeight} / ${fitScale})` : minHeight,
                  margin: "0 auto"
                }}
                data-placeholder={placeholder}
              />
            </div>
          </div>
        ) : (
          <div className="w-full max-w-[540px] mx-auto flex flex-col items-center">
            <textarea
              value={htmlValue}
              onChange={handleHtmlChange}
              placeholder={placeholder}
              className="w-full h-full min-h-[inherit] max-w-full p-3 text-slate-100 text-xs font-mono focus:outline-none bg-[#040914] resize-none leading-relaxed tracking-wide rounded-2xl border border-slate-800 shadow-sm box-border"
              style={{ minHeight }}
            />
          </div>
        )}
      </div>

      {/* Styles to protect circle badges and ensure 100% natural mobile fit */}
      <style>{`
        /* Hide scrollbars */
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #94a3b8;
          cursor: text;
        }
        .rich-text-editor-container {
          display: flex;
          flex-direction: column;
          height: 100%;
          width: 100%;
          max-width: 100%;
          box-sizing: border-box;
        }
        [contenteditable] {
          outline: none;
          box-sizing: border-box !important;
          width: 100% !important;
          max-width: 100% !important;
          word-break: break-word !important;
          overflow-wrap: anywhere !important;
        }
        [contenteditable] * {
          box-sizing: border-box !important;
        }

        /* 1. ANTI-OVAL BADGE FIX: Circular checkmark icons MUST stay round and never stretch */
        [contenteditable] [style*="border-radius: 50%"],
        [contenteditable] [style*="border-radius:50%"],
        [contenteditable] [style*="border-radius: 100%"],
        [contenteditable] [style*="border-radius:100%"],
        [contenteditable] .rounded-full {
          width: 48px !important;
          height: 48px !important;
          min-width: 48px !important;
          max-width: 48px !important;
          min-height: 48px !important;
          max-height: 48px !important;
          aspect-ratio: 1 / 1 !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          border-radius: 50% !important;
          margin-left: auto !important;
          margin-right: auto !important;
          text-align: center !important;
          line-height: 48px !important;
          box-sizing: border-box !important;
        }

        [contenteditable] td[style*="border-radius: 50%"],
        [contenteditable] td[style*="border-radius:50%"] {
          display: inline-block !important;
          width: 52px !important;
          height: 52px !important;
          min-width: 52px !important;
          max-width: 52px !important;
          min-height: 52px !important;
          max-height: 52px !important;
          border-radius: 50% !important;
          text-align: center !important;
          vertical-align: middle !important;
          line-height: 52px !important;
          padding: 0 !important;
          margin: 0 auto !important;
          aspect-ratio: 1 / 1 !important;
        }

        [contenteditable] table:has(td[style*="border-radius: 50%"]),
        [contenteditable] table:has(td[style*="border-radius:50%"]) {
          width: auto !important;
          max-width: 60px !important;
          margin: 16px auto !important;
        }

        /* 2. Responsive Email Container Layout - Force strict centering and responsive bounds */
        [contenteditable] table,
        [contenteditable] table[width],
        [contenteditable] table[style] {
          width: 100% !important;
          max-width: 100% !important;
          min-width: 0 !important;
          border-collapse: collapse !important;
          box-sizing: border-box !important;
          margin-left: auto !important;
          margin-right: auto !important;
        }
        [contenteditable] .email-card,
        [contenteditable] div.email-card,
        [contenteditable] div[style*="width: 520px"],
        [contenteditable] div[style*="width:520px"],
        [contenteditable] div[style*="width: 600px"],
        [contenteditable] div[style*="width:600px"] {
          width: 100% !important;
          max-width: 100% !important;
          min-width: 0 !important;
          margin-left: auto !important;
          margin-right: auto !important;
          box-sizing: border-box !important;
        }
        [contenteditable] td,
        [contenteditable] th {
          word-break: break-word !important;
          overflow-wrap: anywhere !important;
        }
        [contenteditable] img,
        [contenteditable] video,
        [contenteditable] svg {
          max-width: 100% !important;
          height: auto !important;
          object-fit: contain !important;
          display: inline-block !important;
          vertical-align: middle !important;
        }
        [contenteditable] ul {
          list-style-type: disc !important;
          padding-left: 20px !important;
          margin: 8px 0 !important;
        }
        [contenteditable] ol {
          list-style-type: decimal !important;
          padding-left: 20px !important;
          margin: 8px 0 !important;
        }
        [contenteditable] blockquote {
          border-left: 3px solid #cbd5e1;
          padding-left: 12px;
          color: #475569;
          margin: 8px 0;
        }
      `}</style>
    </div>
  );
});
