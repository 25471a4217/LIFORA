/**
 * Rich Study Content Library for LIFORA Focus Shield & Study Blocks.
 * Matches user's selected subject/course and topic title to return real
 * explanations, key points, practical examples, code snippets, diagrams,
 * and self-check practice items.
 */

const LESSONS = [
  {
    keywords: ['semantic html', 'modern css', 'responsive', 'html', 'css', 'flexbox', 'grid'],
    title: 'Semantic HTML, Modern CSS & Responsive Layouts',
    summary:
      'Semantic HTML describes the meaning of content to browsers, screen readers, and search engines, while modern CSS (Flexbox, Grid, custom properties, and media queries) adapts layouts cleanly across mobile, tablet, and desktop screens.',
    keyPoints: [
      'Use landmark elements (<header>, <nav>, <main>, <article>, <section>, <footer>) instead of generic <div> wrappers.',
      'Pair every <input> with a <label htmlFor="..."> and keep heading levels ordered (h1 → h2 → h3).',
      'Use CSS Flexbox for one-dimensional alignment (navbars, button rows) and CSS Grid for two-dimensional page layouts.',
      'Design mobile-first with relative units (rem, %, fr, clamp()) and CSS custom properties (:root variables) for theming.',
      'Add a viewport meta tag and test layouts at 360px (mobile), 768px (tablet), and 1280px+ (desktop).',
    ],
    diagram: [
      '┌──────────────────────────────────────────────┐',
      '│  <header>  Brand Logo     <nav> Links  </nav>│',
      '├───────────────┬──────────────────────────────┤',
      '│   <aside>     │  <main>                      │',
      '│  Sidebar Nav  │    <section> Hero </section> │',
      '│               │    <article> Card </article> │',
      '├───────────────┴──────────────────────────────┤',
      '│  <footer>  Copyright & Legal Links  </footer>│',
      '└──────────────────────────────────────────────┘',
    ].join('\n'),
    codeLabel: 'HTML + Responsive CSS Example',
    code: `<main class="layout">\n  <article class="card">\n    <h2>Responsive Card</h2>\n    <p>Adapts smoothly across phone and desktop.</p>\n  </article>\n</main>\n\n<style>\n  .layout {\n    display: grid;\n    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));\n    gap: 1rem;\n  }\n  .card {\n    padding: clamp(1rem, 2vw, 1.5rem);\n    border-radius: 16px;\n    background: var(--surface);\n    color: var(--text);\n  }\n</style>`,
    example:
      'Example: Replacing <div class="top"> with <header> and using grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)) automatically wraps cards into 1 column on phones and 3+ columns on wide monitors with zero extra media queries.',
    checklist: [
      'Identify semantic landmarks in an existing page layout.',
      'Build a 3-card responsive grid using repeat(auto-fit, minmax(...)).',
      'Verify text contrast in both Light and Dark themes.',
    ],
  },
  {
    keywords: ['react', 'component', 'state', 'rest api', 'api', 'frontend'],
    title: 'React Components, State & REST API Integration',
    summary:
      'React lets you compose UIs out of reusable functions called components. Local state (useState) and side effects (useEffect) keep the screen synchronized with user input and live data fetched from REST APIs.',
    keyPoints: [
      'Keep components focused: pass data down with props and lift shared state to the nearest common parent.',
      'Never mutate state directly — always return a new object or array so React detects changes.',
      'Use useEffect with a dependency array and cleanup flag to fetch data cleanly and avoid stale updates.',
      'Always handle three async states in the UI: loading, error, and empty/success.',
      'Provide a stable, unique key prop when rendering lists.',
    ],
    diagram: 'User Action → setState() → Re-render Component → Updated DOM → useEffect() → fetch(API) → setState(data)',
    codeLabel: 'React Fetch Pattern',
    code: `function UsersList() {\n  const [users, setUsers] = useState([]);\n  const [error, setError] = useState('');\n\n  useEffect(() => {\n    let cancelled = false;\n    fetch('/api/users')\n      .then((res) => {\n        if (!res.ok) throw new Error('Request failed');\n        return res.json();\n      })\n      .then((data) => { if (!cancelled) setUsers(data); })\n      .catch((err) => { if (!cancelled) setError(err.message); });\n    return () => { cancelled = true; };\n  }, []);\n\n  if (error) return <p role="alert">{error}</p>;\n  return <ul>{users.map((u) => <li key={u.id}>{u.name}</li>)}</ul>;\n}`,
    example:
      'Example: On a task dashboard, completing a task updates state immutably with map() and immediately recalculates the completion percentage without reloading the page.',
    checklist: [
      'Write a reusable card component accepting title and description props.',
      'Add loading and error UI states to an API fetch.',
      'Verify list items use unique keys instead of array indices.',
    ],
  },
  {
    keywords: ['backend', 'auth', 'database', 'deployment', 'full stack', 'node', 'express'],
    title: 'Backend Authentication, Database Schema & Deployment',
    summary:
      'A production backend validates input, hashes passwords with a slow cryptographic algorithm (bcrypt/Argon2), issues short-lived sessions or signed tokens, models relational data cleanly, and runs behind HTTPS with environment secrets.',
    keyPoints: [
      'Never store plain-text passwords — hash with a unique per-user salt (bcrypt, scrypt, or Argon2).',
      'Validate every request body on the server with a schema library (such as Zod or Joi).',
      'Use parameterized queries / ORMs (like Prisma) to prevent SQL injection.',
      'Keep secrets (DATABASE_URL, JWT secrets, OAuth client secrets) strictly in server environment variables.',
      'Add health checks, rate limiting, and structured error responses before deploying.',
    ],
    diagram: 'Client (HTTPS) → Rate Limit → Input Validation → Auth Middleware → Controller → ORM/DB → JSON Response',
    codeLabel: 'Express Protected Route Example',
    code: `router.get('/api/profile', authenticate, async (req, res) => {\n  const user = await prisma.user.findUnique({\n    where: { id: req.user.id },\n    select: { id: true, name: true, email: true, role: true },\n  });\n  if (!user) return res.status(404).json({ message: 'User not found' });\n  res.json({ success: true, data: user });\n});`,
    example:
      'Example: Always use select/projection so passwordHash and refreshTokenHash are never sent back in API responses.',
    checklist: [
      'Trace how a login request verifies a password hash.',
      'Confirm private routes reject requests without a valid session/token.',
      'List which environment variables belong only on the server.',
    ],
  },
  {
    keywords: ['prompt', 'zero-shot', 'few-shot', 'llm', 'rag', 'agent', 'chain-of-thought'],
    title: 'Prompt Engineering & Structured AI Workflows',
    summary:
      'Effective prompt engineering turns vague requests into reliable, testable instructions by specifying the role, goal, constraints, examples, and expected output format.',
    keyPoints: [
      'Zero-shot prompting gives only instructions; few-shot prompting includes 2–4 input/output examples to lock down style and edge cases.',
      'Define explicit output formats (e.g., JSON schema with required keys) when software parses the model response.',
      'Separate untrusted user input from system instructions to reduce prompt injection risk.',
      'Evaluate prompts against a small test set of tricky cases rather than guessing after one good run.',
    ],
    diagram: 'System Role + Task Goal + Context/Constraints + Few-Shot Examples + Output Schema → Reliable Response',
    codeLabel: 'Structured Prompt Template',
    code: `Role: You are a concise study tutor.\nTask: Explain the concept for a beginner.\nConstraints:\n- Max 5 bullet points\n- Include 1 real-world analogy\nOutput JSON:\n{\n  "summary": "string",\n  "keyPoints": ["string"],\n  "quizQuestion": "string"\n}`,
    example:
      'Example: Instead of asking "Summarize this", specify "Summarize in 3 bullet points under 15 words each and list 1 action item."',
    checklist: [
      'Rewrite a vague prompt with role, constraints, and format.',
      'Add two few-shot examples to handle an edge case.',
      'Test the prompt on three different inputs and compare consistency.',
    ],
  },
  {
    keywords: ['machine learning', 'supervised', 'gradient', 'neural', 'ai & machine'],
    title: 'Machine Learning Foundations & Model Evaluation',
    summary:
      'Machine learning discovers patterns from labeled or unlabeled data. Good ML practice relies on clean data splitting, simple baselines, proper evaluation metrics, and checking for overfitting.',
    keyPoints: [
      'Always split data into training, validation, and test sets before fitting scalers or models.',
      'Start with a simple baseline (linear/logistic regression or decision tree) before trying deep models.',
      'High training accuracy with low validation accuracy signals overfitting — use regularization or more data.',
      'Choose metrics matching the problem: F1/Precision-Recall for imbalanced classes, RMSE/MAE for regression.',
    ],
    diagram: 'Raw Data → Clean & Split (Train / Val / Test) → Baseline Model → Evaluate Metric → Tune & Validate',
    codeLabel: 'Train/Test Split Pattern (Python)',
    code: `from sklearn.model_selection import train_test_split\nfrom sklearn.linear_model import LogisticRegression\n\nX_train, X_test, y_train, y_test = train_test_split(\n    X, y, test_size=0.2, random_state=42, stratify=y\n)\nmodel = LogisticRegression(max_iter=1000).fit(X_train, y_train)\nprint("Test Accuracy:", model.score(X_test, y_test))`,
    example:
      'Example: In spam detection with 1% spam, predicting "not spam" always scores 99% accuracy — so Precision and Recall are essential.',
    checklist: [
      'Explain the difference between training error and generalization error.',
      'Check class balance before choosing accuracy as a metric.',
      'Compare a baseline model against a tuned model.',
    ],
  },
  {
    keywords: ['quantum', 'qubit', 'superposition', 'entanglement', 'qiskit'],
    title: 'Quantum Computing: Qubits, Superposition & Gates',
    summary:
      'Unlike classical bits (0 or 1), a qubit can exist in a linear superposition α|0⟩ + β|1⟩ until measured. Quantum gates manipulate amplitudes so interference amplifies right answers and cancels wrong ones.',
    keyPoints: [
      'Measurement probabilities equal |α|² for |0⟩ and |β|² for |1⟩, with |α|² + |β|² = 1.',
      'The Hadamard (H) gate puts |0⟩ into an equal superposition (|0⟩ + |1⟩) / √2.',
      'Combining H on qubit 0 with CNOT(0, 1) creates an entangled Bell state.',
      'Quantum gates are unitary and reversible (except measurement).',
    ],
    diagram: 'q0: |0⟩ ──[ H ]──●──[ Measure ]\n                   │\nq1: |0⟩ ───────────⊕──[ Measure ]   (Bell State: |00⟩ + |11⟩ / √2)',
    codeLabel: 'Bell State Circuit (Qiskit)',
    code: `from qiskit import QuantumCircuit\n\nqc = QuantumCircuit(2, 2)\nqc.h(0)          # Superposition\nqc.cx(0, 1)      # Entanglement (CNOT)\nqc.measure([0, 1], [0, 1])`,
    example:
      'Example: When you measure an entangled Bell pair repeatedly, you observe roughly 50% "00" and 50% "11", never "01" or "10".',
    checklist: [
      'Verify normalization |α|² + |β|² = 1 for equal superposition.',
      'Trace how H followed by H returns |0⟩ back to |0⟩.',
      'Draw the 2-qubit Bell state circuit from memory.',
    ],
  },
  {
    keywords: ['cyber', 'security', 'owasp', 'encryption', 'tls', 'hacking', 'threat'],
    title: 'Cyber Security Essentials: Threats & Defense',
    summary:
      'Defensive security protects confidentiality, integrity, and availability (CIA triad) through least privilege, encrypted transport, input sanitization, strong authentication, and continuous monitoring.',
    keyPoints: [
      'Apply the Principle of Least Privilege: users and services get only the permissions they need.',
      'Use HTTPS/TLS in transit and strong encryption at rest for sensitive data.',
      'Prevent XSS by escaping untrusted output and prevent SQL injection with parameterized queries.',
      'Defend against phishing and credential stuffing with MFA and rate limiting.',
    ],
    diagram: 'User → MFA + HTTPS/TLS → Rate Limiter → Input Validation → Least-Privilege Access → Audit Log',
    codeLabel: 'Safe Output Escaping (JavaScript)',
    code: `function escapeHtml(text) {\n  return String(text).replace(/[&<>"']/g, (ch) => ({\n    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'\n  }[ch]));\n}`,
    example:
      'Example: Never render raw user input with innerHTML; escaping special characters neutralizes injected <script> tags.',
    checklist: [
      'Identify the top 3 OWASP risks in a web form.',
      'Confirm secrets are excluded from git via .gitignore.',
      'Explain why MFA stops stolen-password logins.',
    ],
  },
  {
    keywords: ['cloud', 'devops', 'docker', 'ci/cd', 'container', 'kubernetes', 'linux'],
    title: 'Cloud & DevOps: Containers & CI/CD Pipelines',
    summary:
      'Containers package an app with its runtime and dependencies so it runs identically on every machine. CI/CD pipelines automate linting, testing, building, and deployment on every push.',
    keyPoints: [
      'Keep Docker images small using multi-stage builds and slim base images (like node:20-alpine).',
      'Order Dockerfile steps from least-changing (package.json) to most-changing (source code) to maximize layer caching.',
      'Automate install → lint → test → build → deploy inside CI so broken code never ships silently.',
      'Expose a /health endpoint and log structured errors for observability.',
    ],
    diagram: 'git push → CI Runner (Install → Test → Build) → Container Image → Registry → Cloud Deploy + Health Check',
    codeLabel: 'Multi-Stage Dockerfile Example',
    code: `FROM node:20-alpine AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM nginx:alpine\nCOPY --from=build /app/dist /usr/share/nginx/html`,
    example:
      'Example: Copying package*.json before the rest of your code lets Docker reuse cached node_modules whenever only UI files change.',
    checklist: [
      'Explain the difference between a Docker image and a running container.',
      'Trace what fails in CI when a unit test breaks.',
      'List two ways to pass secrets safely at runtime.',
    ],
  },
  {
    keywords: ['ui/ux', 'design', 'typography', 'hierarchy', 'accessibility', 'figma'],
    title: 'UI/UX Design: Visual Hierarchy & Accessibility',
    summary:
      'Clear interfaces guide the eye using size, weight, spacing, and contrast. Accessible design ensures every user—in both light and dark modes—can read and navigate effortlessly.',
    keyPoints: [
      'Maintain at least 4.5:1 contrast ratio for body text and 3:1 for large headings and UI borders.',
      'Use a consistent spacing scale (4px, 8px, 16px, 24px, 32px) so groups feel intentional.',
      'Limit pages to 2 complementary fonts and reserve bold accents for primary actions.',
      'Never rely on color alone to convey status — pair with an icon or text label.',
    ],
    diagram: '1. Clear Page Title (Size + Weight) → 2. Supporting Context (Muted) → 3. Primary CTA (High Contrast) → 4. Secondary Actions',
    codeLabel: 'Accessible Theme Tokens (CSS)',
    code: `:root {\n  --bg-page: #fbf9f5;\n  --text: #161c18;\n  --muted: #4b574f;\n  --primary: #4c6652;\n}\n[data-theme="dark"] {\n  --bg-page: #111512;\n  --text: #eff2ee;\n  --muted: #b0bcb2;\n  --primary: #8eb095;\n}`,
    example:
      'Example: Updating hardcoded white text to var(--text) keeps every heading readable whether the user toggles Light or Dark mode.',
    checklist: [
      'Check contrast on primary, secondary, and muted text in both themes.',
      'Ensure buttons have clear focus states for keyboard navigation.',
      'Review spacing alignment on a 375px mobile width.',
    ],
  },
  {
    keywords: ['dsa', 'algorithm', 'sorting', 'complexity', 'competitive', 'data structure'],
    title: 'Data Structures, Algorithms & Complexity Analysis',
    summary:
      'Big-O notation measures how runtime and memory scale with input size. Choosing the right data structure (hash map, stack, queue, heap, graph) turns slow nested loops into fast solutions.',
    keyPoints: [
      'Hash maps give O(1) average lookup — ideal for frequency counting and Two-Sum style problems.',
      'Use Sliding Window or Two Pointers for contiguous subarray/substring problems in O(n) time.',
      'Binary search cuts a sorted search space in half each step: O(log n).',
      'Always analyze worst-case time complexity AND extra space complexity before coding.',
    ],
    diagram: 'O(1) Constant  <  O(log n) Binary Search  <  O(n) Linear  <  O(n log n) Merge Sort  <  O(n²) Nested Loop',
    codeLabel: 'Two-Pointer Pattern (JavaScript)',
    code: `function hasPairWithSum(sortedArr, target) {\n  let left = 0, right = sortedArr.length - 1;\n  while (left < right) {\n    const sum = sortedArr[left] + sortedArr[right];\n    if (sum === target) return true;\n    if (sum < target) left++;\n    else right--;\n  }\n  return false;\n}`,
    example:
      'Example: Replacing two nested loops (O(n²)) with left/right pointers on a sorted array drops runtime to O(n) with O(1) extra memory.',
    checklist: [
      'State time and space complexity for one problem you solved.',
      'Trace the Two-Pointer loop on [1, 3, 4, 7, 10] with target = 11.',
      'Identify when to prefer a Hash Map over sorting.',
    ],
  },
];

export function getStudyContent(subject = '', topicTitle = '') {
  const combined = `${subject} ${topicTitle}`.toLowerCase();

  let best = null;
  let bestScore = 0;

  for (const lesson of LESSONS) {
    let score = 0;
    for (const kw of lesson.keywords) {
      if (combined.includes(kw)) {
        score += kw.includes(' ') ? 3 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = lesson;
    }
  }

  if (best && bestScore > 0) {
    return {
      ...best,
      heading: topicTitle || best.title,
      subjectLabel: subject || 'Study Session',
    };
  }

  const cleanSubject = subject || 'Core Concepts';
  const cleanTopic = topicTitle || `${cleanSubject} Deep Dive`;

  return {
    heading: cleanTopic,
    subjectLabel: cleanSubject,
    title: cleanTopic,
    summary: `This focused session builds practical mastery of "${cleanTopic}" within ${cleanSubject}. Work through the core explanation, take concise notes in your own words, apply the concept to one concrete example, and finish with a quick self-check.`,
    keyPoints: [
      `Define "${cleanTopic}" clearly in 2–3 sentences as if explaining it to a peer.`,
      `Identify the 3 core rules, formulas, or patterns that govern ${cleanSubject}.`,
      `Break the topic into small sub-problems and solve one concrete example step by step.`,
      `Note common mistakes or edge cases to watch for when applying "${cleanTopic}".`,
      'Finish with a 2-minute active recall summary without looking at your notes.',
    ],
    diagram: `1. Read Core Idea  →  2. Understand Key Rules  →  3. Work 1 Example  →  4. Active Recall Check`,
    codeLabel: 'Active Recall Study Template',
    code: `Topic: ${cleanTopic}\nSubject: ${cleanSubject}\n\n1. In my own words:\n   ...\n2. Most important rule / formula:\n   ...\n3. Worked example:\n   ...\n4. Question to revisit next session:\n   ...`,
    example: `Example: Pick one real problem or scenario related to "${cleanTopic}". Write out your approach first, execute each step calmly while the timer runs, then check what you missed during the final 2 minutes.`,
    checklist: [
      `Write a 2-sentence summary of "${cleanTopic}".`,
      'Work through one practical example from start to finish.',
      'Capture one follow-up question for your next study block.',
    ],
  };
}
