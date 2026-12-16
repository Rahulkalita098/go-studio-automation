"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Sparkles,
  Send,
  Bot,
  User,
  CheckCircle2,
  Loader2,
  ArrowUpRight,
  CalendarDays,
  Check,
  Lightbulb,
} from "lucide-react";
import {
  sendAgentMessage,
  generateCalendarVersions,
  listCalendarDraftVersions,
  selectCalendarVersion,
} from "@/lib/automationApi";
import { errorMessage } from "@/lib/api";

const IDEA_PROMPTS = [
  "Give me 10 fresh content calendar ideas for next month based on our brand.",
  "Suggest a 5-part carousel series to educate our audience about our flagship offer.",
  "Give me festival & seasonal post ideas for this month with reel hooks.",
  "Remember this calendar rule: keep captions crisp, warm, and never use heavy sales slang.",
];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function AICalendarAndIdeasPage() {
  const { workspaceId } = useParams();
  const router = useRouter();
  const now = new Date();

  const [targetYear, setTargetYear] = useState(now.getFullYear());
  const [targetMonth, setTargetMonth] = useState(now.getMonth() + 1);
  const [campaignGoal, setCampaignGoal] = useState("");

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "I am your AI Calendar & Idea Planner. Pick a target month above to generate 3 full calendar versions directly onto your Content Calendar, or chat with me below to brainstorm new post concepts, hooks, and monthly themes.",
    },
  ]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState(null);
  const [sending, setSending] = useState(false);
  const [generatingVersions, setGeneratingVersions] = useState(false);
  const [selectingId, setSelectingId] = useState(null);
  const [draftVersions, setDraftVersions] = useState([]);
  const [banner, setBanner] = useState("");
  const [error, setError] = useState("");
  const endRef = useRef(null);

  const loadDraftVersions = useCallback(async () => {
    try {
      const data = await listCalendarDraftVersions(workspaceId);
      setDraftVersions(Array.isArray(data) ? data : []);
    } catch {
      // ignore initial load error
    }
  }, [workspaceId]);

  useEffect(() => {
    if (workspaceId) loadDraftVersions();
  }, [workspaceId, loadDraftVersions]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  async function handleGenerateVersions(e) {
    if (e) e.preventDefault();
    setError("");
    setBanner("");
    setGeneratingVersions(true);
    try {
      const monthName = `${MONTHS[targetMonth - 1]} ${targetYear}`;
      const versions = await generateCalendarVersions(workspaceId, {
        prompt:
          campaignGoal.trim() ||
          `Create 3 distinct monthly content calendar strategies for ${monthName}`,
        versionsCount: 3,
        year: Number(targetYear),
        month: Number(targetMonth),
      });
      setDraftVersions(Array.isArray(versions) ? versions : []);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Generated ${versions.length} calendar versions for ${monthName}. Compare the dates & topics above, then click Select Version to place every post directly onto your calendar.`,
        },
      ]);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setGeneratingVersions(false);
    }
  }

  async function handleSelectVersion(planId) {
    setSelectingId(planId);
    setError("");
    setBanner("");
    try {
      const res = await selectCalendarVersion(workspaceId, planId);
      setDraftVersions([]);
      setBanner(
        `Committed ${res.createdConceptPosts} dated concept slot(s) directly to your Content Calendar! Redirecting to Calendar...`,
      );
      setTimeout(() => {
        router.push(`/w/${workspaceId}/calendar`);
      }, 1200);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSelectingId(null);
    }
  }

  async function handleSend(promptText) {
    const text = (promptText ?? input).trim();
    if (!text || sending) return;

    setError("");
    setBanner("");
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setSending(true);

    try {
      const res = await sendAgentMessage(workspaceId, {
        message: text,
        conversationId,
      });

      if (res?.conversationId) setConversationId(res.conversationId);

      const replyText =
        res?.reply ||
        res?.message ||
        res?.content ||
        "Done! You can review your calendar concepts on the Content Calendar.";

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: replyText },
      ]);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* Header + Month-Scoped Calendar Generator */}
      <div className="ds-panel p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div
              className="inline-flex items-center gap-2 text-xs font-medium"
              style={{ color: "var(--accent-text)" }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Calendar Planner & Idea Studio</span>
            </div>
            <h1 className="text-2xl sm:text-3xl">AI Calendar & Ideas</h1>
            <p className="text-xs sm:text-sm" style={{ color: "var(--muted)" }}>
              Plan a full month of dated posts aligned with your plan quotas, or brainstorm fresh content ideas below.
            </p>
          </div>

          <Link href={`/w/${workspaceId}/calendar`} className="ds-btn text-xs shrink-0">
            Open Content Calendar <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <form
          onSubmit={handleGenerateVersions}
          className="grid sm:grid-cols-12 gap-2.5 pt-2 border-t"
          style={{ borderColor: "var(--border)" }}
        >
          <select
            className="ds-input text-xs sm:col-span-3"
            value={targetMonth}
            onChange={(e) => setTargetMonth(Number(e.target.value))}
          >
            {MONTHS.map((m, idx) => (
              <option key={m} value={idx + 1}>
                {m}
              </option>
            ))}
          </select>

          <select
            className="ds-input text-xs sm:col-span-2"
            value={targetYear}
            onChange={(e) => setTargetYear(Number(e.target.value))}
          >
            {[now.getFullYear(), now.getFullYear() + 1].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <input
            type="text"
            className="ds-input text-xs sm:col-span-4"
            placeholder="Monthly theme / goal (e.g. Winter drinks launch & BOGO)..."
            value={campaignGoal}
            onChange={(e) => setCampaignGoal(e.target.value)}
          />

          <button
            type="submit"
            disabled={generatingVersions}
            className="ds-btn ds-btn-primary text-xs justify-center sm:col-span-3"
          >
            {generatingVersions ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <CalendarDays className="h-3.5 w-3.5" />
            )}
            <span>
              {generatingVersions ? "Planning Month..." : "Generate 3 Month Plans"}
            </span>
          </button>
        </form>
      </div>

      {banner && (
        <div
          className="ds-well p-3.5 text-xs flex items-center justify-between gap-3"
          style={{ color: "var(--c-ok)" }}
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {banner}
          </span>
          <Link
            href={`/w/${workspaceId}/calendar`}
            className="underline font-medium shrink-0"
          >
            Go to Calendar
          </Link>
        </div>
      )}

      {error && (
        <div className="ds-well p-3.5 text-xs" style={{ color: "var(--c-err)" }}>
          {error}
        </div>
      )}

      {/* Calendar Version Comparison Panel */}
      {draftVersions.length > 0 && (
        <div className="ds-panel p-5 space-y-4">
          <div>
            <h2 className="text-lg font-medium">
              Compare Calendar Plans ({draftVersions.length})
            </h2>
            <p className="text-xs" style={{ color: "var(--muted)" }}>
              Selecting a version places every post directly on its calendar date and deletes unselected drafts.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {draftVersions.map((v) => (
              <div
                key={v.planId}
                className="ds-well p-4 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div>
                    <h3 className="text-sm font-semibold">{v.versionLabel}</h3>
                    <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                      {v.strategySummary}
                    </p>
                  </div>

                  <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                    {(v.slots || []).map((s, idx) => (
                      <div
                        key={idx}
                        className="p-2 rounded-lg text-[11px] border space-y-0.5"
                        style={{
                          borderColor: "var(--border)",
                          background: "var(--surface)",
                        }}
                      >
                        <div
                          className="flex items-center justify-between gap-1 font-mono text-[10px]"
                          style={{ color: "var(--muted)" }}
                        >
                          <span>
                            {s.date} · {s.time}
                          </span>
                          <span>
                            {s.platform} · {s.contentType}
                          </span>
                        </div>
                        <div className="font-medium">{s.topic}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={selectingId !== null}
                  onClick={() => handleSelectVersion(v.planId)}
                  className="ds-btn ds-btn-primary w-full justify-center text-xs"
                >
                  {selectingId === v.planId ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Check className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {selectingId === v.planId
                      ? "Placing on Calendar..."
                      : `Use This Calendar (${(v.slots || []).length} posts)`}
                  </span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Calendar Idea Brainstorming Chat */}
      <div className="ds-panel flex flex-col h-[50vh] min-h-[360px]">
        <div
          className="px-5 py-3 border-b flex items-center gap-2 text-xs font-medium"
          style={{ borderColor: "var(--border)", color: "var(--muted)" }}
        >
          <Lightbulb className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
          <span>Calendar Idea & Concept Brainstormer</span>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg, idx) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={idx}
                className={`flex items-start gap-3 ${isUser ? "justify-end" : "justify-start"}`}
              >
                {!isUser && (
                  <div className="ds-well h-8 w-8 rounded-full flex items-center justify-center shrink-0">
                    <Bot
                      className="h-4 w-4"
                      style={{ color: "var(--accent-text)" }}
                    />
                  </div>
                )}

                <div
                  className="max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed"
                  style={
                    isUser
                      ? {
                          background: "var(--accent)",
                          color: "var(--accent-ink)",
                        }
                      : { background: "var(--well)", color: "var(--text)" }
                  }
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>

                {isUser && (
                  <div className="ds-well h-8 w-8 rounded-full flex items-center justify-center shrink-0">
                    <User
                      className="h-4 w-4"
                      style={{ color: "var(--muted)" }}
                    />
                  </div>
                )}
              </div>
            );
          })}

          {sending && (
            <div
              className="flex items-center gap-3 text-xs"
              style={{ color: "var(--muted)" }}
            >
              <div className="ds-well h-8 w-8 rounded-full flex items-center justify-center">
                <Loader2
                  className="h-4 w-4 animate-spin"
                  style={{ color: "var(--accent-text)" }}
                />
              </div>
              <span>Brainstorming calendar ideas with your brand memory...</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Idea Prompt Chips */}
        <div
          className="px-4 py-2.5 border-t flex gap-2 overflow-x-auto"
          style={{ borderColor: "var(--border)" }}
        >
          {IDEA_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => handleSend(q)}
              disabled={sending}
              className="ds-well px-3 py-1.5 rounded-full text-xs whitespace-nowrap hover:opacity-80 transition-opacity"
              style={{ color: "var(--muted)" }}
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3.5 border-t flex items-center gap-2.5"
          style={{ borderColor: "var(--border)" }}
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask for new calendar ideas, festival campaigns, carousel series, or reel hooks..."
            className="ds-input flex-1"
            disabled={sending}
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="ds-btn ds-btn-primary px-4 py-2.5 shrink-0"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
