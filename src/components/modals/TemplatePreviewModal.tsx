import React from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { X, Send, ExternalLink } from "lucide-react";
import { EmailTemplate } from "../../types";
import { getHtmlLinks } from "../../lib/utils";

interface TemplatePreviewModalProps {
  previewTemplate: EmailTemplate | null;
  setPreviewTemplate: (template: EmailTemplate | null) => void;
  setActiveTab: (tab: "send" | "templates" | "terminal" | "accounts") => void;
}

export const TemplatePreviewModal: React.FC<TemplatePreviewModalProps> = ({
  previewTemplate,
  setPreviewTemplate,
  setActiveTab,
}) => {
  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {previewTemplate && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-2 sm:p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto left-0 top-0 right-0 bottom-0 w-full h-full max-w-full">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white/95 backdrop-blur-md w-[95%] sm:w-full max-w-2xl mx-auto rounded-[24px] border border-slate-200 shadow-2xl overflow-hidden flex flex-col my-auto max-h-[92dvh] text-slate-800"
          >
            <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex flex-col gap-2 shrink-0">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-tight">
                    {previewTemplate.name}
                  </h3>
                  <p className="text-[10px] text-slate-500 font-bold truncate">
                    {previewTemplate.subject}
                  </p>
                </div>
                <button 
                  onClick={() => setPreviewTemplate(null)}
                  className="p-1 hover:bg-slate-100 rounded-full"
                >
                  <X className="w-5 h-5 text-slate-400 hover:text-slate-700" />
                </button>
              </div>

              {/* Dynamic Flexible Link Detector */}
              {(() => {
                const detectedLinks = getHtmlLinks(previewTemplate.message);
                if (detectedLinks.length === 0) return null;
                return (
                  <div className="pt-2 border-t border-slate-200/60 flex flex-col gap-1">
                    <div className="text-[9px] font-black text-[#00aff0] uppercase tracking-wider flex items-center gap-1">
                      <span>🔗 Link Terdeteksi (Buka di Tab Baru / Bebas Hambatan):</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 max-h-[64px] overflow-y-auto pr-1 py-0.5">
                      {detectedLinks.map((link, idx) => (
                        <a
                          key={idx}
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200 text-[10px] text-[#008cc3] font-black hover:bg-sky-100 hover:text-[#00aff0] transition-colors shrink-0 max-w-full cursor-pointer"
                        >
                          <span className="truncate max-w-[150px]">{link.text}</span>
                          <ExternalLink className="w-2.5 h-2.5 opacity-70 shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="flex-1 overflow-hidden p-1.5 sm:p-4 bg-slate-100 flex flex-col min-h-[360px] w-full max-w-full">
              <iframe
                title="Real Template Preview"
                srcDoc={`
                  <!DOCTYPE html>
                  <html>
                    <head>
                      <meta charset="utf-8">
                      <meta name="viewport" content="width=device-width, initial-scale=1.0">
                      <style>
                        * {
                          box-sizing: border-box !important;
                        }
                        html, body {
                          margin: 0;
                          padding: 10px 4px;
                          width: 100% !important;
                          min-height: 100%;
                          background-color: #f8fafc;
                          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                          color: #333333;
                          overflow-x: hidden !important;
                          display: flex;
                          flex-direction: column;
                          align-items: center;
                          justify-content: flex-start;
                        }
                        #email-root {
                          width: 100%;
                          max-width: 520px;
                          margin: 0 auto;
                          box-sizing: border-box;
                          display: flex;
                          flex-direction: column;
                          align-items: center;
                        }
                        img, video, svg {
                          max-width: 100% !important;
                          height: auto !important;
                          object-fit: contain;
                        }
                        table, table[width], table[style] {
                          width: 100% !important;
                          max-width: 100% !important;
                          min-width: 0 !important;
                          margin-left: auto !important;
                          margin-right: auto !important;
                          border-collapse: collapse !important;
                          box-sizing: border-box !important;
                        }
                        .email-card, div.email-card,
                        div[style*="width: 520px"], div[style*="width:520px"],
                        div[style*="width: 600px"], div[style*="width:600px"] {
                          width: 100% !important;
                          max-width: 100% !important;
                          min-width: 0 !important;
                          margin-left: auto !important;
                          margin-right: auto !important;
                          box-sizing: border-box !important;
                        }
                        td, th {
                          word-break: break-word !important;
                          overflow-wrap: anywhere !important;
                        }
                        
                        /* Anti-Oval Badge Fix for Circular Checkmarks */
                        [style*="border-radius: 50%"],
                        [style*="border-radius:50%"],
                        [style*="border-radius: 100%"],
                        [style*="border-radius:100%"] {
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
                        }
                        td[style*="border-radius: 50%"],
                        td[style*="border-radius:50%"] {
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
                        table:has(td[style*="border-radius: 50%"]),
                        table:has(td[style*="border-radius:50%"]) {
                          width: auto !important;
                          max-width: 60px !important;
                          margin: 16px auto !important;
                        }
                      </style>
                    </head>
                    <body>
                      <div id="email-root">
                        ${previewTemplate.message}
                      </div>
                      <script>
                        function autoScalePreview() {
                          var root = document.getElementById('email-root');
                          if (!root) return;
                          var viewportWidth = window.innerWidth;
                          var targetWidth = 560;
                          if (viewportWidth > 0 && viewportWidth < targetWidth) {
                            var scale = Math.max(0.35, Math.min(1, ((viewportWidth - 24) / targetWidth) * 0.92));
                            if ('zoom' in document.body.style) {
                              document.body.style.zoom = scale;
                            } else {
                              root.style.width = '520px';
                              root.style.transformOrigin = 'top center';
                              root.style.transform = 'scale(' + scale + ')';
                            }
                          } else {
                            if ('zoom' in document.body.style) {
                              document.body.style.zoom = '1';
                            }
                            root.style.transform = 'none';
                          }
                        }

                        window.addEventListener('resize', autoScalePreview);
                        window.addEventListener('load', autoScalePreview);
                        autoScalePreview();
                        setTimeout(autoScalePreview, 50);
                        setTimeout(autoScalePreview, 250);

                        var anchors = document.getElementsByTagName('a');
                        for (var i = 0; i < anchors.length; i++) {
                          anchors[i].setAttribute('target', '_blank');
                          anchors[i].setAttribute('rel', 'noopener noreferrer');
                        }
                      </script>
                    </body>
                  </html>
                `}
                className="w-full flex-1 border-0 rounded-2xl bg-white shadow-inner max-w-full"
                sandbox="allow-popups allow-scripts"
              />
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex gap-3 shrink-0">
              <button 
                onClick={() => setPreviewTemplate(null)}
                className="flex-1 py-3 text-[11px] font-black text-slate-500 hover:bg-slate-100 rounded-xl border border-slate-200 transition-all uppercase tracking-wider"
              >
                TUTUP
              </button>
              <button 
                onClick={() => {
                  window.dispatchEvent(new CustomEvent("use-template", { detail: previewTemplate }));
                  setActiveTab("send");
                  setPreviewTemplate(null);
                }}
                className="flex-1 py-3 bg-[#00aff0] hover:bg-[#009bc3] text-white text-[11px] font-black rounded-xl border border-[#008cc3] transition-all flex items-center justify-center gap-2 shadow-md shadow-[#00aff0]/20 uppercase tracking-wider"
              >
                <Send className="w-3.5 h-3.5" /> GUNAKAN SEKARANG
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
