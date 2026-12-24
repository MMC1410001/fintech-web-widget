"use client";

import { useState, useCallback } from "react";
import { Mic, MicOff, PhoneOff, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useLocalParticipant,
} from "@livekit/components-react";

/* ================= TYPES ================= */

declare global {
  interface Window {
    google?: any;
  }
}

type CallState = "idle" | "identity" | "connecting" | "connected" | "ended";

type UserIdentity = {
  identity: string;
  email: string;
  name: string;
};

/* ================= GOOGLE SIGN IN ================= */

let isSignInInProgress = false;

function googleSignIn(): Promise<{ email: string; name: string }> {
  return new Promise((resolve, reject) => {
    if (isSignInInProgress) {
      reject("Sign-in already in progress");
      return;
    }

    if (!window.google?.accounts?.oauth2) {
      reject("Google OAuth SDK not loaded");
      return;
    }

    isSignInInProgress = true;

    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
      scope: "email profile",
      callback: async (response: any) => {
        isSignInInProgress = false;

        try {
          const userInfoRes = await fetch(
            `https://www.googleapis.com/oauth2/v2/userinfo?access_token=${response.access_token}`
          );
          const userInfo = await userInfoRes.json();

          const firstName =
            userInfo.given_name ||
            userInfo.name?.split(" ")[0] ||
            "Friend";

          resolve({
            email: userInfo.email,
            name: firstName,
          });
        } catch (err) {
          reject(err);
        }
      },
    });

    client.requestAccessToken();
  });
}

/* ================= MIC CONTROL ================= */

function MicControl() {
  const { localParticipant } = useLocalParticipant();
  const [muted, setMuted] = useState(false);

  const toggleMute = async () => {
    if (!localParticipant) return;

    const nextMuted = !muted;
    await localParticipant.setMicrophoneEnabled(!nextMuted);
    setMuted(nextMuted);
  };

  return (
    <Button
      variant="outline"
      onClick={toggleMute}
      className={`rounded-full w-12 h-12 p-0 ${muted ? "bg-destructive/10 border-destructive text-destructive" : ""
        }`}
    >
      {muted ? <MicOff /> : <Mic />}
    </Button>
  );
}

/* ================= IDENTITY PROMPT ================= */

function IdentityPrompt({
  onGuest,
  onGoogle,
}: {
  onGuest: () => void;
  onGoogle: () => void;
}) {
  return (
    <div className="fixed bottom-6 right-6 z-50 bg-white rounded-2xl shadow-xl w-80 p-4">
      <p className="font-semibold mb-3 text-center">
        Want me to remember you?
      </p>

      <div className="flex flex-col gap-2">
        <Button variant="outline" onClick={onGoogle}>
          Continue with Google
        </Button>

        <button
          onClick={onGuest}
          className="text-xs text-gray-500 hover:text-black transition"
        >
          Continue as Guest
        </button>
      </div>

      <p className="mt-3 text-[11px] text-gray-400 text-center">
        Used only to personalize your experience
      </p>
    </div>
  );
}

// 🔹 NEW: Normalize name from Google/email
function normalizeFirstName(name?: string, email?: string): string {
  // Prefer Google given name
  if (name && name.trim() && name.trim() !== "Friend") {
    return name.trim().split(" ")[0];
  }

  // Fallback to email - but only if no proper name was provided
  if (email && email.includes("@")) {
    let local = email.split("@")[0];

    // remove digits
    local = local.replace(/\d+/g, "");

    // replace separators
    local = local.replace(/[._-]/g, " ");

    local = local.trim();
    if (!local) return "there";

    const first = local.split(" ")[0];
    return first.charAt(0).toUpperCase() + first.slice(1);
  }

  return "there";
}


/* ================= MAIN COMPONENT ================= */

export function AcmevoiceVoiceWidget() {
  const LIVEKIT_URL =
    "wss://acmevoice-1f-poc-dev-j28bxs7r.livekit.cloud";

  const [callState, setCallState] = useState<CallState>("idle");
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserIdentity | null>(null);

  /* ---------- IDENTITY ACTIONS ---------- */

  const continueAsGuest = () => {
    let guestId = localStorage.getItem("acmevoice_guest_id");
    if (!guestId) {
      guestId = crypto.randomUUID();
      localStorage.setItem("acmevoice_guest_id", guestId);
    }

    const guestEmail = "user@example.com";
    console.log("Guest email:", guestEmail);

    setUser({
      identity: guestId,
      email: guestEmail,
      name: "there",
    });

    setCallState("connecting");
  };

  const continueWithGoogle = async () => {
    try {
      const { email, name } = await googleSignIn();
      console.log("Google sign-in email:", email);
      console.log("Google sign-in name:", name);

      // Use the Google provided name directly, no processing needed
      const displayName = name || "Jyoti"; // fallback to Jyoti if no name
      console.log("Final display name:", displayName);

      setUser({
        identity: displayName,
        email: email,
        name: displayName,
      });

      setCallState("connecting");
    } catch (err) {
      console.error("Google sign-in failed:", err);
    }
  };

  /* ---------- START CALL ---------- */

  const startCall = useCallback(async () => {
    if (!user) return;

    console.log("Starting call with user:", user);
    console.log("User email being sent to API:", user.email);

    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });

      const params = new URLSearchParams({
        identity: user.identity,
        email: user.email,
        name: user.name,
      });

      const apiUrl = `https://api.example.com/getToken?${params.toString()}`;
      console.log("Full API URL:", apiUrl);
      console.log("URL params:", {
        identity: user.identity,
        email: user.email,
        name: user.name
      });

      const res = await fetch(apiUrl);

      if (!res.ok) throw new Error("Token fetch failed");

      const data = await res.json();
      console.log("API Response:", data);
      
      // Keep the original user data, only update with token
      setToken(data.token);
      setCallState("connected");
    } catch (err) {
      console.error(err);
      setCallState("idle");
      setUser(null);
      setToken(null);
    }
  }, [user]);

  /* ---------- DISCONNECT ---------- */

  const handleDisconnect = () => {
    setCallState("ended");
    setToken(null);
  };

  const handleCloseEnded = () => {
    setCallState("idle");
    setUser(null);
    setToken(null);
  };

  /* ---------- AUTO START ---------- */

  if (callState === "connecting" && user && !token) {
    startCall();
  }

  /* ================= UI STATES ================= */

  /* ----- IDLE ----- */
  if (callState === "idle") {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <div className="flex items-center gap-3 bg-white rounded-full shadow-xl px-3 py-2 border border-gray-200">
          <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center">
            <span className="absolute inset-0 rounded-full bg-blue-400 opacity-30 animate-ping" />
            <span className="relative w-4 h-4 rounded-full bg-white/80" />
          </div>

          <button
            onClick={() => setCallState("identity")}
            className="bg-black text-white font-semibold px-5 py-2 rounded-full flex items-center gap-2 hover:bg-black/90 transition"
          >
            <Mic className="w-4 h-4" />
            VOICE CHAT
          </button>
        </div>
      </div>
    );
  }

  /* ----- IDENTITY ----- */
  if (callState === "identity") {
    return (
      <IdentityPrompt
        onGuest={continueAsGuest}
        onGoogle={continueWithGoogle}
      />
    );
  }

  /* ----- CONNECTED ----- */
  if (callState === "connected" && token && user) {
    console.log("Connected user email:", user.email);
    console.log("Connected user name:", user.name);
    
    const isGuest = user.email === "user@example.com";

    return (
      <LiveKitRoom
        token={token}
        serverUrl={LIVEKIT_URL}
        connect
        audio
        onDisconnected={handleDisconnect}
      >
        <RoomAudioRenderer />

        <div className="fixed bottom-6 right-6 z-50 bg-white rounded-2xl shadow-xl w-80 p-4">
          <div className="flex justify-between items-center mb-3">
            <p className="font-medium">
              {isGuest
                ? "Hi there, you’re connected to Acmevoice"
                : `Hi ${user.name}, you’re connected to Acmevoice`}
            </p>
            <button onClick={handleDisconnect}>
              <X />
            </button>
          </div>

          <div className="flex justify-center gap-4">
            <MicControl />
            <Button variant="destructive" onClick={handleDisconnect}>
              <PhoneOff />
            </Button>
          </div>
        </div>
      </LiveKitRoom>
    );
  }

  /* ----- AFTER CALL (ELEVENLABS STYLE) ----- */
  /* ----- AFTER CALL (ELEVENLABS STYLE) ----- */
  if (callState === "ended" && user) {
    return (
      <div className="fixed bottom-6 right-6 z-50 w-80">
        {/* Top card */}
        <div className="relative flex items-center gap-4 bg-white rounded-2xl shadow-xl px-4 py-3 border border-gray-200">

          {/* Close button */}
          <button
            onClick={handleCloseEnded}
            className="absolute top-2 right-2 text-gray-400 hover:text-black transition"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Acmevoice orb */}
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center">
            <span className="w-4 h-4 rounded-full bg-white/80" />
          </div>

          {/* Text */}
          <div className="flex-1">
            <p className="font-medium text-sm">Call ended</p>
            <p className="text-xs text-gray-500 mt-0.5">
              Thanks for talking to Acmevoice
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-2 bg-white rounded-xl shadow-lg p-3 border border-gray-200 flex gap-2">
          <button
            onClick={() => setCallState("identity")}
            className="flex-1 bg-black text-white text-sm py-2 rounded-lg hover:bg-black/90 transition"
          >
            Talk again
          </button>
        </div>
      </div>
    );
  }


  return null;
}
