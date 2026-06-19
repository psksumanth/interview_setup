"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";

type DesignPrompt = {
  id: string;
  title: string;
  question: string;
  theoryAnswer: string[];
};

const DESIGN_PROMPTS: DesignPrompt[] = [
  {
    id: "payment-system",
    title: "Design Payment System",
    question: `System design: Payment System

An online commerce company is expanding to multiple regions and needs a payment system that supports card and UPI transactions. During peak traffic, users often retry checkout multiple times when network latency is high, and this has previously resulted in duplicate charge attempts and customer complaints.

The team wants a reliable architecture that prevents duplicate payments, supports retries safely, and keeps transaction records accurate even when downstream providers are slow or temporarily unavailable. They also need a reconciliation flow to verify internal transaction state against external payment gateway reports.

Using the tools provided, design the system such that the existing checkout experience remains as it is. Provide an optimized design that can process high traffic with strong correctness and operational visibility.

Components:
1. Cloud infrastructure
2. Backend
3. Client`,
    theoryAnswer: [
      "Define payment lifecycle states: initiated, authorized, captured, settled, failed, refunded.",
      "Use idempotency keys for every client payment request to prevent double charges.",
      "Separate synchronous user flow from asynchronous settlement and reconciliation.",
      "Integrate with gateways using adapters and circuit breakers for provider outages.",
      "Store immutable payment events and derive current state from validated transitions.",
      "Run reconciliation jobs against gateway reports to detect drift and mismatches.",
      "Enforce strict audit logs, PCI scope isolation, and alerting for payment anomalies.",
    ],
  },
  {
    id: "sale-api-control",
    title: "Design Sale API Control",
    question: `System design: Sale API Control

A game shop is planning to allow preorders for a popular gaming console through their website. In past sales, some users have automated a process to repeatedly try to order the device until it succeeds. Once this caused 3 hours of downtime on their side.

They have decided to use an API limiter to filter malicious customers and block them for future visits. They need to do quality control and develop a way to execute API request filtering at the server. This will provide customers a bug-free and fair chance to buy the device.

Using the tools provided, design the system such that the existing functionality of the site remains as it is. Provide an optimized design that can integrate this API-level filtering to be used only on the day of sales.

Components:
1. Cloud infrastructure
2. Backend
3. Client`,
    theoryAnswer: [
      "Add an API gateway layer for authentication, quotas, and request schema validation.",
      "Evaluate pricing and discount policies in a dedicated rules engine with versioned configs.",
      "Apply layered rate limiting (per user, merchant, IP, and global burst limits).",
      "Use idempotent order-intent tokens so retries do not create duplicate sales.",
      "Introduce a policy decision log for every accepted or rejected sale request.",
      "Protect dependencies with timeouts, retries with jitter, and fallback modes.",
      "Publish approved sale events to queue for downstream fulfillment and analytics.",
    ],
  },
  {
    id: "url-shortener",
    title: "Design TinyURL",
    question: `System design: TinyURL

A content platform wants to introduce a URL shortening feature for campaigns, social posts, and QR code usage. Their current redirect implementation is basic and cannot handle large traffic spikes during viral events, causing slow redirects and occasional failures.

They need a robust short-link service that supports custom aliases, expiration, and click analytics without impacting redirect latency. The business also wants reliable insights for campaign tracking while keeping write and read paths scalable.

Using the tools provided, design the system such that existing link sharing functionality remains as it is. Provide an optimized design that can scale for high read traffic and maintain low-latency redirects.

Components:
1. Cloud infrastructure
2. Backend
3. Client`,
    theoryAnswer: [
      "Clarify APIs: create short link, redirect, stats endpoint, optional expiration.",
      "Estimate capacity: QPS for writes and reads, storage for mappings + analytics events.",
      "Use key generation strategy (base62, snowflake-style IDs, or pre-generated pools) with collision checks.",
      "Store hot mappings in cache and source of truth in a durable KV or partitioned DB.",
      "Support high redirect performance with CDN + edge caching and fallback to backend lookup.",
      "Add async pipeline for analytics events (queue + stream processor + warehouse).",
      "Protect abuse: rate limiting, malware checks, and domain allow/deny rules.",
    ],
  },
  {
    id: "chat-system",
    title: "Design Real-time Chat",
    question: `System design: Real-time Chat

A collaboration product is launching an in-app chat feature with direct messages and group channels. In pilot runs, users reported delayed message delivery and inconsistent read receipts during traffic spikes and unstable mobile network conditions.

The company needs a real-time chat architecture that keeps message delivery fast and ordered, supports online status, and allows users to search past conversations. The system should also handle offline users gracefully and sync data when they reconnect.

Using the tools provided, design the system such that existing product workflows remain as they are. Provide an optimized design for reliability, scalability, and user experience across web and mobile clients.

Components:
1. Cloud infrastructure
2. Backend
3. Client`,
    theoryAnswer: [
      "Use WebSocket gateways for real-time fanout and fall back to push notifications when offline.",
      "Persist messages in append-only logs or partitioned message tables by conversation ID.",
      "Track read receipts and presence in low-latency stores, with periodic compaction.",
      "Guarantee ordering per conversation with sequence numbers and idempotent client retries.",
      "Backfill historical messages via paginated APIs and index content in search service.",
      "Implement media handling through object storage + signed URLs.",
      "Secure transport and payloads with auth tokens, encryption at rest, and abuse monitoring.",
    ],
  },
  {
    id: "payment-ledger",
    title: "Design Payment Ledger",
    question: `System design: Payment Ledger

A fintech platform has multiple services posting financial events, and inconsistencies have appeared between account balances and payment records after partial failures. Audit and compliance teams require a trustworthy ledger model with a complete and immutable history.

They want a ledger service that records every transaction reliably, enforces correctness in balance movement, and supports reconciliation across internal systems and external settlement partners. The solution should make debugging financial discrepancies fast and traceable.

Using the tools provided, design the system such that existing payment flows continue to work without major client-side changes. Provide an optimized design for data integrity, auditability, and operational resilience.

Components:
1. Cloud infrastructure
2. Backend
3. Client`,
    theoryAnswer: [
      "Model every transaction as immutable double-entry records.",
      "Ensure idempotency via client keys and unique transaction constraints.",
      "Process writes through a transactional boundary with strict consistency for balance updates.",
      "Publish ledger events through an outbox pattern to avoid dual-write issues.",
      "Build reconciliation jobs to compare internal balances with external payment processors.",
      "Support auditability with append-only history, versioned schemas, and tamper-evident logs.",
      "Include SLO-driven alerting for failed postings, drift thresholds, and delayed settlements.",
    ],
  },
];

const Whiteboard = dynamic(() => import("./whiteboard"), { ssr: false });

export default function Home() {
  const [activePromptId, setActivePromptId] = useState(DESIGN_PROMPTS[0].id);
  const [showTheory, setShowTheory] = useState(false);
  const [requirements, setRequirements] = useState("");
  const [estimation, setEstimation] = useState("");
  const [apiDesign, setApiDesign] = useState("");
  const [dbSchema, setDbSchema] = useState("");
  const [timeLeft, setTimeLeft] = useState(45 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning || timeLeft === 0) return;
    const id = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (timeLeft === 0) setTimerRunning(false);
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const activePrompt = useMemo(
    () =>
      DESIGN_PROMPTS.find((prompt) => prompt.id === activePromptId) ??
      DESIGN_PROMPTS[0],
    [activePromptId]
  );


  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_left,_#f7f2e8_0%,_#efe3cf_30%,_#e8dac2_55%,_#ddd0b7_100%)] p-4 md:p-8">
      <main className="mx-auto grid w-full max-w-[1300px] gap-5 lg:grid-cols-[1.1fr_1.4fr]">
        <section className="rounded-3xl border border-black/10 bg-[#1f1d1a] p-6 text-[#f8f1e5] shadow-[0_20px_45px_rgba(31,29,26,0.28)] md:p-7">
          <p className="text-xs uppercase tracking-[0.22em] text-[#d5b074]">
            System Design Studio
          </p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight md:text-4xl">
            Practice with question, theory, and free-form whiteboarding.
          </h1>

          <div className="mt-5 flex items-center justify-between rounded-2xl border border-[#f2d8a7]/20 bg-[#2c2823] px-5 py-3">
            <span
              className={`font-mono text-3xl font-bold tabular-nums tracking-tight ${
                timeLeft === 0
                  ? "text-red-400"
                  : timeLeft <= 300
                  ? "text-orange-400"
                  : "text-[#f2d8a7]"
              }`}
            >
              {formatTime(timeLeft)}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                disabled={timeLeft === 0}
                className="rounded-full bg-[#d5b074] px-4 py-1.5 text-sm font-semibold text-[#2c2823] transition hover:brightness-110 disabled:opacity-40"
              >
                {timerRunning ? "Pause" : "Start"}
              </button>
              <button
                type="button"
                onClick={() => { setTimeLeft(45 * 60); setTimerRunning(false); }}
                className="rounded-full border border-[#f2d8a7]/20 px-4 py-1.5 text-sm font-medium text-[#f2d8a7] transition hover:bg-[#352d20]"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <label className="text-sm font-medium text-[#f2d8a7]" htmlFor="question">
              Choose a prompt
            </label>
            <select
              id="question"
              className="w-full rounded-2xl border border-[#f2d8a7]/20 bg-[#2c2823] px-4 py-3 text-sm outline-none transition focus:border-[#f2d8a7]/60"
              value={activePromptId}
              onChange={(event) => setActivePromptId(event.target.value)}
            >
              {DESIGN_PROMPTS.map((prompt) => (
                <option key={prompt.id} value={prompt.id}>
                  {prompt.title}
                </option>
              ))}
            </select>
          </div>

          <article className="mt-6 rounded-2xl border border-[#f2d8a7]/25 bg-[#28241f] p-4">
            <h2 className="text-lg font-semibold text-[#ffe4b8]">{activePrompt.title}</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#f8f1e5]/90">
              {activePrompt.question}
            </p>
          </article>

          <div className="mt-5 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowTheory((current) => !current)}
              className="rounded-full bg-[#d5b074] px-4 py-2 text-sm font-semibold text-[#2c2823] transition hover:brightness-110"
            >
              {showTheory ? "Hide Theory" : "Show Theory Answer"}
            </button>
            <span className="text-xs uppercase tracking-[0.12em] text-[#f8f1e5]/70">
              interview mode
            </span>
          </div>

          {showTheory ? (
            <div className="mt-4 rounded-2xl border border-[#f2d8a7]/25 bg-[#2f2a23] p-4">
              <h3 className="text-sm font-semibold uppercase tracking-[0.08em] text-[#f2d8a7]">
                Theory Outline
              </h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-[#f8f1e5]/95">
                {activePrompt.theoryAnswer.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="mt-6">
            <p className="text-sm font-medium text-[#f2d8a7]">Design breakdown</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div className="flex flex-col rounded-2xl border border-[#f2d8a7]/20 bg-[#2c2823] p-3">
                <label
                  htmlFor="requirements"
                  className="text-xs font-semibold uppercase tracking-[0.1em] text-[#d5b074]"
                >
                  Requirements
                </label>
                <textarea
                  id="requirements"
                  value={requirements}
                  onChange={(event) => setRequirements(event.target.value)}
                  placeholder="Functional &amp; non-functional..."
                  className="mt-2 min-h-[6rem] w-full flex-1 resize-none bg-transparent text-sm leading-6 text-[#f8f1e5]/90 outline-none placeholder:text-[#f8f1e5]/35"
                />
              </div>
              <div className="flex flex-col rounded-2xl border border-[#f2d8a7]/20 bg-[#2c2823] p-3">
                <label
                  htmlFor="estimation"
                  className="text-xs font-semibold uppercase tracking-[0.1em] text-[#d5b074]"
                >
                  Estimation
                </label>
                <textarea
                  id="estimation"
                  value={estimation}
                  onChange={(event) => setEstimation(event.target.value)}
                  placeholder="QPS, storage, bandwidth..."
                  className="mt-2 min-h-[6rem] w-full flex-1 resize-none bg-transparent text-sm leading-6 text-[#f8f1e5]/90 outline-none placeholder:text-[#f8f1e5]/35"
                />
              </div>
              <div className="flex flex-col rounded-2xl border border-[#f2d8a7]/20 bg-[#2c2823] p-3">
                <label
                  htmlFor="api-design"
                  className="text-xs font-semibold uppercase tracking-[0.1em] text-[#d5b074]"
                >
                  API Design
                </label>
                <textarea
                  id="api-design"
                  value={apiDesign}
                  onChange={(event) => setApiDesign(event.target.value)}
                  placeholder="Endpoints, methods, payloads..."
                  className="mt-2 min-h-[6rem] w-full flex-1 resize-none bg-transparent text-sm leading-6 text-[#f8f1e5]/90 outline-none placeholder:text-[#f8f1e5]/35"
                />
              </div>
              <div className="flex flex-col rounded-2xl border border-[#f2d8a7]/20 bg-[#2c2823] p-3">
                <label
                  htmlFor="db-schema"
                  className="text-xs font-semibold uppercase tracking-[0.1em] text-[#d5b074]"
                >
                  Database Schema
                </label>
                <textarea
                  id="db-schema"
                  value={dbSchema}
                  onChange={(event) => setDbSchema(event.target.value)}
                  placeholder="Tables, fields, indexes..."
                  className="mt-2 min-h-[6rem] w-full flex-1 resize-none bg-transparent text-sm leading-6 text-[#f8f1e5]/90 outline-none placeholder:text-[#f8f1e5]/35"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-black/15 bg-[#faf8f4] p-4 shadow-[0_14px_30px_rgba(51,42,24,0.18)] md:p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#352d20]">Whiteboard</h2>
          </div>
          <div className="h-[65vh] min-h-[420px] overflow-hidden rounded-2xl border border-[#d5c7ad]">
            <Whiteboard />
          </div>
        </section>
      </main>
    </div>
  );
}
