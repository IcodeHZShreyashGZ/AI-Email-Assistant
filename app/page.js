"use client";

import { useState, useEffect } from "react";
import { useSession, signIn, signOut } from "next-auth/react";

// Placeholders for icons to match image_8.png
const InboxIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
    />
  </svg>
);
const SentIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
    />
  </svg>
);
const DraftsIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
    />
  </svg>
);
const TrashIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
    />
  </svg>
);
const LabelsIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M7 7h.01M7 3h5a1 1 0 01.707.293l7 7a1 1 0 010 1.414l-7 7a1 1 0 01-1.414 0l-7-7A1 1 0 013 12V7a4 4 0 014-4z"
    />
  </svg>
);
const SettingsIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
    />
  </svg>
);
const LogoutIcon = () => (
  <svg
    className="w-4 h-4 text-red-400"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
    />
  </svg>
);
// --- CUSTOM EMAIL FORMATTER COMPONENT ---
const EmailFormatter = ({ content }) => {
  if (!content) return null;

  // 1. Clean up excessive newlines (turns 3+ line breaks into just 2)
  const cleanContent = content.replace(/\n{3,}/g, "\n\n");

  // 2. Split the email into distinct paragraphs
  const paragraphs = cleanContent.split("\n\n");

  // 3. Regex to detect URLs
  const urlRegex = /(https?:\/\/[^\s]+)/g;

  return (
    <div className="space-y-5 text-slate-300 leading-relaxed text-lg">
      {paragraphs.map((para, i) => {
        // If the paragraph is a reply/quote, style it differently
        if (para.trim().startsWith(">")) {
          return (
            <blockquote
              key={i}
              className="border-l-4 border-indigo-500 pl-4 italic text-slate-400 bg-slate-800/30 py-3 pr-4 rounded-r-lg"
            >
              {para.replace(/^>\s*/g, "")}
            </blockquote>
          );
        }

        // Split paragraph by URLs to make them clickable
        const parts = para.split(urlRegex);

        return (
          <p key={i} className="whitespace-pre-wrap">
            {parts.map((part, j) =>
              urlRegex.test(part) ? (
                <a
                  key={j}
                  href={part}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-400 hover:text-indigo-300 underline decoration-indigo-500/30 underline-offset-4 transition-colors"
                >
                  {part}
                </a>
              ) : (
                part
              ),
            )}
          </p>
        );
      })}
    </div>
  );
};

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

  // --- GMAIL API LOGIC (KEEPING PLUMBING INTACT) ---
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
            // Truncate snippet for card view
            snippet: body.substring(0, 80) + "...",
            body: body.substring(0, 1500),
          };
        }),
      );

      setEmails(detailedEmails);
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

  // --- MACHINE LEARNING API LOGIC ---
  const handleAnalyze = async () => {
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
      setError("Make sure your Python FastAPI server is running on port 8000!");
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getPriorityColor = (score) => {
    if (score >= 4) return "bg-red-500";
    if (score === 3) return "bg-amber-500";
    return "bg-indigo-500"; // accent color instead of blue
  };

  // --- LOGIN SCREEN (Preserved) ---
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

  // --- MAIN DASHBOARD (Updated to match image_8.png structure) ---
  return (
    <div className="flex h-screen bg-slate-900 text-slate-100 font-sans overflow-hidden">
      {/* 1. NEW FULL-HEIGHT LEFT NAVIGATION SIDEBAR (w-1/5) */}
      <div className="w-1/5 border-r border-slate-700/50 flex flex-col p-6 bg-slate-950/70">
        {/* Logo/Title area */}
        <div className="font-bold text-xl text-slate-100 mb-10 flex items-center gap-2">
          {/* Simple icon from Heroicons */}
          <svg
            className="w-7 h-7 text-indigo-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
          AI Email Assistant
        </div>

        {/* Menu items */}
        <div className="space-y-4 flex-grow">
          {[
            { label: "Inbox", icon: InboxIcon, badge: 4, active: true },
            { label: "Sent", icon: SentIcon },
            { label: "Drafts", icon: DraftsIcon },
            { label: "Trash", icon: TrashIcon },
            { label: "Labels", icon: LabelsIcon },
            { label: "Settings", icon: SettingsIcon },
          ].map((item) => (
            <div
              key={item.label}
              className={`p-3 rounded-lg flex items-center justify-between cursor-pointer transition-colors ${
                item.active ? "bg-indigo-600" : "hover:bg-slate-800"
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon />
                <span
                  className={`${item.active ? "font-semibold" : "text-slate-300"}`}
                >
                  {item.label}
                </span>
              </div>
              {item.badge && (
                <span className="text-xs px-2 py-0.5 bg-indigo-500 rounded-full font-bold">
                  {item.badge}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* User Profile Area (Moved here, from inbox bottom) */}
        <div className="p-4 border border-slate-700 rounded-xl bg-slate-800/50 flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <img
              src={session?.user?.image}
              alt="Profile"
              className="w-10 h-10 rounded-full border-2 border-slate-600 flex-shrink-0"
            />
            <div className="overflow-hidden">
              <div className="font-semibold text-slate-100 truncate pr-2">
                {session?.user?.name}
              </div>
              <div className="text-xs text-slate-400 truncate pr-2">
                {session?.user?.email}
              </div>
            </div>
          </div>
          <button
            onClick={() => signOut()}
            className="text-xs p-1 hover:bg-slate-700/50 rounded flex-shrink-0 flex items-center gap-1.5"
            title="Sign Out"
          >
            <LogoutIcon />
          </button>
        </div>
      </div>

      {/* 2. MERGED CENTER CONTENT AREA (contains Inbox List and Reading Pane, w-3/5 total) */}
      <div className="w-2/5 flex flex-grow h-screen">
        {/* -- Card-based Inbox List (left side of center, new layout) -- */}
        <div className="w-2/5 border-r border-slate-700/50 flex flex-col p-6 h-screen">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-slate-100">Live Inbox</h2>
            <button
              onClick={fetchLiveEmails}
              disabled={isLoadingEmails}
              className="text-xs px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded disabled:opacity-50 transition-colors"
            >
              {isLoadingEmails ? "Syncing..." : "Refresh"}
            </button>
          </div>

          <div className="overflow-y-auto flex-grow pr-1">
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
                    // AI is automatic analysis is better now that we have this design.
                    // I will re-add it in the next step to keep the merge clean.
                    // setAiResult(null); // original logic - clearing results on click
                    // setError(null);    // original logic - clearing errors on click
                  }}
                  className={`p-4 rounded-lg bg-slate-800/30 hover:bg-slate-800/60 mb-3 border border-slate-700/50 cursor-pointer transition-all ${
                    selectedEmail?.id === email.id
                      ? "border-2 border-indigo-500"
                      : ""
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <div className="font-bold text-sm text-slate-200 truncate pr-2">
                      {email.sender}
                    </div>
                    <div className="text-xs text-slate-500 flex-shrink-0">
                      10:30 AM
                    </div>{" "}
                    {/* stub time from image */}
                  </div>
                  <div className="text-sm font-semibold text-indigo-400 truncate mb-1">
                    {email.subject}
                  </div>
                  <div className="text-xs text-slate-500 truncate whitespace-nowrap overflow-hidden text-ellipsis">
                    {email.snippet}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* -- Reading Pane (new stylized layout, flex-grow) -- */}
        <div className="flex-grow flex flex-col bg-slate-900 p-8 overflow-y-auto h-screen">
          {!selectedEmail ? (
            <div className="text-slate-500 h-full flex items-center justify-center">
              Select an email to read
            </div>
          ) : (
            <>
              {/* Huge bold title style from image_8.png */}
              <h1 className="text-4xl font-extrabold mb-6 text-white leading-tight">
                {selectedEmail.subject}
              </h1>

              {/* Refined sender/receiver details */}
              <div className="space-y-1 mb-10 pb-6 border-b border-slate-700/50">
                <div className="text-slate-100">
                  From:{" "}
                  <span className="font-semibold text-slate-100">
                    {selectedEmail.sender}
                  </span>
                </div>
                <div className="text-slate-100">
                  To:{" "}
                  <span className="font-semibold text-slate-100">
                    {session?.user?.name}
                  </span>
                </div>
              </div>

              {/* Preserved body styling, just made cleaner */}
              <div className="text-slate-300 leading-relaxed whitespace-pre-wrap text-lg">
                {selectedEmail.body}
              </div>
            </>
          )}
        </div>
      </div>

      {/* 3. RE-IMAGINED AI PANEL (on right, w-2/5 total) */}
      <div className="w-2/5 p-8 border-l border-slate-700/50 flex flex-col bg-[#0B0F19] h-screen">
        {/* Preserve the main section title style */}
        <h2 className="text-2xl font-bold mb-8 text-indigo-400 flex items-center gap-2">
          {/* Simple star icon */}
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2l2.4 7.2h7.6l-6 4.8 2.4 7.2-6-4.8-6 4.8 2.4-7.2-6-4.8h7.6z" />
          </svg>
          AI Intelligence
        </h2>

        {/* --- STYLIZED AI RESULT LOGIC --- */}
        {error ? (
          <div className="p-4 bg-red-900/30 border border-red-500/50 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        ) : isAnalyzing ? (
          <div className="p-4 bg-indigo-900/30 border border-indigo-500/50 rounded-lg animate-pulse text-indigo-400 text-sm flex items-center gap-3">
            <span className="w-2.5 h-2.5 bg-indigo-400 rounded-full animate-ping"></span>
            Extracting features & calculating intent...
          </div>
        ) : !aiResult ? (
          // Use the original logic - a button triggers analysis, though we will move to auto soon
          <div className="p-6 bg-slate-800/30 border border-slate-700 rounded-xl text-center">
            <h4 className="font-bold text-slate-200 mb-2">Analyze with AI</h4>
            <p className="text-slate-400 text-sm mb-5">
              Click below to detect intent and priority for this email thread.
            </p>
            <button
              onClick={handleAnalyze}
              disabled={!selectedEmail}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
            >
              Analyze
            </button>
          </div>
        ) : aiResult ? (
          // Preserved stylized results with animation
          <div className="space-y-8 animate-fade-in">
            {/* preserve stylized intent badge */}
            <div>
              <div className="text-xs text-slate-500 uppercase tracking-wider mb-2 font-semibold">
                Detected Intent
              </div>
              <span className="inline-block px-3 py-1 bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 rounded-full text-sm font-medium">
                {aiResult.intent}
              </span>
            </div>

            {/* preserve stylized priority score with bar */}
            <div>
              <div className="flex justify-between items-end mb-2.5">
                <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
                  Priority Score
                </span>
                <span className="text-xl font-bold text-slate-200">
                  {aiResult.priority_score} / 5
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all duration-1000 ${getPriorityColor(aiResult.priority_score)}`}
                  style={{ width: `${(aiResult.priority_score / 5) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Stubbed placeholder sections to match image_8.png layout */}
            <div className="mt-10 pt-8 border-t border-slate-700/50">
              <div className="text-xs text-slate-500 uppercase tracking-wider mb-2 font-semibold">
                Suggested Replies
              </div>
              <p className="text-sm italic text-slate-600">
                This feature is not yet connected to the backend.
              </p>
            </div>

            <div>
              <div className="text-xs text-slate-500 uppercase tracking-wider mb-2 font-semibold">
                Key Action Items
              </div>
              <p className="text-sm italic text-slate-600">
                This feature is not yet connected to the backend.
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
