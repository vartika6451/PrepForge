"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Sparkles,
  Building2,
  Calendar as CalendarIcon,
  Clock,
  Layers,
  Code2,
  GraduationCap,
  Briefcase
} from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAuth } from "@/context/AuthContext";
import { toLocalDateString } from "@/lib/dates";
import { getBrowserTimeZone } from "@/lib/time";

const TARGET_ROLES = [
  "Software Engineer",
  "SDE Intern",
  "Full Stack Developer",
  "Backend Developer",
  "Frontend Developer",
  "Systems & DevOps Engineer"
];

const PRESET_COMPANIES = [
  "Google",
  "Microsoft",
  "Amazon",
  "Meta",
  "Apple",
  "Netflix",
  "Uber",
  "Stripe",
  "Atlassian",
  "Adobe",
  "Goldman Sachs",
  "Early-Stage High Growth Startups"
];

const EDUCATION_LEVELS = [
  "Undergraduate (CS / Eng)",
  "Master's Degree (CS / Eng)",
  "Bootcamp Graduate",
  "Self-Taught Developer",
  "Working Professional / Transitioning"
];

const EXPERIENCE_LEVELS = [
  { id: "Beginner", label: "Beginner", desc: "Starting interview prep or refreshing foundational DSA" },
  { id: "Intermediate", label: "Intermediate", desc: "Solved 50-100 questions, comfortable with core patterns" },
  { id: "Advanced", label: "Advanced", desc: "Cracking FAANG / hard algorithmic & distributed systems rounds" }
];

const STUDY_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];

const FOCUS_AREAS = [
  { id: "DSA", label: "DSA Patterns", desc: "22 algorithmic patterns with LeetCode deep-dives" },
  { id: "Development", label: "Full-Stack Development", desc: "React, Next.js, Node.js, REST & Databases" },
  { id: "Core CS Subjects", label: "Core CS Fundamentals", desc: "OS, DBMS, Computer Networks & OOP" },
  { id: "SQL", label: "SQL Queries & Schema Design", desc: "Complex joins, window functions, and analytics" },
  { id: "System Design", label: "System Design & Distributed Systems", desc: "Scaling, caching, rate limiting, and architectures" },
  { id: "Interview Practice", label: "Technical Interview Questions", desc: "Output predictions, execution flow, and tradeoffs" }
];

const LANGUAGES = [
  { id: "Python", label: "Python", ext: "py" },
  { id: "Java", label: "Java", ext: "java" },
  { id: "C++", label: "C++", ext: "cpp" },
  { id: "JavaScript", label: "JavaScript / TypeScript", ext: "ts" }
];

export default function OnboardingPage() {
  const router = useRouter();
  const { user, profile, refreshUser } = useAuth();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [fullName, setFullName] = useState("");
  const [educationLevel, setEducationLevel] = useState("Undergraduate (CS / Eng)");
  const [targetRole, setTargetRole] = useState("Software Engineer");
  const [customRole] = useState("");
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>(["Google", "Microsoft", "Amazon"]);
  const [customCompanyInput, setCustomCompanyInput] = useState("");
  const [experienceLevel, setExperienceLevel] = useState<"Beginner" | "Intermediate" | "Advanced">("Intermediate");

  // Default target date: 90 days from today (lazy initial state, no effect needed).
  const [targetDate, setTargetDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 90);
    return toLocalDateString(d);
  });

  const [dailyStudyHours, setDailyStudyHours] = useState(3);
  const [preferredDays, setPreferredDays] = useState<string[]>([
    "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"
  ]);
  const [focusAreas, setFocusAreas] = useState<string[]>(["DSA", "Development", "Core CS Subjects"]);
  const [preferredLanguage, setPreferredLanguage] = useState<"C++" | "Java" | "Python" | "JavaScript">("Python");
  const [bio] = useState("");

  // Prefill from the account/profile when they load or change
  // (adjust state during render instead of in an effect).
  const [prefillSource, setPrefillSource] = useState<{ user: typeof user; profile: typeof profile }>({
    user: null,
    profile: null
  });
  if (prefillSource.user !== user || prefillSource.profile !== profile) {
    setPrefillSource({ user, profile });
    if (user?.name) setFullName(user.name);
    if (profile?.full_name) setFullName(profile.full_name);
    if (profile?.target_role) setTargetRole(profile.target_role);
  }

  function toggleCompany(company: string) {
    if (selectedCompanies.includes(company)) {
      if (selectedCompanies.length > 1) {
        setSelectedCompanies(selectedCompanies.filter(c => c !== company));
      }
    } else {
      setSelectedCompanies([...selectedCompanies, company]);
    }
  }

  function addCustomCompany() {
    if (customCompanyInput.trim() && !selectedCompanies.includes(customCompanyInput.trim())) {
      setSelectedCompanies([...selectedCompanies, customCompanyInput.trim()]);
      setCustomCompanyInput("");
    }
  }

  function toggleDay(day: string) {
    if (preferredDays.includes(day)) {
      if (preferredDays.length > 1) {
        setPreferredDays(preferredDays.filter(d => d !== day));
      }
    } else {
      setPreferredDays([...preferredDays, day]);
    }
  }

  function toggleFocusArea(area: string) {
    if (focusAreas.includes(area)) {
      if (focusAreas.length > 1) {
        setFocusAreas(focusAreas.filter(a => a !== area));
      }
    } else {
      setFocusAreas([...focusAreas, area]);
    }
  }

  async function handleCompleteOnboarding() {
    setError(null);
    setLoading(true);

    const finalRole = targetRole === "Other" && customRole.trim() ? customRole.trim() : targetRole;

    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim() || user?.name || "Developer",
          educationLevel,
          targetRole: finalRole,
          targetCompanies: selectedCompanies,
          experienceLevel,
          targetDate,
          dailyStudyHours,
          preferredDays,
          focusAreas,
          preferredLanguage,
          bio,
          timezone: getBrowserTimeZone()
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to complete onboarding");
      }

      await refreshUser();
      router.push("/dashboard");
    } catch (err) {
      setError((err instanceof Error && err.message) || "Failed to generate personalized study plan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container size="prose" className="py-8 sm:py-12">
      <div className="mx-auto w-full max-w-2xl">
        <PageHeader
          eyebrow="Welcome to PrepForge"
          title="Set up your study plan"
          description="Answer a few questions so we can build a personalized preparation schedule."
          className="mb-8"
        />

        {/* Wizard Header & Stepper */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs tabular-nums text-body mb-2">
            <span>STEP {step} OF 4</span>
            <span>{Math.round((step / 4) * 100)}% COMPLETED</span>
          </div>
          {/* Progress bar */}
          <div className="w-full h-1.5 rounded-full bg-border-subtle overflow-hidden">
            <div
              className="h-full bg-accent transition-all duration-300 ease-out"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-surface-secondary border border-status-danger/40 text-xs text-status-danger">
            {error}
          </div>
        )}

        {/* Card */}
        <div className="rounded-card border border-border bg-surface/90 p-6 sm:p-10 shadow-card">
          {/* STEP 1: Profile & Target Role */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent-muted border border-accent text-accent-hover text-xs font-medium mb-2">
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Target Role & Profile</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-heading tracking-tight">
                  What role are you forging your skills for?
                </h2>
                <p className="text-xs sm:text-sm text-body mt-1">
                  We use your target role to prioritize core algorithms, system concepts, and development masterclasses.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label htmlFor="onb-name" className="block text-xs font-medium text-body mb-1.5">
                    Your Full Name
                  </label>
                  <input id="onb-name"
                    type="text"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="Alex Mercer"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface-secondary text-sm text-heading placeholder-body focus:outline-none focus:border-accent"
                  />
                </div>

                <div>
                  <label htmlFor="onb-education" className="block text-xs font-medium text-body mb-1.5">
                    Current Education Level / Status
                  </label>
                  <select id="onb-education"
                    value={educationLevel}
                    onChange={e => setEducationLevel(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface-secondary text-sm text-heading focus:outline-none focus:border-accent"
                  >
                    {EDUCATION_LEVELS.map(lvl => (
                      <option key={lvl} value={lvl} className="bg-surface-secondary text-heading">
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-body mb-2">
                    Target Engineering Role
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {TARGET_ROLES.map(role => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setTargetRole(role)}
                        className={`p-3 rounded-xl border text-left text-xs font-medium transition flex items-center justify-between ${
                          targetRole === role
                            ? "bg-accent-muted border-accent text-heading shadow-sm"
                            : "bg-surface-secondary border-border text-body hover:border-accent hover:text-heading"
                        }`}
                      >
                        <span>{role}</span>
                        {targetRole === role && <Check className="w-4 h-4 text-accent-hover" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Companies & Experience & Target Date */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-secondary border border-status-info/30 text-status-info text-xs font-medium mb-2">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Target Companies & Timeline</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-heading tracking-tight">
                  Where do you want to interview and when?
                </h2>
                <p className="text-xs sm:text-sm text-body mt-1">
                  We calibrate your study milestones according to your interview timeline and experience level.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-body mb-2">
                    Target Companies (Select multiple or add your own)
                  </label>
                  <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto p-1">
                    {PRESET_COMPANIES.map(company => {
                      const isSelected = selectedCompanies.includes(company);
                      return (
                        <button
                          key={company}
                          type="button"
                          onClick={() => toggleCompany(company)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                            isSelected
                              ? "bg-accent text-accent-text border border-accent-hover"
                              : "bg-surface-secondary border border-border text-body hover:border-accent"
                          }`}
                        >
                          {company}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2 mt-2">
                    <input aria-label="Custom company name"
                      type="text"
                      value={customCompanyInput}
                      onChange={e => setCustomCompanyInput(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addCustomCompany();
                        }
                      }}
                      placeholder="Add custom company (e.g., Jane Street)..."
                      className="flex-1 px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading placeholder-body focus:outline-none focus:border-accent"
                    />
                    <button
                      type="button"
                      onClick={addCustomCompany}
                      className="px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs font-medium text-heading hover:bg-canvas"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="onb-date" className="block text-xs font-medium text-body mb-1.5 flex items-center gap-1.5">
                      <CalendarIcon className="w-3.5 h-3.5 text-accent-hover" />
                      <span>Target Interview Date</span>
                    </label>
                    <input id="onb-date"
                      type="date"
                      value={targetDate}
                      onChange={e => setTargetDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface-secondary text-sm text-heading focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div>
                    <label htmlFor="onb-experience" className="block text-xs font-medium text-body mb-1.5 flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-status-info" />
                      <span>Experience Level</span>
                    </label>
                    <select id="onb-experience"
                      value={experienceLevel}
                      onChange={e => setExperienceLevel(e.target.value as typeof experienceLevel)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface-secondary text-sm text-heading focus:outline-none focus:border-accent"
                    >
                      {EXPERIENCE_LEVELS.map(exp => (
                        <option key={exp.id} value={exp.id} className="bg-surface-secondary text-heading">
                          {exp.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Study Schedule & Language */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-secondary border border-status-success/40 text-status-success text-xs font-medium mb-2">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Routine & Language</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-heading tracking-tight">
                  Design your daily study cadence
                </h2>
                <p className="text-xs sm:text-sm text-body mt-1">
                  Realistic consistency beats cramming. Choose how much time and which days you want to dedicate.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span id="onb-hours-label" className="text-xs font-medium text-body">
                      Daily Study Commitment
                    </span>
                    <span className="text-xs font-bold tabular-nums text-accent-hover">
                      {dailyStudyHours} hour{dailyStudyHours > 1 ? "s" : ""} / day
                    </span>
                  </div>
                  <div role="group" aria-labelledby="onb-hours-label" className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5, 6].map(hours => (
                      <button
                        key={hours}
                        type="button"
                        onClick={() => setDailyStudyHours(hours)}
                        className={`flex-1 py-2 rounded-xl text-xs font-semibold tabular-nums border transition ${
                          dailyStudyHours === hours
                            ? "bg-accent text-accent-text border-accent-hover shadow-sm"
                            : "bg-surface-secondary border-border text-body hover:text-heading"
                        }`}
                      >
                        {hours}h
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-body mb-2">
                    Preferred Study Days
                  </label>
                  <div className="grid grid-cols-7 gap-1.5">
                    {STUDY_DAYS.map(day => {
                      const isSelected = preferredDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleDay(day)}
                          className={`py-2 px-1 rounded-xl text-[11px] font-medium border transition text-center ${
                            isSelected
                              ? "bg-surface-secondary border-status-success/40 text-status-success"
                              : "bg-surface-secondary border-border text-body hover:text-heading"
                          }`}
                        >
                          {day.slice(0, 3)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-body mb-2 flex items-center gap-1.5">
                    <Code2 className="w-3.5 h-3.5 text-status-warning" />
                    <span>Primary Programming Language</span>
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {LANGUAGES.map(lang => (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() => setPreferredLanguage(lang.id as typeof preferredLanguage)}
                        className={`p-3 rounded-xl border text-center text-xs font-medium transition ${
                          preferredLanguage === lang.id
                            ? "bg-accent-muted border-accent text-heading font-semibold"
                            : "bg-surface-secondary border-border text-body hover:text-heading"
                        }`}
                      >
                        <div>{lang.label}</div>
                        <div className="text-[10px] text-body font-mono mt-0.5">.{lang.ext}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Focus Areas & Review */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-secondary border border-border text-status-info text-xs font-medium mb-2">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Curriculum & Focus Areas</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-heading tracking-tight">
                  What pillars do you want to focus on?
                </h2>
                <p className="text-xs sm:text-sm text-body mt-1">
                  We generate your daily tasks according to these subjects. You can customize them anytime in Settings.
                </p>
              </div>

              <div className="space-y-2.5">
                {FOCUS_AREAS.map(area => {
                  const isSelected = focusAreas.includes(area.id);
                  return (
                    <button
                      key={area.id}
                      type="button"
                      onClick={() => toggleFocusArea(area.id)}
                      className={`w-full p-3.5 rounded-xl border text-left transition flex items-center justify-between ${
                        isSelected
                          ? "bg-accent-muted border-accent text-heading"
                          : "bg-surface-secondary border-border text-body hover:border-accent hover:text-heading"
                      }`}
                    >
                      <div>
                        <div className="text-xs sm:text-sm font-semibold text-heading flex items-center gap-2">
                          <span>{area.label}</span>
                          {isSelected && (
                            <span className="text-[10px] tabular-nums px-1.5 py-0.2 rounded bg-accent-muted text-accent-hover">
                              Selected
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-body mt-0.5">{area.desc}</div>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-md flex items-center justify-center border transition ${
                          isSelected
                            ? "bg-accent border-accent text-accent-text"
                            : "border-border bg-surface-secondary"
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Stepper Navigation Buttons */}
          <div className="mt-8 pt-6 border-t border-border-subtle flex items-center justify-between gap-3">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-body hover:text-heading bg-surface-secondary border border-border hover:border-accent transition flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-accent-text bg-accent hover:bg-accent-hover shadow-card transition flex items-center gap-2"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCompleteOnboarding}
                disabled={loading}
                className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-accent-text bg-accent hover:bg-accent-hover shadow-card transition flex items-center gap-2 disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-status-warning" />
                <span>{loading ? "Forging Your Study Plan..." : "Generate Study Plan & Launch"}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </Container>
  );
}
