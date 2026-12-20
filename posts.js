/* ============================================================
   BLOG POSTS — single source of truth
   ------------------------------------------------------------
   • Posts are listed NEWEST FIRST. Array order = display order.
   • index.html only shows the latest HOME_POST_LIMIT posts; the
     rest (plus the full archive) live on blog.html.
   • To add a post: prepend a new object here with the next `id`
     and matching `tags` slug(s). Nothing else needs editing —
     the home page keeps itself short automatically.
   ============================================================ */

// How many posts the home page shows before pointing to blog.html
const HOME_POST_LIMIT = 6;

// Filter pills rendered on blog.html (label + tag slug used in `tags`)
const POST_FILTERS = [
    { label: 'All',     value: 'all'    },
    { label: 'Dev Log', value: 'devlog' },
    { label: 'TIL',     value: 'til'    },
    { label: 'Tools',   value: 'tools'  },
    { label: 'Career',  value: 'career' }
];

const BLOG_POSTS = [
    {
        id: 9,
        date: 'Dec 20, 2026', tag: 'Dev Log', tags: ['devlog'],
        title: 'I Built a Multi-Agent PR Reviewer. Its Most Useful Result Was a Bug in the Reviewer',
        excerpt: 'PR Review Crew is a multi-agent code review system built with TypeScript, LangGraph and Zod. The most useful thing I learned came from testing it, which showed that my "critic" agent was letting duplicate findings through.',
        links: [
            { label: 'Source on GitHub', url: 'https://github.com/AwsAqh/pr-review-crew', icon: 'fab fa-github' },
            { label: 'Fastify PR #7391', url: 'https://github.com/fastify/fastify/pull/7391', icon: 'fab fa-github' }
        ],
        body: `
            <p>PR Review Crew is a multi-agent code review system built with TypeScript, LangGraph and Zod. The most useful thing I learned came from testing it, which showed that my "critic" agent was letting duplicate findings through.</p>

            <h4>The idea</h4>
            <p>Pull request review is a good fit for multiple agents because a good review involves different kinds of attention: hunting for bugs, checking security, and asking whether the change is tested. I wanted to see whether splitting those jobs across agents, then adding a skeptical checker, would produce better reviews than one prompt.</p>
            <p>PR Review Crew works like this:</p>
            <ul>
                <li>A planner reads the diff and sets the review focus.</li>
                <li>Bugs, security and tests agents examine the change in parallel.</li>
                <li>A critic checks every proposed finding against the actual changed lines and rejects anything unsupported. It can send work back for one retry.</li>
                <li>A human makes the final approve or reject decision. Nothing is posted to GitHub automatically.</li>
            </ul>
            <p>The stack is TypeScript, Express, LangGraph for orchestration, and Zod to validate every agent's output so malformed responses don't flow downstream.</p>

            <h4>Keeping the cost under control</h4>
            <p>Agent loops can quietly spend money, so I put <a href="https://github.com/AwsAqh/AgentGuard" target="_blank" rel="noopener noreferrer">AgentGuard</a>, my own spend-limit library, in front of every model call. Each run has a hard budget, and a call that would exceed it is blocked before it happens. For the real runs below the cap was $0.05.</p>
            <p>One honest caveat: the cost figures in this post are the application's estimates, not provider billing. Input tokens come from prompt length, and output tokens are counted at the configured ceiling, so the estimate runs high.</p>

            <h4>Running it on a real pull request</h4>
            <p>I pointed it at <a href="https://github.com/fastify/fastify/pull/7391" target="_blank" rel="noopener noreferrer">Fastify PR #7391</a>.</p>
            <p>My first attempt used a free 1.7B-parameter model. The planner finished, then every other agent hit its 60-second timeout. The run took 141 seconds and produced no verified findings. That told me nothing about review quality, only that a tiny model can't carry this workflow.</p>
            <p>With GPT-4.1 Mini, all five agents finished in about 10 seconds for an estimated $0.018. The critic rejected the security and bug candidates and kept one medium-severity test coverage suggestion. In a later run from a fresh clone, the critic passed a speculative candidate. I read the PR's tests myself and rejected it. That is exactly what the human step is for.</p>

            <h4>The evaluation that found a bug</h4>
            <p>To test the crew properly, I built a harness with 15 planted bugs and 5 clean diffs, and compared a single reviewer against the crew.</p>
            <p>The partial crew results looked bad: 3 matched bugs and 5 false positives, only 37.5% precision. My first guess was that the critic wasn't filtering at all.</p>
            <p>I was wrong. When I read the saved findings, the five "false positives" were duplicate reports of the same three bugs, reported 3, 3 and 2 times. The critic was rejecting invalid findings but never deduplicating valid ones, because I hadn't told it to.</p>
            <p>I fixed this in two layers:</p>
            <ul>
                <li>A prompt change telling the critic to keep one clear finding per defect.</li>
                <li>A deterministic step after the critic that merges findings with the same file, overlapping line range and category. A prompt alone depends on the model complying, and code doesn't.</li>
            </ul>
            <p>I kept the scorer's duplicate penalty, since a reviewer reading five copies of the same finding would find that annoying too.</p>

            <h4>What I don't know yet</h4>
            <p>I haven't finished the full benchmark. The single reviewer scored 15 of 15 on recall, but my scorer only needs the right file and one diagnostic term, so that number is an upper bound, and the crew results above predate the dedupe fix. I can't say yet whether the crew beats a single reviewer, and the early data points the other way.</p>

            <h4>What I took from this</h4>
            <ul>
                <li>Read the data before trusting your first theory. My explanation was plausible and wrong.</li>
                <li>Don't count on a prompt for guarantees. Anything that must hold should be enforced in code.</li>
                <li>A human checkpoint is a feature. The critic reduced noise, but I was the one who caught a bad suggestion.</li>
            </ul>
            <p>The code, README and a sanitized trace of the Fastify run are on GitHub: <a href="https://github.com/AwsAqh/pr-review-crew" target="_blank" rel="noopener noreferrer">AwsAqh/pr-review-crew</a>.</p>`
    },
    {
        id: 8,
        date: 'Dec 9, 2026', tag: 'Dev Log', tags: ['devlog'],
        title: 'AgentGuard: a hard spend limit for AI agents, blocked before the model call',
        excerpt: "Why I built AgentGuard, a TypeScript budget gate that estimates, reserves and blocks agent calls before they reach the model, how it handles parallel calls and loops, and what it still doesn't do.",
        links: [
            { label: 'Source on GitHub', url: 'https://github.com/AwsAqh/AgentGuard', icon: 'fab fa-github' },
            { label: 'npm: @awsaqh/agentguard-core', url: 'https://www.npmjs.com/package/@awsaqh/agentguard-core', icon: 'fab fa-npm' }
        ],
        body: `
            <p>An AI agent can repeat one mistake very quickly. A bad tool result, a retry policy that never gives up, and the agent keeps sending billable requests while nobody is watching.</p>
            <p>Usage dashboards tell you what already happened. I wanted something that decides before the next request. That is AgentGuard: a budget gate for AI agents, written in TypeScript.</p>

            <h4>Where the idea came from</h4>
            <p>I built a tool called <a href="https://www.zerfai.com/" target="_blank" rel="noopener noreferrer">Zerfai</a> that reads public complaints and turns them into scored product ideas. AgentGuard is one of the ideas I picked from its list. The complaint behind it was simple: agent costs are hard to predict, and the damage shows up after the money is gone.</p>

            <h4>The problem, in three parts</h4>
            <ul>
                <li><strong>A run can repeat.</strong> Model call, tool call, retry, model call again. Each loop is another chance to spend.</li>
                <li><strong>Spend accumulates inside a run.</strong> An account total doesn't tell you which agent, customer or run is driving the cost.</li>
                <li><strong>Detection arrives after the call.</strong> The enforcement decision has to happen before the next request, not in a report tomorrow.</li>
            </ul>
            <p>Many teams solve this with a proxy or gateway. For a small project or a local demo that is a lot of infrastructure, so AgentGuard works inside the application process and wraps supported SDK calls. No extra network hop, and the core package has no runtime dependencies.</p>

            <h4>How it works: estimate, reserve, call, settle</h4>
            <p>Every call goes through four steps:</p>
            <ol>
                <li><strong>Estimate.</strong> Count the input, set an output ceiling, and price the call. The estimate is deliberately available before the SDK sends anything.</li>
                <li><strong>Reserve.</strong> Check every matching budget (global, per agent, per run) and reserve the estimated cost.</li>
                <li><strong>Call.</strong> Invoke the provider only if every budget allows it. A denied call never reaches the provider.</li>
                <li><strong>Settle.</strong> When the provider returns usage, reconcile the reservation against what was really used.</li>
            </ol>
            <p>The reservation formula is:</p>
            <pre><code>estimated input tokens × input rate + output ceiling × output rate</code></pre>
            <p>Details that mattered while building it:</p>
            <ul>
                <li>The output ceiling is the request's <code>max_tokens</code>, or 4,096 by default (with a warning once per model).</li>
                <li>Money is stored as integer micro-USD, so there are no floating-point surprises when you add up many small amounts.</li>
                <li>If there is no exact price for a model, a conservative fallback is used and a warning is shown.</li>
            </ul>

            <h4>A $0.01 run that blocks its fourth request</h4>
            <p>This is the local demo with a fake provider: each call reserves $0.004 and settles at $0.003, with a run limit of $0.010.</p>
            <div style="overflow-x: auto;">
                <table>
                    <thead>
                        <tr><th>Call</th><th>Spent before</th><th>New reserve</th><th>Check total</th><th>Result</th></tr>
                    </thead>
                    <tbody>
                        <tr><td>1</td><td>$0.000</td><td>+ $0.004</td><td>$0.004</td><td>Admitted</td></tr>
                        <tr><td>2</td><td>$0.003</td><td>+ $0.004</td><td>$0.007</td><td>Admitted</td></tr>
                        <tr><td>3</td><td>$0.006</td><td>+ $0.004</td><td>$0.010</td><td>Admitted</td></tr>
                        <tr><td>4</td><td>$0.009</td><td>+ $0.004</td><td>$0.013</td><td>Blocked</td></tr>
                    </tbody>
                </table>
            </div>
            <p>After three settlements, $0.009 is spent. The fourth estimate would take the run to $0.013, so the guard rejects it before the provider is invoked.</p>

            <h4>Parallel calls: the race condition</h4>
            <p>Agents often make several calls at once. If three calls all check "is there budget left?" at the same moment, all three see the same headroom and all three go ahead. The budget is spent three times.</p>
            <p>The fix is to count active reservations as well as spent money. For every blocking budget, the store checks:</p>
            <pre><code>spent + active holds + this request &lt;= limit</code></pre>
            <p>The check and the reservation happen atomically, across all matching scopes at once, for example global $50, agent $10, run $1. The store options are an in-memory mutex, a file lock, Redis Lua scripts, or Postgres transaction locks, depending on whether you run one process or several.</p>
            <p>If the store itself fails, the default is to block. Letting calls through on a storage error is an explicit opt-in (<code>failMode: "open"</code>).</p>

            <h4>Catching loops</h4>
            <p>A second, optional component, <code>LoopDetector</code>, watches for repeated behavior. It hashes the model, messages, tool name and arguments with SHA-256, and if the same fingerprint appears 4 times within 60 seconds, it throws a <code>LoopDetectedError</code>. There is also a default ceiling of 200 calls per run, and optional limits on steps, duration, cost velocity and repeated tool errors.</p>
            <p>It keeps hashes and timestamps for matching, not your raw prompt text.</p>

            <h4>What it does not do (yet)</h4>
            <p>I'd rather say this than hide it.</p>
            <ul>
                <li><strong>Admission is exact, but estimates are not invoices.</strong> A reservation is an estimate, and real usage can be higher. In my stress scenario, a call reserved $0.010 and settled at $0.015, an overshoot of $0.005. Later calls see the settled amount, so the next call is checked against what was really spent.</li>
                <li><strong>Missing usage keeps the reservation.</strong> If a call errors or the provider returns no usage, the conservative reservation stays.</li>
                <li><strong>Streaming has a gap.</strong> The wrapper aborts and stops forwarding when the observed cost passes the reservation, but the provider may already have done the work.</li>
                <li><strong>Process state.</strong> The in-memory store resets when the process exits. Use the file, Redis or Postgres store when persistence matters.</li>
                <li><strong>No hosted product yet.</strong> The SDK, the event pipeline and a demo dashboard exist. Workspace signup, plans, billing and terms are not done, so there is nothing to buy.</li>
            </ul>

            <h4>How I built it</h4>
            <p>I built most of AgentGuard with Codex, working from a long master prompt that described the design above. If you try it, treat it as an early version and tell me where it breaks.</p>

            <h4>What's next</h4>
            <ul>
                <li>A hosted dashboard with workspaces and account controls</li>
                <li>Validated pricing, limits and support terms before any paid launch</li>
                <li>More adapters and stress tests for the concurrency paths</li>
            </ul>

            <h4>Try it</h4>
            <pre><code>npm install @awsaqh/agentguard-core</code></pre>
            <pre><code>import { createGuard, wrapOpenAI } from "@awsaqh/agentguard-core";

const guard = createGuard({ budgets: [{ scope: "run", limit: 1 }] });
const openai = wrapOpenAI(fakeOpenAI, guard, { agentId: "support-bot" });

await guard.run({ runId: "provider-example" }, () =&gt;
  openai.chat.completions.create({
    model: "gpt-6.2-sol",
    messages: [{ role: "user", content: "Hello" }],
    max_tokens: 300,
  }),
);</code></pre>
            <p>If AgentGuard is useful, a star on <a href="https://github.com/AwsAqh/AgentGuard" target="_blank" rel="noopener noreferrer">GitHub</a> helps other people find it. If it breaks, an issue helps me more.</p>`
    },
    {
        id: 7,
        date: 'Nov 10, 2026', tag: 'Dev Log', tags: ['devlog'],
        title: 'Building a real-time queue for barbershops: what works, and the race conditions I found in my own code',
        excerpt: 'How Door Meen works under the hood: ASP.NET Core, PostgreSQL, SignalR and a React web and mobile client, plus an honest audit of the concurrency problems I still have to fix.',
        links: [],
        body: `
            <p>Door Meen is a queue app for barbershops. A customer opens a link, joins the line from their phone, and watches their turn update live. The barber manages the line with a PIN, no account needed.</p>
            <p>It started from a boring, real problem: everyone sits in a waiting room, nobody knows their turn, and some people give up and leave. This post is how it's built, and, because I think that's the more useful part, an audit of the concurrency problems I found by reading my own code.</p>

            <h4>The Stack</h4>
            <div style="overflow-x: auto;">
                <table>
                    <thead>
                        <tr><th>Layer</th><th>Technology</th></tr>
                    </thead>
                    <tbody>
                        <tr><td>API</td><td>ASP.NET Core 8, Entity Framework Core 9, Npgsql</td></tr>
                        <tr><td>Database</td><td>PostgreSQL</td></tr>
                        <tr><td>Real-time</td><td>ASP.NET Core SignalR</td></tr>
                        <tr><td>Web</td><td>React 19, Vite, TypeScript, Tailwind</td></tr>
                        <tr><td>Mobile</td><td>React Native with Expo</td></tr>
                        <tr><td>Hosting</td><td>Vercel (web), Render (API)</td></tr>
                    </tbody>
                </table>
            </div>
            <p>Customers never create an account. The owner logs in with a PIN and gets a JWT.</p>

            <h4>Two tables, and positions are never stored</h4>
            <p>The data model is deliberately small: <code>Queues</code> and <code>queue_customers</code>, with a composite index on <code>(QueueId, State, CreatedAt)</code> because that is exactly how the queue is read.</p>
            <p>The decision I'm happiest with is that <strong>a customer's position is never stored</strong>. The server returns the active customers ordered by "in progress first, then <code>CreatedAt</code>", and the client computes the position:</p>
            <pre><code>const waitingOnly = users.filter(x =&gt; x.State === "waiting");
const pos = waitingOnly.findIndex(x =&gt; x.Id === u.Id);</code></pre>
            <p>When someone leaves, the row is deleted and everyone behind them moves up automatically. There is no "renumber the queue" logic that could go wrong halfway.</p>

            <h4>Joining safely: a Serializable transaction</h4>
            <p>Two customers joining at the same moment is the classic way to break a "maximum capacity" rule or to register the same phone number twice. So joining runs inside a Serializable transaction:</p>
            <pre><code>await using var tx = await _db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
// check capacity and duplicate phone/email, then insert
_db.QueueCustomers.Add(customer);
await _db.SaveChangesAsync();
await tx.CommitAsync();
await _hub.Clients.Group(queueId).SendAsync("CustomerJoined",
    new { customer.Id, customer.QueueId, customer.Name, customer.State, customer.CreatedAt });</code></pre>
            <p>Around it:</p>
            <ul>
                <li>Input validation: a name up to 60 characters, a phone number of exactly 10 digits, an optional valid email.</li>
                <li>A duplicate check on phone or email within the same queue.</li>
                <li>Rate limiting on the public endpoint: 3 requests per minute.</li>
            </ul>
            <p>I originally had email verification before a customer entered the queue. I removed it. People standing in a shop won't check their inbox, and the friction killed the whole idea. The trade-off is real: without verification, the protection against fake entries is only the phone format, the duplicate check and the rate limit.</p>

            <h4>Customer identity without accounts</h4>
            <p>When a customer joins, the server returns a 6-digit token, stores only its BCrypt hash, and the client keeps the raw token in <code>localStorage</code> (web) or MMKV (mobile). After a reload, the client recognizes its own row by looking for that token, and shows "Snooze" and "Cancel". Cancelling sends the token in a header and the server verifies it against the hash.</p>
            <p>It is lightweight, and it means no signup screen between a customer and a haircut.</p>

            <h4>A small state machine with guard clauses</h4>
            <p>Entries are either <code>waiting</code> or <code>in_progress</code>. Served customers are deleted. Each transition checks the current state before it changes anything:</p>
            <pre><code>if (customer.State == "in_progress")
    return; // calling the same customer twice is a no-op
if (customer.State != "waiting")
    throw new ValidationException("Can't perform this operation unless customer is 'waiting'.");
customer.State = "in_progress";
await _db.SaveChangesAsync();</code></pre>
            <p>That makes a double tap harmless. For the "customer cancels while the barber serves them" case, the delete paths catch <code>DbUpdateConcurrencyException</code>, because the row being already gone just means someone else won the race:</p>
            <pre><code>catch (DbUpdateConcurrencyException)
{
    // Customer was likely already handled by another request. Ignore gracefully.
}</code></pre>

<h4>Real-time with SignalR</h4>
            <p>Each queue is a SignalR group keyed by its <code>queueId</code>. Clients call <code>JoinQueueGroup(queueId)</code> when the page opens and the server broadcasts to the group:</p>
            <pre><code>public class QueueHub : Hub
{
    public async Task JoinQueueGroup(string queueId) =&gt;
        await Groups.AddToGroupAsync(Context.ConnectionId, queueId);

    public async Task LeaveQueueGroup(string queueId) =&gt;
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, queueId);
}</code></pre>
            <p>The events are <code>CustomerJoined</code>, <code>CustomerLeft</code>, <code>CustomerStatusChanged</code>, <code>CustomerServed</code> and <code>MessageUpdated</code>. Two details I'm careful about:</p>
            <ul>
                <li><strong>Privacy:</strong> phone numbers and emails are never in a broadcast. The payloads carry only an id, a name, a state and a timestamp. Only the authenticated owner endpoint returns phone numbers.</li>
                <li><strong>Idempotent client handlers:</strong> a join is deduplicated by id, and leave and served events are simple filters, so receiving one twice changes nothing.</li>
            </ul>
            <pre><code>onCustomerJoined: (c) =&gt;
  setCustomers(prev =&gt; prev.some(x =&gt; x.Id === c.Id) ? prev : sortUsers([...prev, c])),</code></pre>

            <h4>The audit: race conditions I found in my own code</h4>
            <p>I asked an agent to answer technical questions about the codebase, with file paths as evidence, and tell me when something is not implemented. It found problems I had not written down anywhere. These are the ones that matter:</p>
            <ol>
                <li><strong>Snooze swaps timestamps without a transaction.</strong> "Snooze" moves a customer one place back by swapping <code>CreatedAt</code> with the person behind them, in memory, with no lock. Two concurrent snoozes, or a snooze during a leave, can swap stale values.</li>
                <li><strong>Several customers can be <code>in_progress</code> at once.</strong> The server never checks that only one customer is being served. Two devices tapping two customers will put both in progress.</li>
                <li><strong>The nightly cleanup is silent.</strong> The reset job deletes rows directly in the database and emits no SignalR event, so a client left open overnight keeps showing ghost entries.</li>
                <li><strong>Reconnects don't resync.</strong> The client uses automatic reconnect, but there is no <code>onreconnected</code> handler. After a reconnect the new connection is not in the group and the screen doesn't refetch, so a phone that slept can miss updates until a manual refresh.</li>
                <li><strong>Events have no sequence numbers.</strong> A status change that arrives before the join event for the same customer is dropped, because the client doesn't have that customer yet.</li>
                <li><strong>A push notification is sent before its "already sent" flag is saved</strong>, so a duplicate send is possible.</li>
                <li><strong>There's no backplane.</strong> SignalR groups live in the memory of one server, so the app only works as a single instance. Scaling out would need Redis.</li>
                <li><strong>Zero concurrency tests.</strong> My tests use an in-memory database and a mocked hub, which prove the normal paths and nothing about locks, transactions or real sockets.</li>
            </ol>

            <h4>What I'd fix first</h4>
            <ol>
                <li>Replace the timestamp swap in snooze with an explicit position (or a fractional index), inside a transaction.</li>
                <li>Add an <code>onreconnected</code> handler that rejoins the group and refetches the full queue.</li>
                <li>Enforce a single <code>in_progress</code> customer per queue, in the same transaction as the state change.</li>
                <li>Write concurrency tests against a real PostgreSQL instance and a real hub connection.</li>
                <li>Add the Redis backplane only when one server stops being enough.</li>
            </ol>

            <h4>What I took from it</h4>
            <ul>
                <li>Computing instead of storing (positions) removed a whole category of bugs.</li>
                <li>Product friction beats technical purity: I deleted a verification step because real customers wouldn't use it.</li>
                <li>Asking "what is not implemented?" found more than asking "does it work?".</li>
            </ul>
            <p>Next, I'm testing it in a real shop in Jenin, because that will teach me more than any amount of reading my own code.</p>`
    },
    {
        id: 1,
        date: 'Oct 1, 2026', tag: 'Dev Log', tags: ['devlog'],
        title: 'Building a Safe Logging Middleware for Node.js',
        excerpt: "A quick outline of the safe-logging package I've been working on — automatically redacting secrets, tokens, and PII before they hit your log sink.",
        links: [
            { label: 'npm: @awsaqh/redact-logs', url: 'https://www.npmjs.com/package/@awsaqh/redact-logs', icon: 'fab fa-npm' },
            { label: 'Source on GitHub', url: 'https://github.com/AwsAqh/redact-logs', icon: 'fab fa-github' }
        ],
        body: `
            <p>One of the most common production incidents I've seen is accidentally logging sensitive data — API keys, passwords, JWT tokens, or user PII slipping into your log output.</p>
            <h4>The Problem</h4>
            <p>Standard loggers like Winston or Pino will faithfully serialize whatever object you pass them. If a request body or error object contains a <code>password</code> field, it goes straight into your log sink — potentially Datadog, CloudWatch, or wherever.</p>
            <h4>The Approach</h4>
            <ul>
                <li>A recursive redactor that walks any object and replaces values at sensitive keys with <code>[REDACTED]</code>.</li>
                <li>A middleware layer that wraps Express/Koa request/response logging.</li>
                <li>Regex pattern matching for bearer tokens and credit card numbers that don't have a predictable key name.</li>
            </ul>
            <h4>What's Next</h4>
            <p>Publishing it as an npm package. The goal is zero-config drop-in safety with a sensible default blocklist, and full customizability for teams with specific needs.</p>`
    },
    {
        id: 2,
        date: 'Sep 22, 2026', tag: 'TIL', tags: ['til'],
        title: 'TIL: Kubernetes Job Queueing with Kueue',
        excerpt: 'Notes from my open-source contribution to kubernetes-sigs/kueue — how quota management works and why it matters for batch workloads.',
        links: [
            { label: 'kubernetes-sigs/kueue', url: 'https://github.com/kubernetes-sigs/kueue', icon: 'fab fa-github' }
        ],
        body: `
            <p>While contributing to <strong>kubernetes-sigs/kueue</strong>, I had to really understand the quota and borrowing model. Here's my condensed understanding.</p>
            <h4>What is Kueue?</h4>
            <p>Kueue is a Kubernetes-native job queuing system. Instead of submitting jobs directly to the cluster, you submit them to Kueue, which manages when they actually get scheduled based on available quota.</p>
            <h4>Key Concepts</h4>
            <ul>
                <li><strong>ResourceFlavor</strong> — describes a class of nodes (e.g., GPU vs CPU).</li>
                <li><strong>ClusterQueue</strong> — holds quota and borrowing rules for a set of resources.</li>
                <li><strong>LocalQueue</strong> — namespace-scoped view into a ClusterQueue for teams.</li>
            </ul>
            <h4>My Contribution</h4>
            <p>I fixed a documentation inconsistency in the quota borrowing examples that was causing confusion for new contributors. Small change, big impact on onboarding clarity.</p>`
    },
    {
        id: 3,
        date: 'Sep 10, 2026', tag: 'Tools', tags: ['tools'],
        title: 'n8n vs Custom Scripts — When to Use Which',
        excerpt: 'A pragmatic comparison of low-code automation (n8n) vs rolling your own scripts, with concrete tradeoffs for solo developers and small teams.',
        links: [
            { label: 'n8n.io', url: 'https://n8n.io', icon: 'fas fa-link' }
        ],
        body: `
            <p>I've been using both n8n and plain Node.js scripts for automation. Here's my honest take on when each makes sense.</p>
            <h4>Use n8n when…</h4>
            <ul>
                <li>The workflow involves many third-party integrations (Slack, Google Sheets, GitHub, etc.).</li>
                <li>Non-technical teammates need to inspect or modify the workflow.</li>
                <li>You need a visual audit trail of runs.</li>
            </ul>
            <h4>Use a custom script when…</h4>
            <ul>
                <li>The logic is complex enough that visual nodes become harder to read than code.</li>
                <li>You need tight control over error handling and retries.</li>
                <li>Performance matters — n8n adds overhead per node.</li>
            </ul>
            <h4>My Rule of Thumb</h4>
            <p>If it fits on one page of n8n canvas without scrolling, use n8n. If you're scrolling or the JS Code nodes outnumber the integration nodes, write a script.</p>`
    },
    {
        id: 4,
        date: 'Aug 28, 2026', tag: 'Career', tags: ['career'],
        title: 'What I Learned in My First Full-Stack Internship',
        excerpt: 'Reflections from my time at GridsApps — shipping features fast, code review culture, and the gap between university projects and production code.',
        links: [
            { label: 'GridsApps', url: 'https://gridsapps.com', icon: 'fas fa-link' }
        ],
        body: `
            <p>Three months at GridsApps taught me more about real-world engineering than two years of side projects. Here are the biggest lessons.</p>
            <h4>1. Code Review is a Skill</h4>
            <p>I thought writing code was the hard part. It's not — writing code that other people can understand, review, and maintain is. My first PR had 30+ comments. By month two, I was down to 5.</p>
            <h4>2. "Done" Means Deployed and Monitored</h4>
            <p>University projects end when the feature works locally. Production means the feature works, has tests, is behind a feature flag, has logging, and you've watched it in staging.</p>
            <h4>3. Ask Early, Ask Often</h4>
            <p>I wasted a week going down the wrong architectural path because I didn't want to look like I didn't know something. Asking earlier would have saved everyone time.</p>
            <h4>4. The Best Developers Communicate</h4>
            <p>The senior devs I admired most weren't the fastest coders. They were the ones who could explain tradeoffs clearly and write good Slack messages.</p>`
    },
    {
        id: 5,
        date: 'Aug 12, 2026', tag: 'Dev Log', tags: ['devlog'],
        title: 'ZerfAi: From Idea to Launch in 3 Weeks',
        excerpt: 'The full story of building and shipping ZerfAi — the AI-powered SaaS idea analyzer — from an empty repo to a live product with real users.',
        links: [
            { label: 'zerfai.com', url: 'https://www.zerfai.com/', icon: 'fas fa-link' }
        ],
        body: `
            <p>ZerfAi started as a weekend experiment: what if I could feed AI real pain-point threads from Reddit and ProductHunt to validate SaaS ideas systematically?</p>
            <h4>Week 1 — Core Loop</h4>
            <p>Built the idea submission form and the AI analysis pipeline using OpenAI's API. The hardest part was prompt engineering — getting structured JSON output that was actually useful.</p>
            <h4>Week 2 — Auth and Persistence</h4>
            <p>Added Supabase for auth and storage. Used Next.js Server Actions to keep API keys server-side. Built the idea vault — a dashboard where users can save and compare analyses.</p>
            <h4>Week 3 — Polish and Launch</h4>
            <p>Responsive UI polish, SEO meta tags, and landing page copy. Deployed to Vercel. Posted in two communities and got the first 50 users within 48 hours.</p>
            <h4>Takeaway</h4>
            <p>Ship ugly. The version I shipped in week 3 was embarrassing compared to what I had in my head. Real feedback from real users is worth more than another week of polishing in isolation.</p>`
    },
    {
        id: 6,
        date: 'Jul 30, 2026', tag: 'TIL', tags: ['til'],
        title: 'TIL: Roslyn Analyzers and How They Catch Bugs at Compile Time',
        excerpt: 'While contributing to xunit.analyzers I learned how Roslyn analyzers work — and how to write your own diagnostic rules to enforce coding standards.',
        links: [
            { label: 'xunit/xunit.analyzers', url: 'https://github.com/xunit/xunit.analyzers', icon: 'fab fa-github' }
        ],
        body: `
            <p>Contributing to <strong>xunit.analyzers</strong> introduced me to Roslyn — the .NET compiler platform that lets you write custom diagnostic rules.</p>
            <h4>What's a Roslyn Analyzer?</h4>
            <p>It's a piece of code that runs during compilation (or in the IDE in real time) and can emit warnings, errors, or suggestions based on patterns it finds in your source code.</p>
            <h4>How They Work</h4>
            <ul>
                <li>You register a <strong>SyntaxNode action</strong> to be called when the compiler visits certain node types.</li>
                <li>Inside the callback, you analyze the node and call <code>context.ReportDiagnostic()</code> if something looks wrong.</li>
                <li>The IDE shows a squiggly underline immediately — no need to run the code.</li>
            </ul>
            <h4>My Fix</h4>
            <p>I corrected a false-positive in one of the xUnit assertion analyzers that was triggering on valid async assertion patterns. The fix involved checking whether the awaited expression was the assertion itself or just a value provider.</p>`
    }
];

