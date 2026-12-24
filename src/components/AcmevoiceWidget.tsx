import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useLocalParticipant,
  useRoomContext,
  useDataChannel
} from "@livekit/components-react";
import { RoomEvent, type TranscriptionSegment, type Participant } from "livekit-client";

import { WidgetState, type TranscriptMessage } from "@/types";
import { MicrophoneIcon } from "./icons/MicrophoneIcon";
import { HangUpIcon } from "./icons/HangUpIcon";
import { ChevronDownIcon } from "./icons/ChevronDownIcon";
import { ChevronUpIcon } from "./icons/ChevronUpIcon";
import { VolumeIcon } from "./icons/VolumeIcon";
import { CalendarIcon } from "./icons/CalendarIcon";
import { AcmevoiceTalkIcon } from "./icons/AcmevoiceTalkIcon";
import { SendIcon } from "./icons/SendIcon";

type UserIdentity = {
  identity: string;
  email: string;
  name: string;
};

type TranscriptItem = TranscriptMessage & {
  _k: string;
  _final: boolean;
};

const isUuidLike = (s: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    (s || "").trim()
  );

const MicToggleLocal: React.FC = () => {
  const { localParticipant } = useLocalParticipant();
  const [muted, setMuted] = useState(false);

  const toggleMute = async () => {
    if (!localParticipant) return;
    const nextMuted = !muted;
    await localParticipant.setMicrophoneEnabled(!nextMuted);
    setMuted(nextMuted);
  };

  return (
    <button
      onClick={toggleMute}
      disabled={!localParticipant}
      className={`transition-opacity ${!localParticipant ? "opacity-40 cursor-not-allowed" : "opacity-100"
        }`}
      aria-label={muted ? "Unmute" : "Mute"}
      type="button"
    >
      {/* pass muted prop and toggle color to red when muted */}
      <MicrophoneIcon
        muted={muted}
        className={`h-5 w-5 ${muted ? "text-red-500" : "text-gray-500"}`}
      />
    </button>
  );
};

export function ConversationPrinter() {
  const room = useRoomContext();


  useEffect(() => {
    console.log("[ConversationPrinter] mounted");
    console.log("[UI] room.name =", room.name);
  }, [room]);

  // Print ALL data messages (agent events / JSON)
  useDataChannel(undefined, (msg) => {
    const raw = new TextDecoder().decode(msg.payload);
    console.log("ConversationPrinter mounted", raw);
    console.log(
      `[DATA] topic=${msg.topic ?? "none"} from=${msg.from?.identity ?? "unknown"} raw=`,
      raw
    );
  });

  // Print ALL transcriptions (if they are being produced)
  useEffect(() => {
    const onTr = (segments: any[], participant: any) => {
      for (const s of segments) {
        console.log(
          `[TRANSCRIPT] ${participant?.identity ?? "unknown"}: ${s.text} (final=${s.final})`
        );
      }
    };

    room.on(RoomEvent.TranscriptionReceived, onTr);
    return () => {
      room.off(RoomEvent.TranscriptionReceived, onTr);
    };
  }, [room]);

  return null;
}

export function PrintAllDataMessages() {
  useDataChannel(undefined, (msg) => {
    const raw = new TextDecoder().decode(msg.payload);
    console.log("ConversationPrinter mounted");
    console.log(
      `[DATA] topic=${msg.topic ?? "none"} from=${msg.from?.identity ?? "unknown"} raw=`,
      raw
    );

    // optional: try parsing JSON
    try {
      console.log("[DATA] parsed=", JSON.parse(raw));
    } catch {
      // ignore if not json
    }
  });

  return null;
}

const MicTogglePlaceholder: React.FC = () => (
  <button
    disabled
    className="opacity-40 cursor-not-allowed transition-opacity"
    aria-label="Mute (not connected)"
    type="button"
  >
    {/* placeholder shows muted (red slash) but lighter color */}
    <MicrophoneIcon muted={true} className="h-5 w-5 text-red-300" />
  </button>
);

/* LivekitTranscriptionListener (same logic as provided) */
const LivekitTranscriptionListener: React.FC<{
  onUpsert: (m: { key: string; speaker: string; text: string; isFinal: boolean }) => void;
  publisherRef?: React.MutableRefObject<((text: string) => Promise<void>) | null>;
}> = ({ onUpsert, publisherRef }) => {
  const room = useRoomContext();
  const activeKeyByParticipantSidRef = useRef<Map<string, string>>(new Map());
  const segIdToKeyRef = useRef<Map<string, string>>(new Map());
  const recentFinalSigRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    if (!room) {
      if (publisherRef) publisherRef.current = null;
      return;
    }

    if (publisherRef) {
      publisherRef.current = async (text: string) => {
        const lp: any = room.localParticipant as any;
        if (!lp) return;
        if (typeof lp.sendText === "function") {
          try {
            await lp.sendText(text, { topic: "lk.chat" });
            return;
          } catch {
            await lp.sendText(text);
            return;
          }
        }
        if (typeof lp.publishData === "function") {
          const payload = new TextEncoder().encode(text);
          try {
            await lp.publishData(payload, { reliable: true, topic: "lk.chat" });
          } catch {
            await lp.publishData(payload, { reliable: true });
          }
        }
      };
    }

    const handler = (segments: TranscriptionSegment[], participant?: Participant) => {
      for (const seg of segments || []) {
        const text = String((seg as any)?.text ?? "").trim();
        if (!text) continue;

        const segParticipantSid =
          (participant as any)?.sid ||
          (participant as any)?.identity ||
          String((seg as any)?.participantSid ?? (seg as any)?.participantIdentity ?? (seg as any)?.speaker ?? "") ||
          "unknown";

        const segIdentity =
          String((participant as any)?.identity ?? "") ||
          String((seg as any)?.participantIdentity ?? "");

        if (text === segIdentity) continue;
        if (isUuidLike(text)) continue;

        const speaker =
          (room.localParticipant &&
            (segParticipantSid === room.localParticipant.sid ||
              segParticipantSid === room.localParticipant.identity)) ||
            (participant && (participant as any)?.identity === room.localParticipant?.identity)
            ? "You"
            : "ACMEVOICE";

        const segId = String((seg as any)?.id ?? "");
        const isFinal = Boolean((seg as any)?.final ?? (seg as any)?.isFinal ?? false);

        let key = segId ? segIdToKeyRef.current.get(segId) || "" : "";
        if (!key) key = activeKeyByParticipantSidRef.current.get(segParticipantSid) || "";
        if (!key) key = `${segParticipantSid}:live:${Date.now()}`;

        activeKeyByParticipantSidRef.current.set(segParticipantSid, key);
        if (segId) segIdToKeyRef.current.set(segId, key);

        if (isFinal) {
          const sig = `${segParticipantSid}:${text}`;
          const now = Date.now();
          const last = recentFinalSigRef.current.get(sig) || 0;
          if (now - last < 1500) continue;
          recentFinalSigRef.current.set(sig, now);
        }

        onUpsert({ key, speaker, text, isFinal });

        if (isFinal) {
          activeKeyByParticipantSidRef.current.delete(segParticipantSid);
          if (segId) segIdToKeyRef.current.delete(segId);
        }
      }
    };

    room.on(RoomEvent.TranscriptionReceived, handler as any);

    return () => {
      room.off(RoomEvent.TranscriptionReceived, handler as any);
      if (publisherRef) publisherRef.current = null;
      activeKeyByParticipantSidRef.current.clear();
      segIdToKeyRef.current.clear();
      recentFinalSigRef.current.clear();
    };
  }, [room, onUpsert, publisherRef]);

  return null;
};

type CalendlyBookingMessage = {
  type: "calendly_booking";
  room?: string;
  payload?: {
    date_iso?: string;
    date_display?: string;
    time_24h?: string;
    time_12h?: string;
    timezone?: string;
    start_time_local?: string;
  };
};

const safeJsonParse = (s: string) => {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
};

const LivekitCalendlyBookingListener: React.FC<{
  onBooking: (msg: CalendlyBookingMessage) => void;
}> = ({ onBooking }) => {
  // Listen only to the "calendly_booking" topic (filters; doesn't create a new channel) :contentReference[oaicite:1]{index=1}
  useDataChannel("calendly_booking", (msg) => {
    const text = new TextDecoder().decode(msg.payload);
    const data = safeJsonParse(text) as CalendlyBookingMessage | null;

    console.log("[LK][DataReceived] topic=calendly_booking from=", msg.from?.identity);
    console.log("[LK][DataReceived] raw=", text);
    if (!data || data.type !== "calendly_booking") return;
    onBooking(data);
  });

  return null;
};


const AcmevoiceWidget: React.FC = () => {
  const [widgetState, setWidgetState] = useState<WidgetState>(WidgetState.Initial);
  const [transcripts, setTranscripts] = useState<TranscriptItem[]>([]);
  const transcriptsRef = useRef<HTMLDivElement | null>(null);
  const indexByKeyRef = useRef<Map<string, number>>(new Map());
  const [booking, setBooking] = useState<CalendlyBookingMessage | null>(null);

  useEffect(() => {
    if (!transcriptsRef.current) return;
    const el = transcriptsRef.current;
    el.scrollTop = el.scrollHeight;
  }, [transcripts]);

  const [timer, setTimer] = useState(0);
  const [textInput, setTextInput] = useState("");
  const [user, setUser] = useState<UserIdentity | null>(null);
  const [livekitToken, setLivekitToken] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const publisherRef = useRef<((text: string) => Promise<void>) | null>(null);
  const tokenFetchInFlight = useRef(false);

  const LIVEKIT_URL = import.meta.env.VITE_LIVEKIT_URL || "wss://acmevoice-1f-poc-dev-j28bxs7r.livekit.cloud";
  const TOKEN_URL_BASE = "https://api.example.com/getToken?identity=user-31973&name=user-31973&email=saloni.singh%40acmetech.com";

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
    const secs = (seconds % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  };

  const handleDisconnect = () => {
    setWidgetState(WidgetState.Ended);
    setLivekitToken(null);
    indexByKeyRef.current.clear();
    setBooking(null);
  };

  const endConversation = useCallback(() => {
    handleDisconnect();
  }, []);

  const startConversation = useCallback(async (forceExpand = false) => {
    if (tokenFetchInFlight.current || isConnecting || livekitToken) return;
    // open view immediately
    setWidgetState(forceExpand ? WidgetState.Expanded : WidgetState.Minimized);
    setTimer(0);
    setTranscripts([]);
    indexByKeyRef.current.clear();

    let guestId = localStorage.getItem("acmevoice_guest_id");
    if (!guestId) {
      guestId = crypto.randomUUID();
      localStorage.setItem("acmevoice_guest_id", guestId);
    }

    const params = new URLSearchParams(window.location.search);
    const emailFromUrl = params.get("email") || "user@example.com";
    const displayName = emailFromUrl.split("@")[0] || "there";

    setUser({
      identity: guestId,
      email: emailFromUrl,
      name: displayName,
    });
  }, [isConnecting, livekitToken]);

  const startCall = useCallback(async () => {
    if (tokenFetchInFlight.current) return;
    tokenFetchInFlight.current = true;
    setIsConnecting(true);

    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });

      const params = new URLSearchParams({
        email: "user@example.com",
      });
      const res = await fetch(`${TOKEN_URL_BASE}?${params.toString()}`);
      if (!res.ok) throw new Error("Token fetch failed");

      const data = await res.json();
      setLivekitToken(data.token);
    } catch (err) {
      console.error(err);
      handleDisconnect();
    } finally {
      setIsConnecting(false);
      tokenFetchInFlight.current = false;
    }
  }, [user]);

  useEffect(() => {
    const isActiveUi =
      widgetState === WidgetState.Minimized || widgetState === WidgetState.Expanded;
    if (isActiveUi && user && !livekitToken) startCall();
  }, [widgetState, user, livekitToken, startCall]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    const isActiveUi =
      widgetState === WidgetState.Minimized || widgetState === WidgetState.Expanded;
    if (isActiveUi && livekitToken) interval = setInterval(() => setTimer((t) => t + 1), 1000);
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [widgetState, livekitToken]);

  const startNewConversation = () => {
    setWidgetState(WidgetState.Initial);
    setTimer(0);
    setTranscripts([]);
    indexByKeyRef.current.clear();
    setUser(null);
    setLivekitToken(null);
  };

  const upsertTranscript = useCallback(
    (m: { key: string; speaker: string; text: string; isFinal: boolean }) => {
      setTranscripts((prev) => {
        const idx = indexByKeyRef.current.get(m.key);
        if (typeof idx === "number" && idx >= 0 && idx < prev.length) {
          const next = prev.slice();
          if (next[idx]._final && !m.isFinal) return prev;
          next[idx] = {
            ...next[idx],
            speaker: m.speaker,
            text: m.text,
            _final: next[idx]._final || m.isFinal,
          };
          indexByKeyRef.current.set(m.key, idx);
          return next;
        }
        const next: TranscriptItem[] = [
          ...prev,
          { speaker: m.speaker, text: m.text, _k: m.key, _final: m.isFinal },
        ];
        indexByKeyRef.current.set(m.key, next.length - 1);
        return next;
      });
    },
    []
  );

  const handleSendText = () => {
    const text = textInput.trim();
    if (!text) return;
    setTextInput("");
    setTranscripts((prev) => [
      ...prev,
      { speaker: "You", text, _k: `local:${Date.now()}`, _final: true },
    ]);
    if (publisherRef.current) {
      publisherRef.current(text).catch((e) => console.warn("send typed message failed", e));
    }
  };

  // Always render at the bottom-right corner.
  const renderWrapper = (content: React.ReactNode) => {
    return (
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col items-end pointer-events-none">
        <div className="pointer-events-auto transition-all duration-300 ease-in-out">
          {content}
        </div>
      </div>
    );
  };

  const renderExpandedView = () => (
    <div className="bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] w-[360px] h-[520px] flex flex-col font-sans overflow-hidden border border-black/[0.03] ring-1 ring-black/[0.03]">
      {/* header */}
      <div className="p-5 border-b border-gray-100 bg-white/50 font-sans">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center border border-black/[0.02]">
              <VolumeIcon className="text-black h-4 w-4" />
            </div>
            <div className="flex flex-col">
              <span className="font-medium text-black text-sm leading-none mb-1 tracking-tight">
                {isConnecting && !livekitToken ? "Connecting..." : "Live Session"}
              </span>
              <span className="text-gray-400 text-[9px] font-medium uppercase tracking-[0.15em]">{formatTime(timer)}</span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="bg-gray-50 rounded-full p-1 flex items-center border border-black/[0.02]">
              {livekitToken ? <MicToggleLocal /> : <MicTogglePlaceholder />}
            </div>
            <button
              onClick={endConversation}
              className="bg-black text-white rounded-full p-2.5 hover:bg-gray-800 transition-all shadow-md active:scale-95"
              type="button"
            >
              <HangUpIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {booking?.payload?.date_display && (
        <div className="px-5 py-3 font-sans">
          <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-gray-50/50 px-4 py-3 shadow-sm">
            <CalendarIcon className="h-5 w-5 text-black opacity-60" />
            <div className="text-[11px] text-gray-800 leading-relaxed font-light">
              <span className="font-semibold text-black uppercase tracking-wider text-[10px]">Meeting confirmed</span><br />
              {booking.payload.date_display} · {booking.payload.time_12h}
            </div>
          </div>
        </div>
      )}

      {/* transcripts */}
      <div ref={transcriptsRef} className="flex-1 p-5 overflow-y-auto space-y-4 bg-gray-50/10 font-sans">
        {transcripts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full space-y-3 opacity-20">
            <AcmevoiceTalkIcon className="h-10 w-10 text-black grayscale opacity-20" />
            <p className="text-black text-[9px] font-medium uppercase tracking-[0.3em]">Listening</p>
          </div>
        ) : (
          transcripts.map((msg) => (
            <div
              key={msg._k}
              className={`flex flex-col ${msg.speaker === "You" ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-[18px] px-4 py-2.5 text-[13px] shadow-sm transition-all duration-300 tracking-tight ${msg.speaker === "You"
                  ? "bg-black text-white rounded-tr-none font-light"
                  : "bg-white text-black rounded-tl-none border border-black/[0.03] font-light"
                  } ${msg._final ? "scale-100" : "opacity-60 italic scale-[0.98]"}`}
              >
                {msg.text}
              </div>
              <span className="text-[8px] text-gray-400 mt-1.5 mx-1 font-medium uppercase tracking-[0.1em]">
                {msg.speaker === "You" ? "You" : "Acmevoice"}
              </span>
            </div>
          ))
        )}
      </div>

      {/* composer */}
      <div className="p-5 border-t border-gray-100 bg-white shadow-[0_-10px_30px_rgba(0,0,0,0.01)] font-sans">
        <div className="relative flex items-center">
          <input
            type="text"
            placeholder="Type a message..."
            className="w-full bg-gray-50/50 border border-black/[0.03] rounded-xl py-3 pl-5 pr-12 text-[13px] focus:ring-1 focus:ring-black/[0.05] transition-all placeholder:text-gray-300 font-light"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSendText();
            }}
          />
          <button
            className="absolute right-2.5 top-1/2 -translate-y-1/2 bg-black text-white rounded-lg p-2 hover:bg-gray-800 transition-all active:scale-95"
            onClick={handleSendText}
            aria-label="Send message"
            type="button"
          >
            <SendIcon className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          onClick={() => setWidgetState(WidgetState.Minimized)}
          className="w-full text-center mt-4 text-[8px] font-medium text-gray-400 hover:text-black flex items-center justify-center space-x-2 transition-colors uppercase tracking-[0.3em] font-sans"
          type="button"
        >
          <ChevronDownIcon className="h-3 w-3 opacity-40" />
          <span>Exit Transcript</span>
        </button>
      </div>
    </div>
  );

  const renderMinimizedView = () => (
    <div className="flex flex-col items-end space-y-3 font-sans">
      <div
        className="bg-white rounded-2xl shadow-xl flex items-center space-x-4 px-5 py-3 border border-gray-100 cursor-pointer group hover:shadow-2xl transition-all duration-500 ring-1 ring-black/[0.02]"
        onClick={() => setWidgetState(WidgetState.Expanded)}
      >
        <div className="relative">
          <span className="flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-black/5 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-black shadow-sm"></span>
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-black text-[9px] font-medium uppercase tracking-[0.1em] leading-none mb-1">
            {isConnecting && !livekitToken ? "Connecting" : "Listening"}
          </span>
          <span className="text-[10px] text-gray-400 font-light tracking-tight">{formatTime(timer)}</span>
        </div>

        <div className="flex items-center space-x-2 border-l border-gray-100 pl-4 ml-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setWidgetState(WidgetState.Expanded);
            }}
            className="text-gray-400 hover:text-black transition-colors bg-gray-50/50 rounded-lg p-1.5 border border-black/[0.03]"
            title="Maximize View"
            type="button"
          >
            <ChevronUpIcon className="h-3.5 w-3.5 opacity-60" />
          </button>
          {livekitToken ? <MicToggleLocal /> : <MicTogglePlaceholder />}
          <button
            className="bg-black text-white rounded-full p-2 hover:bg-gray-800 transition-all active:scale-95"
            onClick={(e) => {
              e.stopPropagation();
              endConversation();
            }}
            aria-label="End conversation"
            type="button"
          >
            <HangUpIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  const renderEndedView = () => (
    <div className="relative bg-white rounded-[32px] shadow-2xl w-[340px] flex flex-col items-center font-sans p-7 text-center border border-black/[0.03] ring-1 ring-black/[0.03] overflow-hidden">
      <button
        type="button"
        aria-label="Close"
        onClick={startNewConversation}
        className="absolute top-6 right-6 text-gray-400 hover:text-black transition-all bg-gray-50/50 hover:bg-gray-100 rounded-full w-8 h-8 flex items-center justify-center border border-black/[0.03] group/close"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-4 w-4 transition-transform group-hover/close:rotate-90"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>


      <div className="flex items-center space-x-3 text-[9px] font-medium text-black/60 bg-gray-50/50 border border-black/[0.03] rounded-full px-5 py-2 mb-8 uppercase tracking-[0.2em]">
        <span className="relative flex h-1.5 w-1.5 grayscale opacity-30">
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-black"></span>
        </span>
        <span>Session Ended</span>
        <CalendarIcon className="h-3 w-3 opacity-40" />
      </div>

      <div className="w-14 h-14 rounded-full bg-gray-50/50 flex items-center justify-center mb-5 border border-black/[0.02] shadow-sm">
        <HangUpIcon className="text-black opacity-60 h-6 w-6" />
      </div>

      <h3 className="text-lg font-light text-black mb-1.5 tracking-tight">Conversation Complete</h3>
      <p className="text-[9px] text-gray-400 font-medium mb-10 uppercase tracking-[0.3em]">Total duration: {formatTime(timer)}</p>

      <button
        onClick={startNewConversation}
        className="w-[85%] bg-black text-white font-medium py-3 rounded-2xl flex items-center justify-center space-x-3 hover:bg-gray-800 transition-all shadow-xl active:scale-95 group"
        type="button"
      >
        <span className="text-[10px] uppercase tracking-[0.2em] font-medium">New Session</span>
        <MicrophoneIcon className="h-3.5 w-3.5 opacity-60 group-hover:scale-110 transition-transform" />
      </button>
    </div>
  );

  const renderInitialView = () => (
    <div
      className="bg-black rounded-3xl shadow-[0_15px_40px_rgba(0,0,0,0.15)] p-4 flex items-center space-x-5 cursor-pointer hover:shadow-[0_20px_50px_rgba(0,0,0,0.2)] hover:-translate-y-1 transition-all duration-500 group ring-1 ring-white/10 active:scale-95 translate-x-0 font-sans"
      onClick={() => startConversation(false)}
    >
      <div className="bg-white/10 rounded-2xl p-3 group-hover:scale-110 transition-transform flex items-center justify-center border border-white/5">
        <AcmevoiceTalkIcon className="h-6 w-6 text-white grayscale brightness-200" />
      </div>
      <div className="flex flex-col items-start pr-2">
        <span className="text-[9px] font-medium text-white/30 uppercase tracking-[0.3em] leading-none mb-2">Voice AI</span>
        <span className="text-sm font-light text-white leading-none tracking-tight">Talk to Acmevoice</span>
      </div>
      <div className="pl-4 border-l border-white/10 flex items-center">
        <button
          onClick={(e) => {
            e.stopPropagation();
            startConversation(true);
          }}
          className="bg-white/5 hover:bg-white/10 text-white rounded-xl p-2.5 transition-all group/max border border-white/5"
          title="Open Transcription"
          type="button"
        >
          <ChevronUpIcon className="h-4 w-4 group-hover/max:scale-110 opacity-60" />
        </button>
      </div>
    </div>
  );

  const renderCore = () => {
    switch (widgetState) {
      case WidgetState.Expanded:
        return renderExpandedView();
      case WidgetState.Minimized:
        return renderMinimizedView();
      case WidgetState.Ended:
        return renderEndedView();
      case WidgetState.Initial:
      default:
        return renderInitialView();
    }
  };

  const isActiveUi =
    widgetState === WidgetState.Minimized ||
    widgetState === WidgetState.Expanded ||
    widgetState === WidgetState.Ended;

  if (livekitToken && isActiveUi) {
    return renderWrapper(
      <LiveKitRoom
        token={livekitToken}
        serverUrl={LIVEKIT_URL}
        connect={true}
        audio={true}
        onDisconnected={handleDisconnect}
      >

        <ConversationPrinter />
        <RoomAudioRenderer />
        <LivekitTranscriptionListener onUpsert={upsertTranscript} publisherRef={publisherRef} />
        <LivekitCalendlyBookingListener
          onBooking={(msg) => {
            setBooking(msg);
            // optional: auto-end / minimize after booking
            // setWidgetState(WidgetState.Ended);
          }}
        />


        {renderCore()}
      </LiveKitRoom>
    );
  }

  return renderWrapper(renderCore());
};

export default AcmevoiceWidget;