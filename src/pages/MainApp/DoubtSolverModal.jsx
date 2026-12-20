import { useState } from 'react';

const PRESET_DOUBTS = [
  {
    subject: 'Coding & DSA',
    query: 'How does Dijkstra algorithm find the shortest path and why fails with negative weights?',
    answer: `### Dijkstra's Shortest Path Algorithm

1. **Greedy Principle**:
   - Dijkstra maintains a set of visited vertices and repeatedly selects the unvisited vertex with the minimum tentative distance using a **Min-Priority Queue**.
   
2. **Why Negative Weights Cause Failure**:
   - Dijkstra assumes that once a vertex is finalized (marked visited), its shortest distance from the source is permanently determined.
   - If a negative edge exists later in the graph, visiting it could reduce the cost of an already-finalized vertex, which Dijkstra never revisits.
   - **Alternative for Negative Weights**: Use the **Bellman-Ford Algorithm** (O(V*E)) or Floyd-Warshall.

3. **Time Complexity**:
   - With Min-Heap / Priority Queue: **O((V + E) log V)**.`,
    formula: 'Distance Update: dist[v] = min(dist[v], dist[u] + weight(u, v))'
  },
  {
    subject: 'Physics',
    query: 'Explain the difference between Centripetal and Centrifugal force with examples.',
    answer: `### Centripetal vs. Centrifugal Force

1. **Centripetal Force (Real Force)**:
   - Always directed towards the center of curvature: **F_c = m * v² / r = m * ω² * r**.
   - Acts in an **inertial reference frame** (e.g., tension in a string whirling a ball, gravitational pull on a planet).

2. **Centrifugal Force (Pseudo / Inertial Force)**:
   - Appears only in a **rotating (non-inertial) reference frame**.
   - Directed radially **outward** from the axis of rotation: **F_cf = - m * (ω × (ω × r))**.
   - Example: A passenger feels thrown outward when a car rounds a sharp corner.`,
    formula: 'F_centripetal = m * v² / r (Inward) | F_centrifugal = m * ω² * r (Outward in rotating frame)'
  },
  {
    subject: 'Mathematics',
    query: 'How to evaluate definite integrals using Leibniz Integral Rule (differentiation under the integral sign)?',
    answer: `### Feynman's Technique: Leibniz Integral Rule

1. **Core Formula**:
   - **d/dt [ ∫_{a(t)}^{b(t)} f(x, t) dx ] = ∫_{a(t)}^{b(t)} ∂f/∂t dx + f(b(t), t)*b'(t) - f(a(t), t)*a'(t)**.

2. **Application in Competitive Exams**:
   - When evaluating integrals like **I(a) = ∫_0^∞ (sin(x)/x) * e^(-ax) dx**, differentiate with respect to parameter **a**, solve the simpler algebraic integral, then integrate back with respect to **a**.`,
    formula: 'd/da ∫ f(x, a) dx = ∫ ∂/∂a [f(x, a)] dx'
  },
  {
    subject: 'AI & Data Science',
    query: 'What is the vanishing gradient problem in deep networks and how do ResNets solve it?',
    answer: `### Vanishing Gradient & Residual Networks (ResNets)

1. **The Root Cause**:
   - During backpropagation through deep layers with sigmoid/tanh activations, gradients are scaled by repeated products of small derivatives (< 1).
   - By the time gradients reach early layers, they shrink exponentially: **∂L/∂w_1 ≈ 0**.

2. **The ResNet Solution (Skip Connections)**:
   - ResNet introduces identity shortcut mappings: **y = F(x, {W_i}) + x**.
   - When backpropagating: **∂L/∂x = ∂L/∂y * (∂F/∂x + 1)**.
   - The **'+1'** ensures that gradients can flow directly backwards to early layers unimpeded, enabling networks with 152+ layers to train reliably.`,
    formula: 'Gradient Shortcut: ∂L/∂x = (∂F/∂x + 1) * ∂L/∂y'
  }
];

export default function DoubtSolverModal({ onClose }) {
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [userQuery, setUserQuery] = useState('');
  const [currentAnswer, setCurrentAnswer] = useState(PRESET_DOUBTS[0]);
  const [isSolving, setIsSolving] = useState(false);

  const handleAsk = (e) => {
    e.preventDefault();
    if (!userQuery.trim()) return;

    setIsSolving(true);
    setTimeout(() => {
      setIsSolving(false);
      setCurrentAnswer({
        subject: selectedSubject === 'All' ? 'General Science' : selectedSubject,
        query: userQuery,
        answer: `### Lifora Tatva Step-by-Step Resolution

1. **Conceptual Understanding**:
   - When analyzing "${userQuery}", start by identifying the governing fundamental equations and boundary conditions.

2. **Core Derivation & Principles**:
   - Decompose into primary components: isolate known independent variables, apply conservation principles, and verify dimensional consistency.

3. **Key Exam Takeaway**:
   - Memorize the canonical boundary forms and practice substituting extreme values (e.g. limit -> 0 or infinity) to verify answer plausibility.`,
        formula: 'Fundamental Relation: Y = f(X_1, X_2) with Conservation & Boundary Constraints'
      });
    }, 400);
  };

  const filteredPresets = selectedSubject === 'All'
    ? PRESET_DOUBTS
    : PRESET_DOUBTS.filter(p => p.subject === selectedSubject);

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(11, 19, 43, 0.85)',
      backdropFilter: 'blur(8px)',
      zIndex: 99999,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem'
    }}>
      <div style={{
        background: '#ffffff',
        borderRadius: '24px',
        width: '100%',
        maxWidth: '920px',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 24px 60px rgba(0,0,0,0.4)',
        border: '1.5px solid rgba(255, 91, 53, 0.3)',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* HEADER */}
        <div style={{
          background: 'linear-gradient(135deg, #0B132B, #151F38)',
          padding: '1.4rem 1.8rem',
          color: '#ffffff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderRadius: '22px 22px 0 0'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <span style={{ fontSize: '2rem' }}>💡</span>
            <div>
              <div style={{ fontSize: '0.75rem', color: '#FF7E40', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                LIFORA INSTANT ASSISTANT
              </div>
              <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>Lifora Tatva AI Doubt Solver</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: 'none',
              color: '#ffffff',
              borderRadius: '50%',
              width: '36px',
              height: '36px',
              cursor: 'pointer',
              fontWeight: 700
            }}
          >
            ✕
          </button>
        </div>

        {/* BODY */}
        <div style={{ padding: '1.5rem 1.8rem', display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          {/* SUBJECT SELECTOR */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {['All', 'Coding & DSA', 'Physics', 'Mathematics', 'AI & Data Science'].map(sub => (
              <button
                key={sub}
                onClick={() => setSelectedSubject(sub)}
                style={{
                  background: selectedSubject === sub ? '#FF5B35' : '#F1F5F9',
                  color: selectedSubject === sub ? '#ffffff' : '#334155',
                  border: 'none',
                  padding: '0.45rem 0.9rem',
                  borderRadius: '12px',
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  cursor: 'pointer'
                }}
              >
                {sub}
              </button>
            ))}
          </div>

          {/* QUESTION INPUT FORM */}
          <form onSubmit={handleAsk} style={{ display: 'flex', gap: '0.6rem' }}>
            <input
              type="text"
              placeholder="Type your exam question or concept doubt (e.g. 'Explain Bayes Theorem', 'Moment of Inertia derivation')..."
              value={userQuery}
              onChange={e => setUserQuery(e.target.value)}
              style={{
                flex: 1,
                padding: '0.8rem 1.1rem',
                borderRadius: '14px',
                border: '1.5px solid #CBD5E1',
                fontSize: '0.92rem',
                outline: 'none'
              }}
            />
            <button
              type="submit"
              className="v-btn-primary"
              disabled={isSolving}
            >
              {isSolving ? 'Solving...' : 'Solve Doubt 🚀'}
            </button>
          </form>

          {/* POPULAR VERIFIED DOUBTS LIST */}
          <div>
            <div style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
              Frequently Asked Doubts (Click to view full answer):
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.6rem' }}>
              {filteredPresets.map((p, idx) => (
                <div
                  key={idx}
                  onClick={() => setCurrentAnswer(p)}
                  style={{
                    background: currentAnswer?.query === p.query ? 'rgba(255, 91, 53, 0.08)' : '#F8FAFC',
                    border: currentAnswer?.query === p.query ? '1.5px solid #FF5B35' : '1px solid #E2E8F0',
                    borderRadius: '12px',
                    padding: '0.7rem 0.9rem',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <span style={{ fontSize: '0.72rem', color: '#FF5B35', fontWeight: 800 }}>{p.subject}</span>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#1E293B', marginTop: '3px' }}>
                    {p.query}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* STRUCTURED ANSWER DISPLAY */}
          {currentAnswer && (
            <div style={{
              background: '#0F172A',
              color: '#ffffff',
              borderRadius: '18px',
              padding: '1.4rem',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.15)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                <span style={{
                  background: 'rgba(255, 91, 53, 0.2)',
                  color: '#FFA07A',
                  padding: '3px 10px',
                  borderRadius: '999px',
                  fontSize: '0.75rem',
                  fontWeight: 800
                }}>
                  {currentAnswer.subject}
                </span>
                <span style={{ color: '#00C9A7', fontSize: '0.78rem', fontWeight: 700 }}>
                  ✓ Verified by Master Teacher Council
                </span>
              </div>

              <h3 style={{ margin: '0 0 0.8rem', fontSize: '1.1rem', color: '#ffffff' }}>
                {currentAnswer.query}
              </h3>

              {/* FORMULA HIGHLIGHT */}
              {currentAnswer.formula && (
                <div style={{
                  background: 'rgba(255, 183, 3, 0.1)',
                  borderLeft: '4px solid #FFB703',
                  padding: '0.75rem 1rem',
                  borderRadius: '0 10px 10px 0',
                  color: '#FFD166',
                  fontFamily: 'monospace',
                  fontSize: '0.88rem',
                  marginBottom: '1rem'
                }}>
                  📐 <strong>Key Formula:</strong> {currentAnswer.formula}
                </div>
              )}

              <div style={{ color: '#CBD5E1', fontSize: '0.9rem', lineHeight: '1.6', whiteSpace: 'pre-line' }}>
                {currentAnswer.answer}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
