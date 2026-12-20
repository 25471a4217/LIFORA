/**
 * Personalized Learning Roadmap & Task Generator
 * Generates structured Beginner -> Intermediate -> Advanced topics and
 * daily/weekly tasks strictly from the user's selected courses (no unselected courses,
 * no fake progress).
 */

const COURSE_CURRICULUM = {
  'Full Stack Development': {
    goal: 'Build and deploy production-ready full-stack web applications.',
    topics: [
      { level: 'Beginner', title: 'Semantic HTML, Modern CSS & Responsive Layouts', cadence: 'Daily', duration: '35 min', time: '09:00 AM', offsetDays: 0 },
      { level: 'Intermediate', title: 'React Components, State & REST API Integration', cadence: 'Weekly', duration: '45 min', time: '06:00 PM', offsetDays: 3 },
      { level: 'Advanced', title: 'Backend Authentication, Database Schema & Deployment', cadence: 'Weekly', duration: '60 min', time: '07:00 PM', offsetDays: 7 },
    ],
  },
  'Prompt Engineering': {
    goal: 'Design reliable prompts, structured outputs, and multi-step AI workflows.',
    topics: [
      { level: 'Beginner', title: 'Zero-Shot, Few-Shot & Role Prompting Foundations', cadence: 'Daily', duration: '25 min', time: '09:30 AM', offsetDays: 0 },
      { level: 'Intermediate', title: 'Chain-of-Thought, JSON Schemas & Evaluation Rubrics', cadence: 'Weekly', duration: '40 min', time: '06:30 PM', offsetDays: 3 },
      { level: 'Advanced', title: 'Tool-Use Prompt Pipelines & Guardrail Testing', cadence: 'Weekly', duration: '50 min', time: '07:30 PM', offsetDays: 7 },
    ],
  },
  'AI & Machine Learning': {
    goal: 'Understand core ML algorithms, model training, and evaluation.',
    topics: [
      { level: 'Beginner', title: 'Supervised Learning, Features & Train/Test Splits', cadence: 'Daily', duration: '30 min', time: '10:00 AM', offsetDays: 0 },
      { level: 'Intermediate', title: 'Gradient Descent, Regularization & Cross-Validation', cadence: 'Weekly', duration: '45 min', time: '05:30 PM', offsetDays: 4 },
      { level: 'Advanced', title: 'Neural Networks & Model Deployment Pipeline', cadence: 'Weekly', duration: '60 min', time: '07:00 PM', offsetDays: 8 },
    ],
  },
  'Quantum Computing': {
    goal: 'Master qubits, quantum gates, and foundational quantum algorithms.',
    topics: [
      { level: 'Beginner', title: 'Qubits, Superposition & Bloch Sphere Basics', cadence: 'Daily', duration: '30 min', time: '10:30 AM', offsetDays: 0 },
      { level: 'Intermediate', title: 'Quantum Gates, Entanglement & Bell Circuits', cadence: 'Weekly', duration: '45 min', time: '06:00 PM', offsetDays: 4 },
      { level: 'Advanced', title: 'Grover Search & Qiskit Circuit Simulation', cadence: 'Weekly', duration: '55 min', time: '07:30 PM', offsetDays: 9 },
    ],
  },
  'Cyber Security': {
    goal: 'Identify vulnerabilities, harden systems, and apply defensive security.',
    topics: [
      { level: 'Beginner', title: 'OWASP Top 10, Threat Modeling & Network Basics', cadence: 'Daily', duration: '30 min', time: '11:00 AM', offsetDays: 0 },
      { level: 'Intermediate', title: 'Authentication Hardening, TLS & Access Controls', cadence: 'Weekly', duration: '45 min', time: '06:00 PM', offsetDays: 4 },
      { level: 'Advanced', title: 'Incident Response, Logging & Penetration Audits', cadence: 'Weekly', duration: '55 min', time: '07:00 PM', offsetDays: 8 },
    ],
  },
  'Cloud & DevOps': {
    goal: 'Automate CI/CD pipelines, containers, and scalable cloud deployments.',
    topics: [
      { level: 'Beginner', title: 'Linux CLI, Containers & Dockerfile Fundamentals', cadence: 'Daily', duration: '30 min', time: '11:30 AM', offsetDays: 0 },
      { level: 'Intermediate', title: 'CI/CD Workflows, Environment Secrets & Reverse Proxies', cadence: 'Weekly', duration: '45 min', time: '06:30 PM', offsetDays: 4 },
      { level: 'Advanced', title: 'Infrastructure as Code, Monitoring & Auto-Scaling', cadence: 'Weekly', duration: '60 min', time: '08:00 PM', offsetDays: 9 },
    ],
  },
  'UI/UX Design': {
    goal: 'Craft accessible, user-centered interfaces and reusable design systems.',
    topics: [
      { level: 'Beginner', title: 'Visual Hierarchy, Typography & Spacing Systems', cadence: 'Daily', duration: '25 min', time: '09:00 AM', offsetDays: 0 },
      { level: 'Intermediate', title: 'Wireframing, Interactive Prototypes & User Flows', cadence: 'Weekly', duration: '40 min', time: '05:00 PM', offsetDays: 3 },
      { level: 'Advanced', title: 'Design Tokens, Accessibility Audits & Usability Testing', cadence: 'Weekly', duration: '50 min', time: '06:30 PM', offsetDays: 7 },
    ],
  },
};

function addDaysIso(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export function getCourseCurriculum(courseName) {
  if (COURSE_CURRICULUM[courseName]) return COURSE_CURRICULUM[courseName];
  return {
    goal: `Master core concepts and practical projects in ${courseName}.`,
    topics: [
      { level: 'Beginner', title: `${courseName}: Core Foundations & Terminology`, cadence: 'Daily', duration: '25 min', time: '09:30 AM', offsetDays: 0 },
      { level: 'Intermediate', title: `${courseName}: Guided Practice & Applied Exercises`, cadence: 'Weekly', duration: '40 min', time: '06:00 PM', offsetDays: 3 },
      { level: 'Advanced', title: `${courseName}: Capstone Project & Review`, cadence: 'Weekly', duration: '55 min', time: '07:00 PM', offsetDays: 7 },
    ],
  };
}

/**
 * Generates ordered roadmap tasks for the user's selected courses.
 * Preserves existing completed/custom tasks for still-selected courses,
 * and removes roadmap tasks belonging to unselected courses.
 */
export function buildRoadmapTasks(selectedCourses = [], existingTasks = [], mainGoal = '') {
  const activeSet = new Set(selectedCourses);
  const preserved = (existingTasks || []).filter(
    (t) => !t.isRoadmap || activeSet.has(t.course || t.goal)
  );

  const existingKeys = new Set(
    preserved.map((t) => `${(t.course || t.goal || '').toLowerCase()}::${(t.title || '').toLowerCase()}`)
  );

  const generated = [...preserved];

  selectedCourses.forEach((courseName, courseIdx) => {
    const curriculum = getCourseCurriculum(courseName);
    curriculum.topics.forEach((topic, stepIdx) => {
      const key = `${courseName.toLowerCase()}::${topic.title.toLowerCase()}`;
      if (existingKeys.has(key)) return;

      const isDaily = stepIdx === 0;
      const priority =
        topic.level === 'Advanced'
          ? 'Boss Level 👾'
          : topic.level === 'Intermediate'
            ? 'Checkpoint 🚩'
            : 'Level 1 🎮';

      generated.push({
        id: `rm-${courseIdx}-${stepIdx}-${Date.now().toString(36)}`,
        title: topic.title,
        course: courseName,
        goal: courseName,
        learningGoal: mainGoal ? `${curriculum.goal} (Goal: ${mainGoal})` : curriculum.goal,
        level: topic.level,
        order: stepIdx + 1,
        cadence: topic.cadence,
        status: isDaily ? 'today' : 'upcoming',
        priority,
        time: topic.time,
        duration: topic.duration,
        dueDate: addDaysIso(topic.offsetDays),
        xp: topic.level === 'Advanced' ? 50 : topic.level === 'Intermediate' ? 40 : 30,
        completed: false,
        isRoadmap: true,
      });
    });
  });

  return generated;
}

/**
 * After completing a roadmap task, automatically promotes the next ordered
 * pending topic in the same course from "upcoming" (weekly) to "today" (daily).
 */
export function advanceCourseProgress(tasks = [], completedTask) {
  if (!completedTask?.course && !completedTask?.goal) return tasks;
  const courseName = completedTask.course || completedTask.goal;

  const updated = tasks.map((t) =>
    t.id === completedTask.id
      ? { ...t, completed: true, status: 'completed', priority: 'Mission Complete 🏆' }
      : t
  );

  const hasTodayInCourse = updated.some(
    (t) => (t.course || t.goal) === courseName && !t.completed && t.status === 'today'
  );
  if (hasTodayInCourse) return updated;

  const nextTopic = updated
    .filter((t) => (t.course || t.goal) === courseName && !t.completed && t.status === 'upcoming')
    .sort((a, b) => (a.order || 99) - (b.order || 99))[0];

  if (!nextTopic) return updated;

  return updated.map((t) =>
    t.id === nextTopic.id
      ? { ...t, status: 'today', cadence: 'Daily', dueDate: addDaysIso(0) }
      : t
  );
}
