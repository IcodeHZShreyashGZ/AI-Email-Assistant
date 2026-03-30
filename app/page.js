"use client";

import { useState, useEffect } from "react";
import { useSession, signIn, signOut } from "next-auth/react";

export default function EmailDashboard() {
  const { data: session, status } = useSession();

  // State for our live emails
  const [emails, setEmails] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);

  // State for UI and ML
  const [isLoadingEmails, setIsLoadingEmails] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);

  // --- GMAIL API LOGIC ---
  const decodeEmailBody = (base64UrlData) => {
    if (!base64UrlData) return "";
    try {
      const base64 = base64UrlData.replace(/-/g, "+").replace(/_/g, "/");
      const binString = window.atob(base64);
      const bytes = new Uint8Array(binString.length);
      for (let i = 0; i < binString.length; i++) {
        bytes[i] = binString.charCodeAt(i);
      }
      return new TextDecoder("utf-8").decode(bytes);
    } catch (e) {
      console.error("Decoding error", e);
      return "Error decoding email content.";
    }
  };

  const extractTextBody = (payload) => {
    if (payload.body && payload.body.data) {
      return decodeEmailBody(payload.body.data);
    }
    if (payload.parts) {
      for (let part of payload.parts) {
        if (part.mimeType === "text/plain") {
          return decodeEmailBody(part.body.data);
        }
        if (part.parts) {
          const nested = extractTextBody(part);
          if (nested) return nested;
        }
      }
    }
    return "";
  };

  const fetchLiveEmails = async () => {
    if (!session?.accessToken) return;

    setIsLoadingEmails(true);
    setError(null);

    try {
      const listRes = await fetch(
        "https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=5",
        {
          headers: { Authorization: `Bearer ${session.accessToken}` },
        },
      );

      const listData = await listRes.json();

      if (!listData.messages) {
        setEmails([]);
        setIsLoadingEmails(false);
        return;
      }

      const detailedEmails = await Promise.all(
        listData.messages.map(async (msg) => {
          const detailRes = await fetch(
            `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}`,
            {
              headers: { Authorization: `Bearer ${session.accessToken}` },
            },
          );
          const detail = await detailRes.json();

          const headers = detail.payload.headers;
          const subject =
            headers.find((h) => h.name === "Subject")?.value || "(No Subject)";
          let sender =
            headers.find((h) => h.name === "From")?.value || "Unknown Sender";

          sender = sender.split("<")[0].trim();

          let body = extractTextBody(detail.payload);

          if (!body) {
            body = detail.snippet + "...";
          }

          return {
            id: msg.id,
            sender: sender,
            subject: subject,
            body: body.substring(0, 1500),
          };
        }),
      );

      setEmails(detailedEmails);
      // Auto-selecting the first email will now automatically trigger the AI analysis too!
      setSelectedEmail(detailedEmails[0]);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch emails from Google. Check your console.");
    } finally {
      setIsLoadingEmails(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchLiveEmails();
    }
  }, [status]);

  // --- AUTO AI ANALYSIS HOOK ---
  // This watches the `selectedEmail` state. Whenever it changes, it runs the ML model.
  useEffect(() => {
    const analyzeEmail = async () => {
      // Don't run if no email is selected
      if (!selectedEmail) return;

      setIsAnalyzing(true);
      setAiResult(null);
      setError(null);

      try {
        const response = await fetch(
          "https://ai-email-engine.onrender.com/classify-email",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              subject: selectedEmail.subject,
              body: selectedEmail.body,
            }),
          },
        );

        if (!response.ok) throw new Error("Failed to connect to the ML API");

        const data = await response.json();
        setAiResult(data.data);
      } catch (err) {
        setError(
          "Make sure your Python FastAPI server is running on port 8000!",
        );
        console.error(err);
      } finally {
        setIsAnalyzing(false);
      }
    };

    analyzeEmail();
  }, [selectedEmail]); // <-- The dependency array that triggers the magic

  const getPriorityColor = (score) => {
    if (score >= 4) return "bg-red-500";
    if (score === 3) return "bg-amber-500";
    return "bg-blue-500";
  };

  // --- LOGIN SCREEN ---
  if (status === "loading") {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-900 text-indigo-400 animate-pulse">
        Checking credentials...
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-900">
        <div className="max-w-md w-full p-8 bg-slate-800 rounded-xl shadow-2xl border border-slate-700 text-center">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-100 mb-2">
              AI Email Assistant
            </h1>
            <p className="text-slate-400">
              Sign in to sync your live inbox and analyze your emails with
              Machine Learning.
            </p>
          </div>
          <button
            onClick={() => signIn("google")}
            className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-white text-slate-900 font-semibold rounded-lg hover:bg-slate-200 transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </button>
        </div>
      </div>
    );
  }

  // --- MAIN DASHBOARD ---
  return (
    <div className="flex h-screen bg-slate-900 text-slate-100 font-sans overflow-hidden">
      {/* COLUMN 1: Inbox (25%) */}
      <div className="w-1/4 border-r border-slate-700 flex flex-col">
        <div className="p-4 border-b border-slate-700 font-bold text-lg tracking-wide text-slate-300 flex justify-between items-center bg-slate-800/50">
          <span>Live Inbox</span>
          <button
            onClick={fetchLiveEmails}
            disabled={isLoadingEmails}
            className="text-xs px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded disabled:opacity-50 transition-colors"
          >
            {isLoadingEmails ? "Syncing..." : "Refresh"}
          </button>
        </div>

        <div className="overflow-y-auto flex-grow">
          {isLoadingEmails && emails.length === 0 ? (
            <div className="p-8 text-center text-slate-500 animate-pulse">
              Fetching from Gmail...
            </div>
          ) : emails.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              No emails found.
            </div>
          ) : (
            emails.map((email) => (
              <div
                key={email.id}
                onClick={() => {
                  setSelectedEmail(email);
                  // We no longer need to manually clear state here; the useEffect handles it cleanly!
                }}
                className={`p-4 border-b border-slate-800 cursor-pointer transition-colors ${
                  selectedEmail?.id === email.id
                    ? "bg-slate-800 border-l-4 border-indigo-500"
                    : "hover:bg-slate-800/50"
                }`}
              >
                <div className="font-semibold text-sm text-slate-200">
                  {email.sender}
                </div>
                <div className="text-sm text-indigo-400 truncate my-1">
                  {email.subject}
                </div>
                <div className="text-xs text-slate-500 truncate">
                  {email.body}
                </div>
              </div>
            ))
          )}
        </div>

        {/* User profile area */}
        <div className="p-4 border-t border-slate-700 bg-slate-950 flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <img
              src={session?.user?.image}
              alt="Profile"
              className="w-8 h-8 rounded-full border border-slate-600 flex-shrink-0"
            />
            <div className="text-xs text-slate-400 truncate pr-2">
              {session?.user?.email}
            </div>
          </div>
          <button
            onClick={() => signOut()}
            className="text-xs text-red-400 hover:text-red-300 font-semibold"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* COLUMN 2: Reading Pane (50%) */}
      <div className="w-2/4 flex flex-col bg-slate-900">
        <div className="p-8 flex-grow overflow-y-auto">
          {!selectedEmail ? (
            <div className="text-slate-500 h-full flex items-center justify-center">
              Select an email to read
            </div>
          ) : (
            <>
              <h1 className="text-3xl font-bold mb-2 text-white">
                {selectedEmail.subject}
              </h1>
              <div className="text-sm text-slate-400 mb-8 border-b border-slate-700 pb-4">
                From:{" "}
                <span className="font-semibold text-slate-300">
                  {selectedEmail.sender}
                </span>
              </div>
              <div className="text-slate-300 leading-relaxed whitespace-pre-wrap text-lg">
                {selectedEmail.body}
              </div>
            </>
          )}
        </div>

        {/* The Action Area with the "Analyze" button has been completely removed to give you a full-height reading pane! */}
      </div>

      {/* COLUMN 3: AI Analysis Panel (25%) */}
      <div className="w-1/4 bg-[#0B0F19] p-6 border-l border-slate-700 flex flex-col">
        <h2 className="text-xl font-bold mb-6 text-indigo-400 flex items-center">
          AI Intelligence
        </h2>

        {error ? (
          <div className="p-4 bg-red-900/30 border border-red-500/50 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        ) : !aiResult && !isAnalyzing ? (
          <div className="text-slate-500 text-sm italic text-center mt-10">
            Select an email to view its AI analysis.
          </div>
        ) : isAnalyzing ? (
          <div className="text-indigo-400 text-sm text-center mt-10 animate-pulse">
            Extracting features & calculating intent...
          </div>
        ) : aiResult ? (
          <div className="space-y-6 animate-fade-in">
            {/* Intent Badge */}
            <div>
              <div className="text-xs text-slate-500 uppercase tracking-wider mb-2 font-semibold">
                Detected Intent
              </div>
              <span className="inline-block px-3 py-1 bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 rounded-full text-sm font-medium">
                {aiResult.intent}
              </span>
            </div>

            {/* Priority Score */}
            <div>
              <div className="flex justify-between items-end mb-2">
                <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
                  Priority Score
                </span>
                <span className="text-xl font-bold text-slate-200">
                  {aiResult.priority_score} / 5
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2.5">
                <div
                  className={`h-2.5 rounded-full transition-all duration-1000 ${getPriorityColor(aiResult.priority_score)}`}
                  style={{ width: `${(aiResult.priority_score / 5) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
