"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import {
  Rocket,
  Receipt,
  Sparkles,
  LifeBuoy,
  X,
  ArrowUpRight,
  Check,
} from "lucide-react";

/**
 * Official WhatsApp Vector Brand Icon
 */
function WhatsAppIcon({
  className = "w-6 h-6",
  size,
  centerCircle = false,
}: {
  className?: string;
  size?: number;
  centerCircle?: boolean;
}) {
  return (
    <svg
      viewBox={"0 0 24 24"}
      width={size ?? "100%"}
      height={size ?? "100%"}
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.82 11.82 0 00-3.48-8.413z" />
    </svg>
  );
}

const WHATSAPP_PHONE_NUMBER = "923140262087";

type CustomerIntent =
  | "start-project"
  | "get-quotation"
  | "explore-services"
  | "client-support";

interface IntentOption {
  id: CustomerIntent;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  baseMessage: string;
}

const INTENT_OPTIONS: IntentOption[] = [
  {
    id: "start-project",
    title: "Start a Project",
    icon: Rocket,
    baseMessage:
      "Hi Ceasiun team! I visited your website and I'm interested in starting a new project. I'd like to discuss my requirements and get a quotation. Could you guide me through the next steps?",
  },
  {
    id: "get-quotation",
    title: "Get a Quotation",
    icon: Receipt,
    baseMessage:
      "Hi Ceasiun team! I visited your website and would like to request a quotation for your services. I'd like to discuss my requirements and understand the estimated project cost.",
  },
  {
    id: "explore-services",
    title: "Explore Our Services",
    icon: Sparkles,
    baseMessage:
      "Hi Ceasiun team! I came across your website and would like to learn more about your services. Could you help me identify the right solution for my business?",
  },
  {
    id: "client-support",
    title: "Existing Client Support",
    icon: LifeBuoy,
    baseMessage:
      "Hi Ceasiun team! I'm an existing client and would like assistance regarding my project or services.",
  },
];

export function WhatsAppContactWidget() {
  const pathname = usePathname();
  const [mounted, setMounted] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);
  const [selectedIntent, setSelectedIntent] =
    React.useState<CustomerIntent>("start-project");
  const [details, setDetails] = React.useState("");
  const [isHovered, setIsHovered] = React.useState(false);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const launcherRef = React.useRef<HTMLButtonElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);

  // Avoid SSR hydration issues
  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Close panel on outside click
  React.useEffect(() => { 
    if (!isOpen) return;

    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isOpen]);

  // Handle keyboard navigation (Escape to close and return focus)
  React.useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Hide on deep CRM portal pages
  const isCrmRoute = pathname?.startsWith("/crm");
  if (!mounted || isCrmRoute) {
    return null;
  }

  const handleToggle = () => {
    setIsOpen((prev) => !prev);
  };

  const handleClose = () => {
    setIsOpen(false);
    launcherRef.current?.focus();
  };

  const handleContinue = () => {
    const activeOption =
      INTENT_OPTIONS.find((opt) => opt.id === selectedIntent) ||
      INTENT_OPTIONS[0];

    let fullMessage = activeOption.baseMessage;
    const trimmedDetails = details.trim();
    if (trimmedDetails) {
      fullMessage += `\n\nProject Details: ${trimmedDetails}`;
    }

    const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(
      fullMessage
    )}`;

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      {/* Scoped CSS to override aggressive global button border-radius */}
      <style>{`
        .wa-circle-btn, [data-wa-circle] {
          border-radius: 9999px !important;
        }
        .wa-card-btn, [data-wa-card] {
          border-radius: 12px !important;
        }
        .wa-cta-btn, [data-wa-cta] {
          border-radius: 12px !important;
        }
        .wa-panel-box, [data-wa-panel] {
          border-radius: 18px !important;
        }
      `}</style>

      <div
        ref={containerRef}
        className="fixed z-50 flex flex-col items-end pointer-events-none select-none"
        style={{
          right: "max(1rem, env(safe-area-inset-right, 16px))",
          bottom: "max(1rem, env(safe-area-inset-bottom, 16px))",
        }}
      >
        {/* Interactive Contact Panel */}
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="false"
          aria-label="Contact Ceasiun on WhatsApp"
          className={`w-[calc(100vw-32px)] sm:w-[360px] max-w-[380px] mb-3 transition-all duration-300 ease-out origin-bottom-right ${
            isOpen
              ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
              : "opacity-0 translate-y-4 scale-95 pointer-events-none"
          }`}
          style={{
            visibility: isOpen ? "visible" : "hidden",
            maxHeight: "calc(100vh - 96px)",
          }}
        >
          <div
            data-wa-panel
            className="wa-panel-box bg-[#0c141e]/95 backdrop-blur-xl border border-white/12 shadow-[0_24px_60px_rgba(0,0,0,0.85),0_0_25px_rgba(0,229,191,0.08)] overflow-hidden flex flex-col max-h-[calc(100vh-96px)]"
            style={{ borderRadius: "18px" }}
          >
            {/* Panel Header */}
            <div className="p-4 sm:p-5 pb-3 sm:pb-3.5 border-b border-white/8 bg-gradient-to-b from-white/[0.04] to-transparent shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded-md bg-[#25D366]/15 border border-[#25D366]/30 flex items-center justify-center text-[#25D366]"
                    style={{ borderRadius: "6px" }}
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[11px] font-bold tracking-wider text-[#00e5bf] uppercase">
                    Ceasiun
                  </span>
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded text-white/50 bg-white/5 border border-white/10"
                    style={{ borderRadius: "4px" }}
                  >
                    Official
                  </span>
                </div>
                <button
                  type="button"
                  data-wa-circle
                  onClick={handleClose}
                  aria-label="Close contact panel"
                  className="wa-circle-btn w-7 h-7 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  style={{ borderRadius: "9999px" }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <h3 className="text-[17px] font-semibold text-white tracking-tight mt-2.5 leading-snug">
                Let&apos;s Talk About Your Project
              </h3>
              <p className="text-[12.5px] text-white/65 mt-1 leading-relaxed">
                Tell us what you&apos;re looking for, and let&apos;s find the right
                solution for your business.
              </p>
            </div>

            {/* Panel Body (Scrollable if height constrained on small devices) */}
            <div className="p-4 sm:p-5 pt-3.5 sm:pt-4 space-y-3.5 overflow-y-auto overscroll-contain">
              {/* Customer Intent Selection */}
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-white/50 mb-2">
                  How can we help you?
                </p>
                <div
                  className="grid grid-cols-2 gap-2"
                  role="radiogroup"
                  aria-label="How can we help you?"
                >
                  {INTENT_OPTIONS.map((opt) => {
                    const isSelected = selectedIntent === opt.id;
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-wa-card
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => setSelectedIntent(opt.id)}
                        className={`wa-card-btn relative flex flex-col items-start p-2.5 rounded-xl border text-left transition-all duration-150 cursor-pointer ${
                          isSelected
                            ? "bg-[#00e5bf]/12 border-[#00e5bf] text-white shadow-[0_0_14px_rgba(0,229,191,0.18)]"
                            : "bg-white/[0.02] border-white/10 text-white/70 hover:bg-white/[0.06] hover:text-white hover:border-white/20"
                        }`}
                        style={{ borderRadius: "12px" }}
                      >
                        <div className="flex items-center justify-between w-full mb-1">
                          <Icon
                            className={`w-4 h-4 ${
                              isSelected ? "text-[#00e5bf]" : "text-white/50"
                            }`}
                          />
                          {isSelected && (
                            <span
                              className="w-3.5 h-3.5 rounded-full bg-[#00e5bf] flex items-center justify-center text-[#070a0e]"
                              style={{ borderRadius: "9999px" }}
                            >
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </span>
                          )}
                        </div>
                        <span className="text-[12px] font-medium leading-tight">
                          {opt.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Project Details */}
              <div className="space-y-1.5">
                <label
                  htmlFor="wa-project-details"
                  className="block text-[11px] font-medium text-white/70"
                >
                  Tell us a little more (optional)
                </label>
                <textarea
                  id="wa-project-details"
                  rows={2}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="e.g. I need a business website for my company..."
                  className="w-full text-[12px] bg-[#070a0e] border border-white/12 rounded-lg p-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-[#00e5bf] focus:ring-1 focus:ring-[#00e5bf]/50 transition-all resize-none"
                  style={{ borderRadius: "8px" }}
                />
              </div>

              {/* Primary Action Button */}
              <button
                type="button"
                data-wa-cta
                onClick={handleContinue}
                className="wa-cta-btn w-full py-3 px-4 font-semibold text-[13.5px] text-[#070a0e] bg-[#00e5bf] hover:bg-[#00d0ad] active:scale-[0.99] transition-all duration-150 flex items-center justify-center gap-2 shadow-[0_4px_20px_rgba(0,229,191,0.25)] cursor-pointer"
                style={{ borderRadius: "12px" }}
              >
                <WhatsAppIcon className="w-4 h-4 text-[#070a0e]" />
                <span>Continue to WhatsApp</span>
                <ArrowUpRight className="w-4 h-4 ml-0.5 text-[#070a0e]/80" />
              </button>

              {/* Footer Trust Indicator */}
              <div className="flex items-center justify-center gap-1.5 text-[10.5px] text-white/40 pt-0.5 pb-0.5">
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[#25D366]"
                  style={{ borderRadius: "9999px" }}
                />
                <span>Direct connection to official Ceasiun WhatsApp</span>
              </div>
            </div>
          </div>
        </div>

        {/* Floating WhatsApp Launcher */}
        <div className="relative flex items-center justify-end pointer-events-auto">
          {/* Desktop Hover Tooltip */}
          {!isOpen && isHovered && (
            <div
              role="tooltip"
              className="hidden md:flex absolute right-[72px] bg-[#0c141e]/95 backdrop-blur-md text-white text-[12px] font-medium py-1.5 px-3 rounded-full border border-white/15 shadow-xl whitespace-nowrap items-center gap-1.5 pointer-events-none animate-in fade-in zoom-in-95 duration-150"
              style={{ borderRadius: "9999px" }}
            >
              <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366]" />
              <span>Chat with us on WhatsApp</span>
            </div>
          )}

          <button
            ref={launcherRef}
            type="button"
            data-wa-circle
            onClick={handleToggle}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            aria-expanded={isOpen}
            aria-haspopup="dialog"
            aria-label={
              isOpen ? "Close WhatsApp contact panel" : "Chat with us on WhatsApp"
            }
            className={`wa-circle-btn group relative w-14 h-14 md:w-[62px] md:h-[62px] bg-[#0c141e] border flex items-center justify-center transition-all duration-200 cursor-pointer overflow-hidden ${
              isOpen
                ? "border-[#00e5bf]/70 shadow-[0_8px_32px_rgba(0,0,0,0.7),0_0_24px_rgba(0,229,191,0.35)] scale-100"
                : "border-white/15 hover:border-[#00e5bf]/60 shadow-[0_8px_30px_rgba(0,0,0,0.6),0_0_20px_rgba(0,229,191,0.2)] hover:shadow-[0_8px_35px_rgba(0,0,0,0.7),0_0_28px_rgba(0,229,191,0.35)] hover:scale-105 active:scale-95"
            }`}
            style={{ borderRadius: "9999px" }}
          >
            {/* Subtle cyan glow halo */}
            <div
              data-wa-circle
              className="absolute inset-0 bg-[#00e5bf]/10 group-hover:bg-[#00e5bf]/20 transition-all duration-300 pointer-events-none"
              style={{ borderRadius: "9999px" }}
            />

            {/* Morphing icon: WhatsApp icon when closed, Close (X) when open */}
            <div className="relative z-10 flex items-center justify-center">
              {isOpen ? (
                <X className="w-6 h-6 text-white transition-transform duration-200 rotate-0" />
              ) : (
                <WhatsAppIcon centerCircle className="w-7 h-7 md:w-8 md:h-8 text-[#25D366] transition-transform duration-200 group-hover:scale-110" />
              )}
            </div>
          </button>
        </div>
      </div>
    </>
  );
}
