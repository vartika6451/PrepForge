"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  BrainCircuit,
  Database,
  Server,
  Network,
  Cpu,
  Code2,
  CheckCircle2,
  Bookmark,
  BookmarkCheck,
  Search,
  ChevronRight,
  Play,
  FileCode,
  Check
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { StateMessage } from "@/components/ui/StateMessage";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";

interface CoreCSQuestion {
  id: string;
  type?: string;
  title: string;
  category: string;
  difficulty: string;
  explanation?: string;
  code_example?: string;
  sample_schema?: string;
  solution_query?: string;
  pattern_or_topic?: string;
  personal_notes?: string;
  user_status?: string;
  is_bookmarked?: boolean;
}

interface SqlResult {
  success?: boolean;
  message?: string;
  error?: string;
  hint?: string;
  columns?: string[];
  rows?: Record<string, React.ReactNode>[];
}

async function loadQuestions(
  subject: string,
  difficulty: string,
  search: string
): Promise<CoreCSQuestion[]> {
  const q = encodeURIComponent(search);
  const res = await fetch(`/api/questions?type=core_cs&category=${subject}&difficulty=${difficulty}&search=${q}`);
  const sqlRes = await fetch(`/api/questions?type=sql&difficulty=${difficulty}&search=${q}`);

  const combined: CoreCSQuestion[] = [];
  if (res.ok) {
    const d = await res.json();
    combined.push(...(d.questions || []));
  }
  if (sqlRes.ok && (subject === "all" || subject === "SQL")) {
    const d = await sqlRes.json();
    combined.push(...(d.questions || []));
  }
  return combined;
}

export default function CoreCSPage() {
  const { user } = useAuth();

  const [questions, setQuestions] = useState<CoreCSQuestion[]>([]);
  const [activeSubject, setActiveSubject] = useState("all");
  const [activeDifficulty, setActiveDifficulty] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Selected question modal / detail
  const [activeQuestion, setActiveQuestion] = useState<CoreCSQuestion | null>(null);
  const [personalNotes, setPersonalNotes] = useState("");
  const [savingProgress, setSavingProgress] = useState(false);

  // SQL Runner state
  const [sqlQuery, setSqlQuery] = useState("");
  const [sqlResult, setSqlResult] = useState<SqlResult | null>(null);
  const [runningSql, setRunningSql] = useState(false);

  const [questionsLoaded, setQuestionsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Reloads the list from event handlers (bookmark, progress updates, retry).
  const fetchQuestions = useCallback(async () => {
    try {
      setQuestions(await loadQuestions(activeSubject, activeDifficulty, searchQuery));
      setLoadError(null);
    } catch (err) {
      console.error(err);
      setLoadError("Unable to load questions. Please try again.");
    } finally {
      setQuestionsLoaded(true);
    }
  }, [activeSubject, activeDifficulty, searchQuery]);

  useEffect(() => {
    let cancelled = false;
    loadQuestions(activeSubject, activeDifficulty, searchQuery)
      .then(combined => {
        if (cancelled) return;
        setQuestions(combined);
        setLoadError(null);
      })
      .catch(err => {
        if (cancelled) return;
        console.error(err);
        setLoadError("Unable to load questions. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setQuestionsLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [activeSubject, activeDifficulty, searchQuery]);

  function openQuestion(q: CoreCSQuestion) {
    setActiveQuestion(q);
    setPersonalNotes(q.personal_notes || "");
    if (q.type === "sql") {
      setSqlQuery(q.solution_query ? "-- Write your SQL query here:\nSELECT * FROM " : "");
      setSqlResult(null);
    }
  }

  async function handleToggleBookmark(qId: string) {
    if (!user) return;
    try {
      const res = await fetch(`/api/questions/${qId}/bookmark`, { method: "POST" });
      if (res.ok) {
        fetchQuestions();
        if (activeQuestion?.id === qId) {
          setActiveQuestion(prev => (prev ? { ...prev, is_bookmarked: !prev.is_bookmarked } : prev));
        }
      }
    } catch (err) {
      console.error(err);
    }
  }

  async function handleUpdateStatus(status: string) {
    if (!user || !activeQuestion) return;
    setSavingProgress(true);

    try {
      const res = await fetch(`/api/questions/${activeQuestion.id}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          personalNotes,
          scheduleRevision: status === "solved"
        })
      });

      if (res.ok) {
        fetchQuestions();
        setActiveQuestion(prev =>
          prev ? { ...prev, user_status: status, personal_notes: personalNotes } : prev
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingProgress(false);
    }
  }

  async function handleRunSQL() {
    if (!activeQuestion) return;
    setRunningSql(true);
    setSqlResult(null);

    try {
      const res = await fetch("/api/questions/sql-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: activeQuestion.id,
          userQuery: sqlQuery
        })
      });
      const data = await res.json();
      setSqlResult(data);

      if (data.success) {
        // Automatically mark as solved
        handleUpdateStatus("solved");
      }
    } catch {
      setSqlResult({ success: false, error: "Execution test failed" });
    } finally {
      setRunningSql(false);
    }
  }

  const subjects = [
    { id: "all", label: "All Subjects", icon: BrainCircuit },
    { id: "Operating Systems", label: "Operating Systems", icon: Cpu },
    { id: "DBMS", label: "DBMS", icon: Database },
    { id: "Computer Networks", label: "Computer Networks", icon: Network },
    { id: "OOP", label: "OOP & SOLID", icon: Code2 },
    { id: "System Design", label: "System Design", icon: Server },
    { id: "SQL", label: "SQL Queries", icon: Database }
  ];

  return (
    <Container className="space-y-8 py-10 md:py-14">
      <PageHeader
        eyebrow="Computer science foundations"
        title="Core CS & SQL Playground"
        description="Theory and query practice tested in technical rounds: OS, DBMS, networks, OOP, system design and sandboxed SQL exercises."
        actions={
          <>
            <Button href="/interview-questions" variant="secondary" size="sm">
              Interview questions
            </Button>
            <Button href="/developer" variant="secondary" size="sm">
              Developer hub
            </Button>
          </>
        }
      />

      {/* Subject Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {subjects.map(s => {
          const Icon = s.icon;
          const isActive = activeSubject === s.id;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveSubject(s.id)}
              className={`flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-control px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                isActive
                  ? "bg-accent text-accent-text shadow-sm"
                  : "bg-surface border border-border text-body hover:text-heading hover:bg-surface-secondary"
              }`}
            >
              <Icon aria-hidden="true" className="w-3.5 h-3.5" />
              <span>{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Search & Difficulty Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <label htmlFor="core-cs-search" className="sr-only">
            Search Core CS questions
          </label>
          <input
            id="core-cs-search"
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search concepts, questions, or keywords..."
            className="w-full rounded-control border border-border bg-surface py-2 pl-9 pr-4 text-xs text-heading placeholder:text-body/80 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
          />
          <Search aria-hidden="true" className="w-4 h-4 text-body absolute left-3 top-2.5" />
        </div>

        <div className="flex items-center gap-1.5">
          {["all", "Easy", "Medium", "Hard"].map(diff => (
            <button
              key={diff}
              type="button"
              aria-pressed={activeDifficulty === diff}
              onClick={() => setActiveDifficulty(diff)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                activeDifficulty === diff
                  ? "bg-surface-secondary text-accent-hover border border-border"
                  : "bg-surface text-body hover:text-heading"
              }`}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>

      {/* Questions Grid */}
      {!questionsLoaded ? (
        <div role="status" aria-busy="true" aria-label="Loading questions" className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      ) : loadError ? (
        <StateMessage
          tone="error"
          title="Unable to display questions"
          description={loadError}
          action={
            <button
              type="button"
              onClick={() => void fetchQuestions()}
              className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold"
            >
              Retry
            </button>
          }
        />
      ) : questions.length === 0 ? (
        <StateMessage
          title="No questions matched"
          description="Try a different subject, difficulty or search term."
        />
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {questions.map(q => {
          const isSolved = q.user_status === "solved" || q.user_status === "mastered";
          return (
            <article
              key={q.id}
              className="relative p-5 rounded-card border border-border bg-surface hover:border-accent transition flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] tabular-nums px-2 py-0.5 rounded bg-surface-secondary text-status-info border border-border uppercase">
                      {q.category}
                    </span>
                    <span
                      className={`text-[10px] tabular-nums px-2 py-0.5 rounded ${
                        q.difficulty === "Easy"
                          ? "bg-surface-secondary text-status-success border border-border"
                          : q.difficulty === "Medium"
                          ? "bg-surface-secondary text-status-warning border border-border"
                          : "bg-surface-secondary text-status-danger border border-border"
                      }`}
                    >
                      {q.difficulty}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isSolved && (
                      <span className="flex items-center gap-1 text-[11px] font-medium text-status-success">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Solved</span>
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleToggleBookmark(q.id)}
                      aria-label={q.is_bookmarked ? `Remove bookmark: ${q.title}` : `Bookmark: ${q.title}`}
                      aria-pressed={Boolean(q.is_bookmarked)}
                      className="relative z-10 p-1 text-body hover:text-accent-hover"
                    >
                      {q.is_bookmarked ? (
                        <BookmarkCheck aria-hidden="true" className="w-4 h-4 text-accent-hover" />
                      ) : (
                        <Bookmark aria-hidden="true" className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm sm:text-base font-bold text-heading group-hover:text-accent-hover transition">
                    <button
                      type="button"
                      onClick={() => openQuestion(q)}
                      className="text-left after:absolute after:inset-0 after:content-['']"
                    >
                      {q.title}
                    </button>
                  </h3>
                  <p className="text-xs text-body mt-1 line-clamp-2">
                    {q.explanation}
                  </p>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-border flex items-center justify-between text-xs text-body">
                <span className="tabular-nums text-[11px] text-body">
                  Topic: {q.pattern_or_topic || q.category}
                </span>
                <span aria-hidden="true" className="text-accent-hover group-hover:translate-x-0.5 transition flex items-center gap-1 text-[11px] font-semibold">
                  <span>Explore</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </article>
          );
        })}
      </div>
      )}

      {/* Interactive Detail & Practice Modal */}
      {activeQuestion && (
        <Modal
          titleId="core-cs-question-title"
          onClose={() => setActiveQuestion(null)}
          widthClassName="max-w-3xl"
          className="max-h-[90vh] flex flex-col overflow-hidden"
        >
            {/* Modal Header */}
            <div className="p-6 border-b border-border flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] tabular-nums px-2 py-0.5 rounded bg-surface-secondary text-status-info border border-border uppercase">
                    {activeQuestion.category}
                  </span>
                  <span className="text-[10px] tabular-nums px-2 py-0.5 rounded bg-surface-secondary text-body">
                    {activeQuestion.difficulty}
                  </span>
                </div>
                <h2 id="core-cs-question-title" className="text-lg sm:text-xl font-bold text-heading">
                  {activeQuestion.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setActiveQuestion(null)}
                aria-label="Close question details"
                className="p-1.5 rounded-lg text-body hover:text-heading hover:bg-surface-secondary text-sm tabular-nums"
              >
                <span aria-hidden="true">✕</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* Question / Explanation */}
              <div>
                <h4 className="text-xs font-semibold text-body uppercase tracking-wider mb-2">
                  Concept & Architectural Breakdown
                </h4>
                <div className="text-xs sm:text-sm text-heading leading-relaxed whitespace-pre-line bg-surface-secondary p-4 rounded-xl border border-border">
                  {activeQuestion.explanation}
                </div>
              </div>

              {/* Code Example if available */}
              {activeQuestion.code_example && (
                <div>
                  <h4 className="text-xs font-semibold text-body uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <FileCode className="w-3.5 h-3.5 text-accent-hover" />
                    <span>Implementation Example</span>
                  </h4>
                  <pre className="p-4 rounded-xl bg-surface-secondary border border-border text-xs text-body overflow-x-auto font-mono">
                    <code>{activeQuestion.code_example}</code>
                  </pre>
                </div>
              )}

              {/* SQL Practice Playground (if SQL Question) */}
              {activeQuestion.type === "sql" && (
                <div className="p-5 rounded-xl border border-border bg-surface-secondary space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-status-warning uppercase tracking-wider flex items-center gap-1.5">
                      <Database className="w-4 h-4" />
                      <span>Sandboxed SQL Playground</span>
                    </h4>
                    <span className="text-[10px] text-body tabular-nums">Simulated Safe Environment</span>
                  </div>

                  {activeQuestion.sample_schema && (
                    <div>
                      <div className="text-[11px] font-semibold text-body mb-1">Target Schema:</div>
                      <pre className="p-3 rounded-lg bg-surface-secondary border border-border text-[11px] text-body font-mono overflow-x-auto">
                        <code>{activeQuestion.sample_schema}</code>
                      </pre>
                    </div>
                  )}

                  <div>
                    <label htmlFor="core-cs-sql" className="block text-[11px] font-semibold text-body mb-1">
                      Write Your Query:
                    </label>
                    <textarea
                      id="core-cs-sql"
                      rows={5}
                      value={sqlQuery}
                      onChange={e => setSqlQuery(e.target.value)}
                      placeholder="SELECT ... FROM ..."
                      className="w-full p-3 rounded-xl border border-border bg-surface-secondary text-xs text-heading tabular-nums placeholder:text-body focus:outline-none focus:border-accent resize-none"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={handleRunSQL}
                      disabled={runningSql}
                      className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{runningSql ? "Evaluating..." : "Run Query"}</span>
                    </button>

                    {activeQuestion.solution_query && (
                      <button
                        type="button"
                        onClick={() => setSqlQuery(activeQuestion.solution_query ?? "")}
                        className="text-xs text-accent-hover hover:underline"
                      >
                        Load Reference Solution
                      </button>
                    )}
                  </div>

                  {sqlResult && (
                    <div
                      className={`p-3.5 rounded-xl border text-xs ${
                        sqlResult.success
                          ? "bg-surface-secondary border-border text-status-success"
                          : "bg-surface-secondary border-border text-status-danger"
                      }`}
                    >
                      <div className="font-semibold">{sqlResult.message || sqlResult.error}</div>
                      {sqlResult.hint && (
                        <div className="text-[11px] mt-1 text-body">{sqlResult.hint}</div>
                      )}

                      {sqlResult.rows && (
                        <div className="mt-3 overflow-x-auto">
                          <table className="w-full text-left font-mono text-[11px]">
                            <thead>
                              <tr className="border-b border-border">
                                {sqlResult.columns?.map((col: string) => (
                                  <th key={col} className="pb-1 pr-3">
                                    {col}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {sqlResult.rows.map((row, i) => (
                                <tr key={i} className="border-b border-border">
                                  {sqlResult.columns?.map((col: string) => (
                                    <td key={col} className="py-1 pr-3">
                                      {row[col]}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Personal Notes */}
              <div>
                <label htmlFor="core-cs-notes" className="block text-xs font-semibold text-body uppercase tracking-wider mb-1.5">
                  Personal Revision Notes
                </label>
                <textarea
                  id="core-cs-notes"
                  rows={2}
                  value={personalNotes}
                  onChange={e => setPersonalNotes(e.target.value)}
                  placeholder="Note key interview tricks, edge cases, or trade-offs..."
                  className="w-full p-3 rounded-xl border border-border bg-surface-secondary text-xs text-heading placeholder:text-body focus:outline-none focus:border-accent resize-none"
                />
              </div>
            </div>

            {/* Modal Footer: Status controls */}
            <div className="p-4 bg-surface-secondary border-t border-border flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-xs text-body">Mark Status:</span>
                <button
                  type="button"
                  onClick={() => handleUpdateStatus("solved")}
                  disabled={savingProgress}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1 ${
                    activeQuestion.user_status === "solved" || activeQuestion.user_status === "mastered"
                      ? "bg-status-success text-white"
                      : "bg-surface text-body hover:text-heading"
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Solved</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateStatus("attempted")}
                  disabled={savingProgress}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    activeQuestion.user_status === "attempted"
                      ? "bg-status-warning text-white"
                      : "bg-surface text-body hover:text-heading"
                  }`}
                >
                  Attempted
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleBookmark(activeQuestion.id)}
                  aria-pressed={Boolean(activeQuestion.is_bookmarked)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-body bg-surface hover:bg-border-subtle flex items-center gap-1"
                >
                  <Bookmark aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>{activeQuestion.is_bookmarked ? "Bookmarked" : "Bookmark"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveQuestion(null)}
                  className="px-4 py-1.5 rounded-lg text-xs font-semibold text-heading bg-surface hover:bg-border-subtle"
                >
                  Close
                </button>
              </div>
            </div>
        </Modal>
      )}
    </Container>
  );
}
