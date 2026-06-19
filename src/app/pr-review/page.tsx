"use client";

import { useEffect, useMemo, useState } from "react";

type Company = "JPMorgan" | "Morgan Stanley" | "Goldman Sachs";

type PrReview = {
  id: string;
  title: string;
  language: string;
  severity: "Critical" | "High" | "Medium";
  companies: Company[];
  description: string;
  code: string;
  issues: string[];
  discussion: string[];
};

const REVIEWS: PrReview[] = [
  {
    id: "float-currency",
    title: "Float Arithmetic in Fee Calculation",
    language: "Java",
    severity: "Critical",
    companies: ["JPMorgan", "Morgan Stanley", "Goldman Sachs"],
    description:
      "A junior engineer added a fee calculation function for trade commission processing. The function loops through trades and accumulates total fees. It has been passing unit tests — but a QA engineer noticed a discrepancy in the final report. Review this code and identify all issues.",
    code: `public class FeeCalculator {

    public double calculateTotalFee(List<Trade> trades) {
        double total = 0.0;
        for (Trade trade : trades) {
            double fee = trade.getAmount() * 0.0025;  // 0.25% commission
            total += fee;
        }
        return total;
    }

    public double applyDiscount(double fee, String tier) {
        if ("platinum".equals(tier)) return fee * 0.9;
        if ("gold".equals(tier))     return fee * 0.95;
        return fee;
    }

    // Called from settlement service
    public static void main(String[] args) {
        List<Trade> trades = List.of(
            new Trade(19.99, "gold"),
            new Trade(20.01, "gold")
        );
        FeeCalculator calc = new FeeCalculator();
        double total = calc.calculateTotalFee(trades);
        System.out.println("Total fee: " + total);  // Expected: 0.1  Actual: ???
    }
}`,
    issues: [
      "Critical — Float precision: 0.1 + 0.2 ≠ 0.3 in IEEE 754. Accumulated float errors cause incorrect financial totals and regulatory reporting failures.",
      "Fix: Use Java's BigDecimal with RoundingMode.HALF_UP. Never use double or float for monetary values.",
      "Missing input validation: no check for negative amounts, missing 'amount' key, or non-numeric values.",
      "The discount function also multiplies floats — same precision issue propagates.",
      "No logging or audit trail for fee calculations required by financial compliance.",
      "Return type double is semantically wrong for money — should be BigDecimal.",
    ],
    discussion: [
      "Why does this matter? 0.1 + 0.2 in IEEE 754 = 0.30000000000000004. Across millions of trades, errors compound.",
      "Industry standard: new BigDecimal(\"19.99\").multiply(new BigDecimal(\"0.0025\")).setScale(2, RoundingMode.HALF_UP). Always construct BigDecimal from String, not double.",
      "PCI-DSS and SOX compliance require accurate, auditable financial calculations.",
      "What rounding mode should we use? ROUND_HALF_UP is common but check with the compliance team.",
      "Consider a Money value object that encapsulates currency + amount + rounding policy.",
    ],
  },
  {
    id: "sql-injection",
    title: "SQL Injection in Transaction Query",
    language: "Java",
    severity: "Critical",
    companies: ["JPMorgan", "Goldman Sachs"],
    description:
      "A backend service exposes an endpoint to fetch transaction history filtered by status. The function below is used directly by the REST API handler. A security audit flagged this code. Review it and identify all vulnerabilities and design issues.",
    code: `@Repository
public class TransactionRepository {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    public List<Transaction> getUserTransactions(String userId, String status) {
        String query = "SELECT * FROM transactions "
                     + "WHERE user_id = " + userId
                     + " AND status = '" + status + "'";
        return jdbcTemplate.query(query, transactionMapper);
    }

    public TransactionSummary getTransactionSummary(String accountId) {
        String query = "SELECT account_id, SUM(amount), COUNT(*) "
                     + "FROM transactions "
                     + "WHERE account_id = " + accountId;
        return jdbcTemplate.queryForObject(query, summaryMapper);
    }
}

// REST controller
@GetMapping("/transactions")
public ResponseEntity<?> getTransactions(
        @RequestParam String userId,
        @RequestParam(defaultValue = "pending") String status) {
    return ResponseEntity.ok(repository.getUserTransactions(userId, status));
}`,
    issues: [
      "Critical — SQL Injection: user_id and status are interpolated directly into the query. Attacker can pass: status = \"' OR '1'='1\" to return all transactions.",
      "Fix: Use PreparedStatement — jdbcTemplate.query(\"SELECT ... WHERE user_id = ? AND status = ?\", new Object[]{userId, status}, rowMapper).",
      "SELECT * exposes all columns including internal fields. Explicitly list only required columns.",
      "No authentication check — any caller can query any user_id.",
      "No input validation or sanitization on user_id or status before use.",
      "Missing pagination — unbounded result set could cause memory exhaustion or OOM.",
      "get_transaction_summary has the same injection bug via string concatenation.",
    ],
    discussion: [
      "OWASP Top 1 is Injection — SQL injection in financial APIs can expose all customer transaction data.",
      "PreparedStatement: jdbcTemplate.query(\"SELECT ... WHERE user_id = ? AND status = ?\", ps -> { ps.setLong(1, userId); ps.setString(2, status); }, rowMapper).",
      "Should we also validate that status is one of the allowed enum values before hitting the DB?",
      "Row-level security or a separate data access layer would prevent cross-user data leakage even if a bug slips through.",
      "Audit logging: every data access to transaction records should be logged with the requesting user and timestamp.",
    ],
  },
  {
    id: "race-condition",
    title: "Race Condition in Balance Deduction",
    language: "Java",
    severity: "Critical",
    companies: ["JPMorgan", "Morgan Stanley", "Goldman Sachs"],
    description:
      "This method is called by multiple threads in a high-throughput payment service to deduct funds from a user account before executing a trade. It was deployed to production and users started reporting duplicate charges during high traffic. Review this code.",
    code: `public class AccountService {

    public boolean deductBalance(String accountId, double amount) {
        double balance = repository.getBalance(accountId);  // SELECT balance FROM accounts

        if (balance >= amount) {
            // Thread A and Thread B can both reach here simultaneously
            // with the same balance value
            double newBalance = balance - amount;
            repository.setBalance(accountId, newBalance);  // UPDATE accounts SET balance = ?
            auditLog.record(accountId, amount, "DEDUCT");
            return true;
        }

        return false;
    }

    public void transfer(String fromId, String toId, double amount) {
        deductBalance(fromId, amount);
        creditBalance(toId, amount);
    }
}`,
    issues: [
      "Critical — Race condition (TOCTOU): Two threads read the same balance, both pass the check, both deduct — resulting in overdraft or double-spend.",
      "Fix: Use a single atomic UPDATE: 'UPDATE accounts SET balance = balance - ? WHERE id = ? AND balance >= ?'. Check affected rows = 1.",
      "The transfer() method is not atomic — deduct can succeed and credit can fail, leaving funds in limbo.",
      "Fix: Wrap transfer in a database transaction with rollback on failure.",
      "Using double for money — same float precision issue as before. Use BigDecimal.",
      "No retry logic or compensating transaction on partial failures.",
      "Audit log written outside the transaction — can succeed even if DB update fails.",
    ],
    discussion: [
      "TOCTOU (Time-of-Check-Time-of-Use): a classic concurrency bug. The gap between check and act is the vulnerability window.",
      "Database-level atomicity is the correct fix: 'UPDATE ... WHERE balance >= ?' and verify rowsAffected == 1.",
      "For distributed systems, consider optimistic locking (version field) or pessimistic locking (SELECT FOR UPDATE).",
      "The transfer must be a single ACID transaction — use @Transactional in Spring or equivalent.",
      "Idempotency: add a unique idempotency key per transfer attempt so safe retries don't double-apply.",
    ],
  },
  {
    id: "missing-error-handling",
    title: "Missing Error Handling in Payment Flow",
    language: "TypeScript",
    severity: "High",
    companies: ["JPMorgan", "Morgan Stanley"],
    description:
      "A TypeScript payment service function processes orders end-to-end. A customer reported being charged but not receiving an order confirmation. The on-call engineer found this function. Review it for correctness, reliability, and production-readiness.",
    code: `async function processPayment(orderId: string, amount: number) {
  const order = await db.orders.findById(orderId);

  await paymentGateway.charge(order.customerId, amount);

  await db.orders.update(orderId, { status: 'paid' });

  await notificationService.sendReceipt(order.customerId, amount);
}

// Called by POST /api/orders/:id/pay
app.post('/api/orders/:id/pay', async (req, res) => {
  await processPayment(req.params.id, req.body.amount);
  res.json({ success: true });
});`,
    issues: [
      "No try-catch — an unhandled promise rejection crashes the Node process or returns 500 with no useful message.",
      "Non-atomic: if charge() succeeds but orders.update() fails, customer is charged but order stays 'unpaid'. No rollback.",
      "No idempotency key — retrying the POST re-charges the customer. Should check if order is already 'paid' before charging.",
      "Missing order existence check — findById may return null; accessing order.customerId crashes with TypeError.",
      "Missing input validation — amount is taken directly from req.body without sanitisation or positive-number check.",
      "notification failure shouldn't fail the payment — send receipt in a background queue, not inline.",
      "No audit logging — no trace of who initiated the payment, what the outcome was, or when it happened.",
    ],
    discussion: [
      "Saga pattern or outbox pattern: write intent to DB first, then process payment, with compensating transactions on failure.",
      "Idempotency: store idempotency key with each charge attempt. On retry, return cached result instead of re-charging.",
      "Circuit breaker around paymentGateway.charge() to handle gateway outages gracefully.",
      "Separate the receipt notification into an async job (queue + worker) so it doesn't block the payment critical path.",
      "What HTTP status codes should be returned for 'already paid', 'insufficient funds', and 'gateway timeout'?",
    ],
  },
  {
    id: "on2-report",
    title: "O(n²) Transaction Report Generation",
    language: "Java",
    severity: "Medium",
    companies: ["Goldman Sachs", "Morgan Stanley"],
    description:
      "An end-of-day report job joins transaction records with account metadata and returns a merged list. In staging (1,000 records) it ran in milliseconds, but in production (500K transactions × 50K accounts) the job hasn't completed after 2 hours. Review and fix.",
    code: `@Service
public class ReportService {

    public List<ReportRow> generateDailyReport(
            List<Transaction> transactions,
            List<Account> accounts) {
        List<ReportRow> report = new ArrayList<>();

        for (Transaction tx : transactions) {          // O(n)
            for (Account account : accounts) {         // O(m) → total O(n × m)
                if (tx.getAccountId().equals(account.getId())) {
                    report.add(new ReportRow(
                        tx.getId(),
                        account.getName(),
                        tx.getAmount(),
                        tx.getCurrency()
                    ));
                }
            }
        }

        return report;
    }
}

// Called nightly from the batch job runner
public void runNightlyReport() {
    List<Transaction> txns     = db.fetchAllTransactions();  // ~500,000 rows
    List<Account>     accounts = db.fetchAllAccounts();      // ~50,000 rows
    List<ReportRow>   report   = service.generateDailyReport(txns, accounts);
    csvExporter.export(report);
}`,
    issues: [
      "O(n×m) complexity: 500K × 50K = 25 billion comparisons. At 10M ops/sec, that's ~2,500 seconds.",
      "Fix: build a HashMap<String, Account> first — O(m) — then join in O(n). Total: O(n+m).",
      "Fetching all rows into memory at once: 500K rows of transactions could be hundreds of MB. Use streaming/chunking.",
      "No error handling: a NullPointerException on a null accountId or missing account match would abort the entire batch job.",
      "No progress logging — no way to know if the job is stuck or just slow.",
      "Transactions with no matching account are silently dropped — should these be flagged?",
      "Better: do the join in SQL with an indexed JOIN rather than in Java application code.",
    ],
    discussion: [
      "Hash-join pattern: Map<String, Account> accountMap = accounts.stream().collect(Collectors.toMap(Account::getId, a -> a)); then accountMap.get(tx.getAccountId()) per transaction.",
      "For truly large datasets, push the join to the database with a single SELECT query using a JOIN — let the query planner use indexes.",
      "Streaming: use JdbcTemplate with a RowCallbackHandler or Spring Batch ItemReader to process rows without loading all into memory at once.",
      "Unmatched transactions should be written to a separate exceptions file for reconciliation review.",
      "How would you test the performance fix? What's a realistic staging data volume that would catch O(n²) issues before production?",
    ],
  },
];

const SEVERITY_COLOR = {
  Critical: "bg-red-900/50 text-red-300",
  High: "bg-orange-900/50 text-orange-300",
  Medium: "bg-amber-900/50 text-amber-300",
};

const COMPANY_COLOR: Record<Company, string> = {
  JPMorgan: "bg-blue-900/40 text-blue-300",
  "Morgan Stanley": "bg-purple-900/40 text-purple-300",
  "Goldman Sachs": "bg-sky-900/40 text-sky-300",
};

export default function PrReviewPage() {
  const [activeId, setActiveId] = useState(REVIEWS[0].id);
  const [showIssues, setShowIssues] = useState(false);
  const [showDiscussion, setShowDiscussion] = useState(false);
  const [reviewNotes, setReviewNotes] = useState("");

  const active = useMemo(
    () => REVIEWS.find((r) => r.id === activeId) ?? REVIEWS[0],
    [activeId]
  );

  useEffect(() => {
    setShowIssues(false);
    setShowDiscussion(false);
  }, [activeId]);

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_left,_#f7f2e8_0%,_#efe3cf_30%,_#e8dac2_55%,_#ddd0b7_100%)] p-4 md:p-8">
      <main className="mx-auto grid w-full max-w-[1300px] gap-5 lg:grid-cols-[1.1fr_1.4fr]">

        {/* Left panel */}
        <section className="rounded-3xl border border-black/10 bg-[#1f1d1a] p-6 text-[#f8f1e5] shadow-[0_20px_45px_rgba(31,29,26,0.28)] md:p-7">
          <p className="text-xs uppercase tracking-[0.22em] text-[#d5b074]">PR Review</p>
          <h1 className="mt-2 text-2xl font-semibold leading-tight md:text-3xl">
            Finance Engineering Code Review
          </h1>

          {/* Scenario selector */}
          <div className="mt-5 space-y-2">
            <label className="text-sm font-medium text-[#f2d8a7]" htmlFor="scenario">
              Choose a scenario
            </label>
            <select
              id="scenario"
              value={activeId}
              onChange={(e) => setActiveId(e.target.value)}
              className="w-full rounded-2xl border border-[#f2d8a7]/20 bg-[#2c2823] px-4 py-3 text-sm outline-none transition focus:border-[#f2d8a7]/60"
            >
              {REVIEWS.map((r) => (
                <option key={r.id} value={r.id}>
                  [{r.severity}] {r.title}
                </option>
              ))}
            </select>
          </div>

          {/* Scenario meta */}
          <article className="mt-4 rounded-2xl border border-[#f2d8a7]/25 bg-[#28241f] p-4">
            <div className="flex flex-wrap items-start gap-2">
              <h2 className="text-lg font-semibold text-[#ffe4b8]">{active.title}</h2>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${SEVERITY_COLOR[active.severity]}`}>
                {active.severity}
              </span>
              <span className="rounded-full bg-[#2c2823] px-2.5 py-0.5 text-xs font-medium text-[#f8f1e5]/70">
                {active.language}
              </span>
              {active.companies.map((c) => (
                <span key={c} className={`rounded-full px-2 py-0.5 text-xs font-medium ${COMPANY_COLOR[c]}`}>{c}</span>
              ))}
            </div>
            <p className="mt-3 text-sm leading-6 text-[#f8f1e5]/85">{active.description}</p>
          </article>

          {/* Toggle buttons */}
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => setShowIssues((v) => !v)}
              className="rounded-full bg-[#d5b074] px-4 py-2 text-sm font-semibold text-[#2c2823] transition hover:brightness-110"
            >
              {showIssues ? "Hide Issues" : "Show Issues"}
            </button>
            <button
              type="button"
              onClick={() => setShowDiscussion((v) => !v)}
              className="rounded-full border border-[#f2d8a7]/25 px-4 py-2 text-sm font-medium text-[#f2d8a7] transition hover:bg-[#2c2823]"
            >
              {showDiscussion ? "Hide Discussion" : "Discussion Points"}
            </button>
          </div>

          {showIssues && (
            <div className="mt-3 rounded-2xl border border-red-900/40 bg-[#2a1f1f] p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-red-400">Issues Found</p>
              <ul className="mt-2 space-y-2 text-sm leading-6 text-[#f8f1e5]/90">
                {active.issues.map((issue) => (
                  <li key={issue} className="flex gap-2">
                    <span className="mt-1 shrink-0 text-red-400">▸</span>
                    <span>{issue}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {showDiscussion && (
            <div className="mt-3 rounded-2xl border border-[#f2d8a7]/20 bg-[#2f2a23] p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#f2d8a7]">Discussion Points</p>
              <ul className="mt-2 space-y-2 text-sm leading-6 text-[#f8f1e5]/85">
                {active.discussion.map((d) => (
                  <li key={d} className="flex gap-2">
                    <span className="mt-1 shrink-0 text-[#d5b074]">◆</span>
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Review notes */}
          <div className="mt-5">
            <label className="text-sm font-medium text-[#f2d8a7]">Your review comments</label>
            <textarea
              value={reviewNotes}
              onChange={(e) => setReviewNotes(e.target.value)}
              placeholder="Write your review comments, suggested fixes, and questions..."
              className="mt-2 h-32 w-full resize-y rounded-2xl border border-[#f2d8a7]/20 bg-[#2c2823] px-4 py-3 text-sm leading-6 text-[#f8f1e5]/90 outline-none placeholder:text-[#f8f1e5]/35 transition focus:border-[#f2d8a7]/50"
            />
          </div>
        </section>

        {/* Right panel — code display */}
        <section className="rounded-3xl border border-black/15 bg-[#1a1918] p-4 shadow-[0_14px_30px_rgba(51,42,24,0.18)] md:p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#f2d8a7]">
              Code to Review
              <span className="ml-2 font-mono text-xs font-normal text-[#f8f1e5]/40">{active.language}</span>
            </h2>
            <span className="text-xs text-[#f8f1e5]/35 italic">Read-only — review in your comments</span>
          </div>
          <pre className="h-[65vh] min-h-[420px] overflow-auto rounded-2xl border border-white/10 bg-[#111010] p-5 font-mono text-sm leading-6 text-[#e8e0d0] scrollbar-thin">
            <code>{active.code}</code>
          </pre>
        </section>
      </main>
    </div>
  );
}
