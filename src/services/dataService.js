/**
 * LIFORA Unified Data & Real-time State Service
 * Provides full student & admin state persistence, role enforcement, and backend API integration.
 */

const STORAGE_KEY = 'lifora_master_db_v2';

const DEFAULT_FOCUS_TOPICS = [
  { id: 'ft-1', name: 'Education', description: 'Core academic study, coursework & lecture mastery', icon: '🎓', status: 'ACTIVE', createdAt: '2026-01-10' },
  { id: 'ft-2', name: 'Coding', description: 'Software development, full stack, algorithms and system design', icon: '💻', status: 'ACTIVE', createdAt: '2026-01-10' },
  { id: 'ft-3', name: 'AI & Machine Learning', description: 'Deep learning, prompt engineering, LLMs and neural architectures', icon: '🧠', status: 'ACTIVE', createdAt: '2026-01-10' },
  { id: 'ft-4', name: 'Sports', description: 'Physical training, athletics, endurance and wellness', icon: '⚡', status: 'ACTIVE', createdAt: '2026-01-11' },
  { id: 'ft-5', name: 'Career', description: 'Interview preparation, resume building, internships and job search', icon: '🚀', status: 'ACTIVE', createdAt: '2026-01-11' },
  { id: 'ft-6', name: 'Communication', description: 'Public speaking, negotiation, technical writing and leadership', icon: '🗣️', status: 'ACTIVE', createdAt: '2026-01-12' },
  { id: 'ft-7', name: 'Projects', description: 'Hands-on capstone builds, research projects and hackathons', icon: '🛠️', status: 'ACTIVE', createdAt: '2026-01-12' },
  { id: 'ft-8', name: 'Government Exams', description: 'Civil services, aptitude, competitive exam prep', icon: '🏛️', status: 'ACTIVE', createdAt: '2026-01-13' },
  { id: 'ft-9', name: 'Skills', description: 'Design thinking, creative arts, cloud architectures and soft skills', icon: '✨', status: 'ACTIVE', createdAt: '2026-01-13' },
];

const INITIAL_STUDENTS = [
  {
    id: 'usr-student-1',
    name: 'Rahul Sharma',
    email: 'student@lifora.com',
    password: 'Student@123',
    role: 'student',
    status: 'active',
    college: 'IIT Delhi',
    branch: 'Computer Science',
    year: 'Year 3',
    skills: ['Python', 'React', 'Data Structures', 'Machine Learning', 'Docker'],
    focusTopics: ['Coding', 'AI & Machine Learning', 'Education', 'Projects', 'Career'],
    profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    avatarInitials: 'RS',
    createdAt: '2026-01-15T09:30:00.000Z',
    lastLogin: '2026-10-05T17:45:00.000Z',
    tasksCompleted: 24,
    focusTimeMinutes: 1420,
    streak: 14,
    growthScore: 88,
    dailyCompletion: 75,
    xp: 3450,
    level: 14,
    mainGoal: 'Full Stack & AI Engineer at top tech company'
  },
  {
    id: 'usr-student-2',
    name: 'Asmitha Patel',
    email: 'asmitha@lifora.com',
    password: 'Student@123',
    role: 'student',
    status: 'active',
    college: 'Stanford University',
    branch: 'AI & Data Science',
    year: 'Year 4',
    skills: ['Prompt Engineering', 'Python', 'Quantum Computing', 'Neural Networks'],
    focusTopics: ['AI & Machine Learning', 'Coding', 'Skills', 'Projects', 'Communication'],
    profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    avatarInitials: 'AP',
    createdAt: '2026-01-20T10:15:00.000Z',
    lastLogin: '2026-10-05T16:20:00.000Z',
    tasksCompleted: 31,
    focusTimeMinutes: 1890,
    streak: 21,
    growthScore: 94,
    dailyCompletion: 85,
    xp: 4820,
    level: 18,
    mainGoal: 'Become a Prompt Engineer & AI Architect'
  },
  {
    id: 'usr-student-3',
    name: 'Aarav Mehta',
    email: 'aarav.mehta@lifora.com',
    password: 'Student@123',
    role: 'student',
    status: 'active',
    college: 'BITS Pilani',
    branch: 'Electronics & Communication',
    year: 'Year 2',
    skills: ['Embedded C', 'IoT', 'Python', 'Digital Logic'],
    focusTopics: ['Education', 'Coding', 'Projects', 'Skills'],
    profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    avatarInitials: 'AM',
    createdAt: '2026-02-01T11:00:00.000Z',
    lastLogin: '2026-10-04T19:10:00.000Z',
    tasksCompleted: 18,
    focusTimeMinutes: 980,
    streak: 8,
    growthScore: 79,
    dailyCompletion: 60,
    xp: 2200,
    level: 9,
    mainGoal: 'Hardware-Software Co-Design Specialist'
  },
  {
    id: 'usr-student-4',
    name: 'Tanya Sen',
    email: 'tanya.sen@lifora.com',
    password: 'Student@123',
    role: 'student',
    status: 'active',
    college: 'NIT Trichy',
    branch: 'Computer Science',
    year: 'Year 3',
    skills: ['Java', 'Spring Boot', 'SQL', 'Algorithms'],
    focusTopics: ['Coding', 'Career', 'Education', 'Government Exams'],
    profileImage: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    avatarInitials: 'TS',
    createdAt: '2026-02-10T14:30:00.000Z',
    lastLogin: '2026-10-05T12:00:00.000Z',
    tasksCompleted: 27,
    focusTimeMinutes: 1650,
    streak: 19,
    growthScore: 91,
    dailyCompletion: 90,
    xp: 3900,
    level: 16,
    mainGoal: 'Clear Competitive Exams & SDE Offer'
  },
  {
    id: 'usr-student-5',
    name: 'Devansh Kulkarni',
    email: 'devansh.k@lifora.com',
    password: 'Student@123',
    role: 'student',
    status: 'suspended',
    college: 'IIT Bombay',
    branch: 'Mechanical Engineering',
    year: 'Year 4',
    skills: ['CAD', 'MATLAB', 'Python', 'Robotics'],
    focusTopics: ['Projects', 'Skills', 'Sports'],
    profileImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    avatarInitials: 'DK',
    createdAt: '2026-02-18T08:20:00.000Z',
    lastLogin: '2026-09-28T10:00:00.000Z',
    tasksCompleted: 12,
    focusTimeMinutes: 540,
    streak: 0,
    growthScore: 55,
    dailyCompletion: 20,
    xp: 1400,
    level: 5,
    mainGoal: 'Robotics Product Lead'
  }
];

const INITIAL_ADMINS = [
  {
    id: 'usr-admin-1',
    name: 'Dr. Vikram Malhotra',
    email: 'admin@lifora.com',
    password: 'Admin@123',
    role: 'admin',
    status: 'active',
    college: 'Lifora Academic Council',
    department: 'Academics & Operations',
    profileImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    avatarInitials: 'VM',
    createdAt: '2025-12-01T00:00:00.000Z',
    lastLogin: '2026-10-05T18:00:00.000Z'
  },
  {
    id: 'usr-superadmin-1',
    name: 'Priya Sen (Super Admin)',
    email: 'superadmin@lifora.com',
    password: 'SuperAdmin@123',
    role: 'admin',
    adminLevel: 'SUPER_ADMIN',
    status: 'active',
    college: 'Lifora HQ',
    department: 'Chief Administrator',
    profileImage: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    avatarInitials: 'PS',
    createdAt: '2025-11-15T00:00:00.000Z',
    lastLogin: '2026-10-05T17:30:00.000Z'
  }
];

const INITIAL_TASKS = [
  {
    id: 'tsk-101',
    studentId: 'usr-student-1',
    title: 'Full Stack React & Node API Integration',
    category: 'Coding',
    priority: 'High',
    dueTime: '11:00 AM',
    dueDate: '2026-10-05',
    duration: '60 min',
    status: 'Pending', // Pending | In Progress | Completed | Overdue
    xp: 45,
    assignedBy: 'Self',
    createdAt: '2026-10-05T06:00:00.000Z'
  },
  {
    id: 'tsk-102',
    studentId: 'usr-student-1',
    title: 'Prompt Engineering & System Prompts Practice',
    category: 'AI & Machine Learning',
    priority: 'High',
    dueTime: '02:00 PM',
    dueDate: '2026-10-05',
    duration: '45 min',
    status: 'Pending',
    xp: 35,
    assignedBy: 'Dr. Vikram Malhotra (Admin)',
    createdAt: '2026-10-04T14:00:00.000Z'
  },
  {
    id: 'tsk-103',
    studentId: 'usr-student-1',
    title: 'Quantum Qubit Simulation & Circuit Design',
    category: 'Education',
    priority: 'Medium',
    dueTime: '04:30 PM',
    dueDate: '2026-10-05',
    duration: '50 min',
    status: 'In Progress',
    xp: 40,
    assignedBy: 'Self',
    createdAt: '2026-10-05T08:00:00.000Z'
  },
  {
    id: 'tsk-104',
    studentId: 'usr-student-1',
    title: 'Competitive DSA: Graphs & Dynamic Programming',
    category: 'Coding',
    priority: 'Critical',
    dueTime: '06:00 PM',
    dueDate: '2026-10-05',
    duration: '75 min',
    status: 'Completed',
    xp: 60,
    assignedBy: 'Dr. Vikram Malhotra (Admin)',
    createdAt: '2026-10-03T09:00:00.000Z'
  },
  {
    id: 'tsk-105',
    studentId: 'usr-student-1',
    title: 'Review System Design Architecture Patterns',
    category: 'Career',
    priority: 'Low',
    dueTime: '08:00 PM',
    dueDate: '2026-10-04',
    duration: '40 min',
    status: 'Overdue',
    xp: 30,
    assignedBy: 'Self',
    createdAt: '2026-10-03T11:00:00.000Z'
  },
  {
    id: 'tsk-201',
    studentId: 'usr-student-2',
    title: 'LLM Agentic Workflow Architecture',
    category: 'AI & Machine Learning',
    priority: 'High',
    dueTime: '03:00 PM',
    dueDate: '2026-10-05',
    duration: '60 min',
    status: 'Pending',
    xp: 50,
    assignedBy: 'Dr. Vikram Malhotra (Admin)',
    createdAt: '2026-10-04T12:00:00.000Z'
  }
];

const INITIAL_ANNOUNCEMENTS = [
  {
    id: 'ann-1',
    title: '🚀 National Hackathon 2026 Registration Open',
    message: 'Registrations are now open for the annual National AI & Web3 Hackathon with ₹5,00,000 prize pool. All CSE and AI students are strongly encouraged to register before October 15.',
    category: 'Event',
    priority: 'Urgent',
    targetAudience: 'ALL',
    publishDate: '2026-10-03',
    expiryDate: '2026-10-15',
    authorName: 'Dr. Vikram Malhotra',
    authorRole: 'Admin'
  },
  {
    id: 'ann-2',
    title: '🤖 Hands-on GenAI Workshop this Saturday',
    message: 'Join industry experts from Lifora AI Labs for a live masterclass on Fine-Tuning Open Source LLMs and Multimodal RAG pipelines. Live hands-on coding session.',
    category: 'Workshop',
    priority: 'Important',
    targetAudience: 'BRANCH:Computer Science',
    publishDate: '2026-10-04',
    expiryDate: '2026-10-10',
    authorName: 'Dr. Vikram Malhotra',
    authorRole: 'Admin'
  },
  {
    id: 'ann-3',
    title: '📚 Semester Exam Schedule Released',
    message: 'The tentative timetable for Mid-Semester examinations has been published on the student portal. Review your subject dates and start your revision plans early.',
    category: 'Academic',
    priority: 'Normal',
    targetAudience: 'ALL',
    publishDate: '2026-10-01',
    expiryDate: '2026-10-25',
    authorName: 'Lifora Academic Council',
    authorRole: 'Admin'
  }
];

const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    userId: 'usr-student-1',
    type: 'TASK_ASSIGNED',
    title: 'New Task Assigned: Prompt Engineering Practice',
    message: 'Admin Dr. Vikram Malhotra assigned you a new task. Due today at 2:00 PM.',
    read: false,
    persistent: true,
    relatedTaskId: 'tsk-102',
    createdAt: '2026-10-05T08:30:00.000Z'
  },
  {
    id: 'notif-2',
    userId: 'usr-student-1',
    type: 'TASK_OVERDUE',
    title: 'Overdue Task Reminder',
    message: 'Task "Review System Design Architecture Patterns" is overdue. Please complete it to maintain your streak.',
    read: false,
    persistent: true,
    relatedTaskId: 'tsk-105',
    createdAt: '2026-10-05T07:00:00.000Z'
  },
  {
    id: 'notif-3',
    userId: 'usr-student-1',
    type: 'ANNOUNCEMENT',
    title: 'New Announcement: GenAI Workshop',
    message: 'Hands-on GenAI Workshop this Saturday. Check the announcements board for details.',
    read: false,
    persistent: false,
    createdAt: '2026-10-04T12:00:00.000Z'
  },
  {
    id: 'notif-4',
    userId: 'usr-student-1',
    type: 'ACHIEVEMENT',
    title: '🏆 Achievement Unlocked: 14 Day Focus Streak!',
    message: 'You have maintained high focus for 14 consecutive days. Keep up the momentum!',
    read: true,
    persistent: false,
    createdAt: '2026-10-04T22:00:00.000Z'
  }
];

const INITIAL_FOCUS_SESSIONS = [
  { id: 'fs-1', studentId: 'usr-student-1', topic: 'Coding', durationMinutes: 50, completed: true, date: '2026-10-05', time: '10:00 AM', notes: 'Completed binary tree traversal problems.' },
  { id: 'fs-2', studentId: 'usr-student-1', topic: 'AI & Machine Learning', durationMinutes: 45, completed: true, date: '2026-10-04', time: '03:15 PM', notes: 'Explored LangChain memory architectures.' },
  { id: 'fs-3', studentId: 'usr-student-1', topic: 'Education', durationMinutes: 60, completed: true, date: '2026-10-04', time: '07:30 PM', notes: 'Read Operating System virtual memory chapters.' },
  { id: 'fs-4', studentId: 'usr-student-1', topic: 'Career', durationMinutes: 30, completed: true, date: '2026-10-03', time: '05:00 PM', notes: 'Behavioral questions practice.' },
  { id: 'fs-5', studentId: 'usr-student-2', topic: 'AI & Machine Learning', durationMinutes: 50, completed: true, date: '2026-10-05', time: '11:30 AM', notes: 'Trained CNN for image classification.' }
];

const INITIAL_ACHIEVEMENTS = [
  { id: 'ach-1', title: 'First Task Completed', description: 'Complete your first ever Life OS task', icon: '🎯', xpReward: 50, unlocked: true, unlockedDate: '2026-01-16' },
  { id: 'ach-2', title: '7 Day Focus Streak', description: 'Complete tasks for 7 consecutive days', icon: '🔥', xpReward: 100, unlocked: true, unlockedDate: '2026-01-23' },
  { id: 'ach-3', title: '10 Tasks Completed', description: 'Complete 10 total learning missions', icon: '⚡', xpReward: 150, unlocked: true, unlockedDate: '2026-02-02' },
  { id: 'ach-4', title: 'Focus Master', description: 'Log over 20 hours of deep work Pomodoro sessions', icon: '🧘', xpReward: 250, unlocked: true, unlockedDate: '2026-02-20' },
  { id: 'ach-5', title: 'Consistency Champion', description: 'Maintain active streak above 14 days', icon: '👑', xpReward: 300, unlocked: true, unlockedDate: '2026-10-05' },
  { id: 'ach-6', title: 'AI Explorer', description: 'Complete 15 AI & Machine Learning focus modules', icon: '🤖', xpReward: 200, unlocked: false, progress: '11/15' },
  { id: 'ach-7', title: 'Night Owl Scholar', description: 'Complete 5 deep focus sprints after 8:00 PM', icon: '🦉', xpReward: 120, unlocked: false, progress: '3/5' }
];

const INITIAL_ACTIVITY_LOGS = [
  { id: 'act-1', adminName: 'Dr. Vikram Malhotra', action: 'ASSIGN_TASK', targetName: 'Prompt Engineering Practice', details: 'Assigned to Rahul Sharma & Asmitha Patel', timestamp: '2026-10-05T08:30:00.000Z' },
  { id: 'act-2', adminName: 'Dr. Vikram Malhotra', action: 'CREATE_ANNOUNCEMENT', targetName: 'GenAI Workshop', details: 'Broadcasted to Computer Science branch', timestamp: '2026-10-04T12:00:00.000Z' },
  { id: 'act-3', adminName: 'Priya Sen (Super Admin)', action: 'SUSPEND_STUDENT', targetName: 'Devansh Kulkarni', details: 'Account temporarily suspended for policy review', timestamp: '2026-09-28T10:00:00.000Z' },
  { id: 'act-4', adminName: 'Dr. Vikram Malhotra', action: 'ADD_FOCUS_TOPIC', targetName: 'Government Exams', details: 'Added new focus area to system library', timestamp: '2026-09-20T14:15:00.000Z' },
  { id: 'act-5', adminName: 'Dr. Vikram Malhotra', action: 'ADMIN_LOGIN', targetName: 'Admin Dashboard', details: 'Admin logged in from secured session', timestamp: '2026-10-05T18:00:00.000Z' }
];

const INITIAL_DAILY_CHALLENGES = [
  {
    id: 'dch-1',
    title: "Cycle Detection in Linked Lists",
    category: "DSA & Coding",
    icon: "💻",
    difficulty: "Medium",
    question: "Given a singly linked list, which algorithm detects a cycle in O(1) auxiliary space?",
    options: [
      "Floyd's Tortoise and Hare algorithm",
      "Dijkstra's Shortest Path",
      "Depth First Search with visited Set",
      "Kruskal's Minimum Spanning Tree"
    ],
    correctIndex: 0,
    explanation: "Floyd's Cycle Finding algorithm uses two pointers (slow and fast) moving at 1x and 2x speeds, requiring O(1) additional memory.",
    codeSnippet: "def hasCycle(head):\n    slow = fast = head\n    while fast and fast.next:\n        slow = slow.next\n        fast = fast.next.next\n        if slow == fast: return True\n    return False",
    xp: 50,
    coins: 30,
    completedBy: []
  },
  {
    id: 'dch-2',
    title: "Kinematics & Momentum Conservation",
    category: "Physics & Engineering",
    icon: "⚛️",
    difficulty: "Easy",
    question: "In an isolated system without external forces, what happens during an inelastic collision between two objects?",
    options: [
      "Kinetic energy is conserved, momentum is lost",
      "Total momentum is conserved, kinetic energy is NOT conserved",
      "Both momentum and kinetic energy are conserved",
      "Neither momentum nor kinetic energy is conserved"
    ],
    correctIndex: 1,
    explanation: "Momentum is always conserved in isolated collisions. In an inelastic collision, some kinetic energy is converted into heat, sound, or deformation.",
    codeSnippet: "# Conservation Law:\nm1 * u1 + m2 * u2 = (m1 + m2) * v_final",
    xp: 40,
    coins: 25,
    completedBy: []
  },
  {
    id: 'dch-3',
    title: "25-Min Deep Focus Shield Sprint",
    category: "Focus & Discipline",
    icon: "🧘",
    difficulty: "Medium",
    question: "Complete a 25-minute Pomodoro study block with your Privacy Schedule 'Focus Shield' active.",
    options: [
      "Click 'Start Focus Sprint' and maintain undisturbed focus",
      "Open social media notifications",
      "Switch tabs repeatedly",
      "Skip the study session"
    ],
    correctIndex: 0,
    explanation: "Deep work requires uninterrupted concentration. Activating Focus Shield auto-mutes distraction alerts.",
    codeSnippet: "// Focus Shield Active Mode\nfocusShield.lockDown({ dnd: true, duration: 25 });",
    xp: 60,
    coins: 40,
    completedBy: []
  },
  {
    id: 'dch-4',
    title: "Gradient Descent Optimization Rule",
    category: "AI & Mathematics",
    icon: "🧠",
    difficulty: "Hard",
    question: "What does the learning rate hyperparameter (α) control in gradient descent?",
    options: [
      "The step size taken in the direction of the negative gradient",
      "The number of layers in a deep neural network",
      "The batch size for stochastic sampling",
      "The regularization penalty coefficient"
    ],
    correctIndex: 0,
    explanation: "The learning rate scales the gradient step: θ := θ - α * ∇J(θ). A rate too high causes divergence, while too low causes slow convergence.",
    codeSnippet: "# Weight update formula\nw = w - learning_rate * dL_dw\nb = b - learning_rate * dL_db",
    xp: 55,
    coins: 35,
    completedBy: []
  },
  {
    id: 'dch-5',
    title: "Cache Eviction: LRU Architecture",
    category: "System Design",
    icon: "🚀",
    difficulty: "Medium",
    question: "Which data structure combination provides O(1) time complexity for both get() and put() in an LRU Cache?",
    options: [
      "Doubly Linked List + Hash Map",
      "Array + Binary Search Tree",
      "Single Stack + Queue",
      "Min-Heap + Array"
    ],
    correctIndex: 0,
    explanation: "A Hash Map provides O(1) key lookup, while a Doubly Linked List allows O(1) node removal and insertion at the head/tail.",
    codeSnippet: "class LRUCache:\n    def __init__(self, capacity: int):\n        self.map = {}\n        self.list = DoublyLinkedList()",
    xp: 45,
    coins: 30,
    completedBy: []
  }
];

const INITIAL_PRIVACY_SCHEDULE = [
  {
    id: 'ps-101',
    studentId: 'usr-student-1',
    day: 'Today',
    timeSlot: '06:30 AM - 08:00 AM',
    subject: 'Competitive DSA',
    title: 'LeetCode Hard Trees & Dynamic Programming',
    privacyLevel: 'private', // 'private' | 'group' | 'public'
    dndEnabled: true,
    status: 'completed',
    notes: 'Confidential mock interview practice. All notifications muted.'
  },
  {
    id: 'ps-102',
    studentId: 'usr-student-1',
    day: 'Today',
    timeSlot: '10:00 AM - 12:00 PM',
    subject: 'Computer Networks',
    title: 'College Semester Lecture: TCP/IP & Sockets',
    privacyLevel: 'public',
    dndEnabled: false,
    status: 'completed',
    notes: 'Shared on campus study stream with IIT classmates.'
  },
  {
    id: 'ps-103',
    studentId: 'usr-student-1',
    day: 'Today',
    timeSlot: '03:00 PM - 04:30 PM',
    subject: 'Physics & Mechanics',
    title: 'Rotational Dynamics Problem Drill',
    privacyLevel: 'group',
    dndEnabled: false,
    status: 'in-progress',
    notes: 'Study Group Alpha collaborative problem solving.'
  },
  {
    id: 'ps-104',
    studentId: 'usr-student-1',
    day: 'Today',
    timeSlot: '06:30 PM - 07:45 PM',
    subject: 'LIVE Masterclass',
    title: 'LIFORA Live: System Design & Microservices',
    privacyLevel: 'public',
    dndEnabled: true,
    status: 'upcoming',
    notes: 'Interactive session with Master Teacher Dr. Malhotra.'
  },
  {
    id: 'ps-105',
    studentId: 'usr-student-1',
    day: 'Today',
    timeSlot: '09:30 PM - 11:00 PM',
    subject: 'AI & Machine Learning',
    title: 'Multimodal RAG & Vector Embeddings Deep Dive',
    privacyLevel: 'private',
    dndEnabled: true,
    status: 'upcoming',
    notes: 'Incognito late-night deep work sprint. Profile hidden from peers.'
  },
  {
    id: 'ps-106',
    studentId: 'usr-student-1',
    day: 'Tomorrow',
    timeSlot: '07:00 AM - 08:30 AM',
    subject: 'Mathematics',
    title: 'Multivariable Calculus & Partial Derivatives',
    privacyLevel: 'private',
    dndEnabled: true,
    status: 'upcoming',
    notes: 'Quiet revision session with formula cards.'
  },
  {
    id: 'ps-107',
    studentId: 'usr-student-1',
    day: 'Tomorrow',
    timeSlot: '04:00 PM - 06:00 PM',
    subject: 'Coding Projects',
    title: 'Full Stack React & FastAPI Integration',
    privacyLevel: 'group',
    dndEnabled: false,
    status: 'upcoming',
    notes: 'Collaborative sprint with project teammates.'
  }
];

const INITIAL_LIVE_MASTERCLASSES = [
  {
    id: 'mc-1',
    title: 'LIVE Masterclass: Advanced Graph Algorithms & Dijkstra',
    teacher: 'Prof. Arvind Anand',
    teacherCredentials: 'IIT Delhi Alumni · 12+ Yrs Teaching',
    rating: '4.95 ★ (14,200+ ratings)',
    subject: 'Coding & DSA',
    time: 'TODAY 06:30 PM',
    status: 'LIVE',
    attendees: 524,
    tags: ['LIFORA Live', 'Live Hotspot Quiz', 'Interactive Whiteboard'],
    summary: 'Master shortest-path algorithms, priority queue implementations, and real-world network routing problems.'
  },
  {
    id: 'mc-2',
    title: 'Rotational Dynamics & Moment of Inertia Masterclass',
    teacher: 'Dr. Vikram Malhotra',
    teacherCredentials: 'LIFORA Senior Faculty · Ph.D Physics',
    rating: '4.98 ★ (28,500+ ratings)',
    subject: 'Physics',
    time: 'TODAY 08:00 PM',
    status: 'UPCOMING',
    attendees: 890,
    tags: ['Concept Visualizer', 'Doubt Counter', 'Formula Sheet'],
    summary: 'Clear all doubts on torque, angular momentum conservation, and rolling without slipping.'
  },
  {
    id: 'mc-3',
    title: 'Building Production AI Agents with LangChain & Claude',
    teacher: 'Asmitha Patel',
    teacherCredentials: 'AI Research Scholar · Stanford Fellow',
    rating: '4.92 ★ (9,400+ ratings)',
    subject: 'AI & Machine Learning',
    time: 'TOMORROW 05:00 PM',
    status: 'UPCOMING',
    attendees: 670,
    tags: ['Hands-on PyTorch', 'Live Coding', 'Colab GPU'],
    summary: 'From zero to autonomous tool-calling agents with prompt engineering and vector memory.'
  },
  {
    id: 'mc-4',
    title: 'Calculus Super Tricks & 30-Second Integral Shortcuts',
    teacher: 'Shalini Verma',
    teacherCredentials: 'Gold Medalist · 18,000+ Students Mentored',
    rating: '4.94 ★ (19,100+ ratings)',
    subject: 'Mathematics',
    time: 'TOMORROW 07:30 PM',
    status: 'UPCOMING',
    attendees: 1240,
    tags: ['Speed Math', 'Cheat Sheet', 'Rank Booster'],
    summary: 'Crack definite integrals and substitution shortcuts in seconds without lengthy steps.'
  }
];

const INITIAL_FORMULA_CHEATSHEETS = [
  {
    id: 'cs-1',
    subject: 'Mathematics',
    title: 'Calculus, Integrals & Differential Equations',
    icon: '📐',
    color: '#3B82F6',
    formulas: [
      { name: 'Integration by Parts', formula: '∫ u dv = u*v - ∫ v du' },
      { name: "Euler's Formula", formula: 'e^(iθ) = cos(θ) + i*sin(θ)' },
      { name: 'Chain Rule', formula: 'd/dx [f(g(x))] = f\'(g(x)) * g\'(x)' },
      { name: 'Taylor Series Expansion', formula: 'f(x) = ∑ [f^(n)(a) / n!] * (x - a)^n' }
    ],
    tips: 'Memorize standard u-substitutions for rapid evaluation during competitive exams.'
  },
  {
    id: 'cs-2',
    subject: 'Coding & Algorithms',
    title: 'DSA Time Complexities & Master Theorem',
    icon: '💻',
    color: '#10B981',
    formulas: [
      { name: 'Binary Search', formula: 'Time: O(log N) | Space: O(1)' },
      { name: 'Merge Sort', formula: 'Time: O(N log N) | Space: O(N)' },
      { name: 'Dijkstra (with Heap)', formula: 'Time: O((V + E) log V)' },
      { name: 'Master Theorem', formula: 'T(n) = a*T(n/b) + f(n)' }
    ],
    tips: 'Use Two Pointers when working on sorted arrays to reduce O(N^2) loops to O(N).'
  },
  {
    id: 'cs-3',
    subject: 'Physics',
    title: 'Mechanics, Momentum & Thermodynamics',
    icon: '⚛️',
    color: '#F59E0B',
    formulas: [
      { name: 'Angular Momentum', formula: 'L = I * ω = r × p' },
      { name: 'Kinetic Energy (Rotation)', formula: 'K_rot = 0.5 * I * ω²' },
      { name: 'First Law of Thermodynamics', formula: 'ΔU = Q - W' },
      { name: 'Work-Energy Theorem', formula: 'W_net = ΔK = 0.5*m*(v2² - v1²)' }
    ],
    tips: 'Always check conservation of angular momentum about the instantaneous axis of rotation.'
  },
  {
    id: 'cs-4',
    subject: 'AI & Data Science',
    title: 'Machine Learning Loss Functions & Metrics',
    icon: '🧠',
    color: '#8B5CF6',
    formulas: [
      { name: 'Binary Cross-Entropy', formula: 'L = - [y*log(p) + (1-y)*log(1-p)]' },
      { name: 'Softmax Probability', formula: 'P(y=i) = e^(z_i) / ∑ e^(z_j)' },
      { name: 'F1 Score', formula: 'F1 = 2 * (Precision * Recall) / (Precision + Recall)' },
      { name: 'L2 Regularization (Ridge)', formula: 'Loss_total = Loss_0 + λ * ∑ w_i²' }
    ],
    tips: 'Use Cosine Similarity over Euclidean distance when comparing normalized text embeddings.'
  }
];

class DataService {
  constructor() {
    this.init();
  }

  init() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        this.data = {
          students: INITIAL_STUDENTS,
          admins: INITIAL_ADMINS,
          tasks: INITIAL_TASKS,
          focusTopics: DEFAULT_FOCUS_TOPICS,
          announcements: INITIAL_ANNOUNCEMENTS,
          notifications: INITIAL_NOTIFICATIONS,
          focusSessions: INITIAL_FOCUS_SESSIONS,
          achievements: INITIAL_ACHIEVEMENTS,
          activityLogs: INITIAL_ACTIVITY_LOGS,
          dailyChallenges: INITIAL_DAILY_CHALLENGES,
          privacySchedule: INITIAL_PRIVACY_SCHEDULE,
          liveMasterclasses: INITIAL_LIVE_MASTERCLASSES,
          formulaCheatsheets: INITIAL_FORMULA_CHEATSHEETS,
          focusShieldState: { active: false, activatedAt: null, durationMins: 25, mutedCount: 0 }
        };
        this.save();
      } else {
        this.data = JSON.parse(saved);
        // Ensure structure integrity
        if (!this.data.students) this.data.students = INITIAL_STUDENTS;
        if (!this.data.admins) this.data.admins = INITIAL_ADMINS;
        if (!this.data.tasks) this.data.tasks = INITIAL_TASKS;
        if (!this.data.focusTopics) this.data.focusTopics = DEFAULT_FOCUS_TOPICS;
        if (!this.data.announcements) this.data.announcements = INITIAL_ANNOUNCEMENTS;
        if (!this.data.notifications) this.data.notifications = INITIAL_NOTIFICATIONS;
        if (!this.data.focusSessions) this.data.focusSessions = INITIAL_FOCUS_SESSIONS;
        if (!this.data.achievements) this.data.achievements = INITIAL_ACHIEVEMENTS;
        if (!this.data.activityLogs) this.data.activityLogs = INITIAL_ACTIVITY_LOGS;
        if (!this.data.dailyChallenges) this.data.dailyChallenges = INITIAL_DAILY_CHALLENGES;
        if (!this.data.privacySchedule) this.data.privacySchedule = INITIAL_PRIVACY_SCHEDULE;
        if (!this.data.liveMasterclasses) this.data.liveMasterclasses = INITIAL_LIVE_MASTERCLASSES;
        if (!this.data.formulaCheatsheets) this.data.formulaCheatsheets = INITIAL_FORMULA_CHEATSHEETS;
        if (!this.data.focusShieldState) this.data.focusShieldState = { active: false, activatedAt: null, durationMins: 25, mutedCount: 0 };
      }
    } catch (e) {
      this.data = {
        students: INITIAL_STUDENTS,
        admins: INITIAL_ADMINS,
        tasks: INITIAL_TASKS,
        focusTopics: DEFAULT_FOCUS_TOPICS,
        announcements: INITIAL_ANNOUNCEMENTS,
        notifications: INITIAL_NOTIFICATIONS,
        focusSessions: INITIAL_FOCUS_SESSIONS,
        achievements: INITIAL_ACHIEVEMENTS,
        activityLogs: INITIAL_ACTIVITY_LOGS,
        dailyChallenges: INITIAL_DAILY_CHALLENGES,
        privacySchedule: INITIAL_PRIVACY_SCHEDULE,
        liveMasterclasses: INITIAL_LIVE_MASTERCLASSES,
        formulaCheatsheets: INITIAL_FORMULA_CHEATSHEETS,
        focusShieldState: { active: false, activatedAt: null, durationMins: 25, mutedCount: 0 }
      };
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (_) {}
  }

  // --- PASSWORD HASHING & RESET HELPERS ---
  _generateSalt() {
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    }
    return `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 18)}`;
  }

  _legacyHash(input) {
    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    for (let i = 0; i < input.length; i += 1) {
      const ch = input.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }

  _hashWithSalt(password, salt) {
    return `sh1$${salt}$${this._legacyHash(`${salt}:${password}`)}`;
  }

  async hashPasswordSecure(password) {
    const salt = this._generateSalt();
    if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
      const data = new TextEncoder().encode(`${salt}:${password}`);
      const digest = await crypto.subtle.digest('SHA-256', data);
      const hex = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
      return `sha256$${salt}$${hex}`;
    }
    return this._hashWithSalt(password, salt);
  }

  _verifyPasswordSync(account, plainPassword) {
    if (!account || !plainPassword) return false;
    if (account.passwordHash && account.passwordHash.startsWith('sh1$')) {
      const parts = account.passwordHash.split('$');
      const salt = parts[1];
      return this._hashWithSalt(plainPassword, salt) === account.passwordHash;
    }
    return account.password === plainPassword;
  }

  async verifyPasswordAsync(account, plainPassword) {
    if (!account || !plainPassword) return false;
    if (account.passwordHash && account.passwordHash.startsWith('sha256$')) {
      const [, salt] = account.passwordHash.split('$');
      if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
        const data = new TextEncoder().encode(`${salt}:${plainPassword}`);
        const digest = await crypto.subtle.digest('SHA-256', data);
        const hex = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
        return `sha256$${salt}$${hex}` === account.passwordHash;
      }
      return false;
    }
    return this._verifyPasswordSync(account, plainPassword);
  }

  // --- AUTHENTICATION & USERS ---
  authenticate(email, password) {
    const trimmedEmail = (email || '').trim().toLowerCase();
    if (!trimmedEmail || !password) {
      return { success: false, error: 'Please enter both your email and password.' };
    }

    // Check admins
    const admin = this.data.admins.find(a => (a.email || '').toLowerCase() === trimmedEmail);
    if (admin) {
      if (!this._verifyPasswordSync(admin, password)) {
        return { success: false, error: 'Incorrect password. Please try again or use Forgot Password.' };
      }
      if (admin.status === 'suspended') {
        return { success: false, error: 'Your admin account has been suspended.' };
      }
      if (!admin.passwordHash) {
        const salt = this._generateSalt();
        admin.passwordHash = this._hashWithSalt(password, salt);
        delete admin.password;
      }
      admin.lastLogin = new Date().toISOString();
      this.logActivity(admin.name, 'ADMIN_LOGIN', 'Admin Dashboard', 'Admin logged in');
      this.save();
      const safeUser = { ...admin };
      delete safeUser.password;
      delete safeUser.passwordHash;
      return {
        success: true,
        user: safeUser,
        role: 'admin',
        token: `lf_session_${admin.id}_${Date.now()}`
      };
    }

    // Check students
    const student = this.data.students.find(s => (s.email || '').toLowerCase() === trimmedEmail);
    if (student) {
      if (!this._verifyPasswordSync(student, password)) {
        return { success: false, error: 'Incorrect password. Please try again or use Forgot Password.' };
      }
      if (student.status === 'suspended') {
        return { success: false, error: 'Your student account has been suspended by an administrator. Please contact academic support.' };
      }
      if (!student.passwordHash) {
        const salt = this._generateSalt();
        student.passwordHash = this._hashWithSalt(password, salt);
        delete student.password;
      }
      student.lastLogin = new Date().toISOString();
      this.save();
      const safeUser = { ...student };
      delete safeUser.password;
      delete safeUser.passwordHash;
      return {
        success: true,
        user: safeUser,
        role: 'student',
        token: `lf_session_${student.id}_${Date.now()}`
      };
    }

    return { success: false, error: 'No account found with that email. Please create an account first.' };
  }

  accountExists(email) {
    const trimmed = (email || '').trim().toLowerCase();
    return Boolean(
      this.data.students.find(s => (s.email || '').toLowerCase() === trimmed) ||
      this.data.admins.find(a => (a.email || '').toLowerCase() === trimmed)
    );
  }

  requestPasswordReset(email) {
    const trimmed = (email || '').trim().toLowerCase();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return { success: false, error: 'Please enter a valid email address.' };
    }
    const user =
      this.data.students.find(s => (s.email || '').toLowerCase() === trimmed) ||
      this.data.admins.find(a => (a.email || '').toLowerCase() === trimmed);

    if (!user) {
      return { success: false, error: 'No registered account found for this email address.' };
    }

    const token = `rst_${this._generateSalt().slice(0, 16)}`;
    if (!Array.isArray(this.data.passwordResets)) {
      this.data.passwordResets = [];
    }
    this.data.passwordResets = this.data.passwordResets.filter(r => r.email !== trimmed);
    this.data.passwordResets.push({
      email: trimmed,
      token,
      expiresAt: Date.now() + 15 * 60 * 1000,
    });
    this.save();
    return {
      success: true,
      email: trimmed,
      token,
      message: `Password reset link generated for ${trimmed}. Create your new password below.`
    };
  }

  resetPassword(token, newPassword) {
    if (!token || !newPassword || newPassword.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters long.' };
    }
    if (!Array.isArray(this.data.passwordResets)) {
      return { success: false, error: 'Reset link is invalid or expired. Please request a new one.' };
    }
    const record = this.data.passwordResets.find(r => r.token === token);
    if (!record || Date.now() > record.expiresAt) {
      return { success: false, error: 'Reset link has expired. Please request a new one.' };
    }

    const user =
      this.data.students.find(s => (s.email || '').toLowerCase() === record.email) ||
      this.data.admins.find(a => (a.email || '').toLowerCase() === record.email);

    if (!user) {
      return { success: false, error: 'Account could not be found.' };
    }

    const salt = this._generateSalt();
    user.passwordHash = this._hashWithSalt(newPassword, salt);
    delete user.password;
    this.data.passwordResets = this.data.passwordResets.filter(r => r.token !== token);
    this.save();
    return { success: true, email: record.email, message: 'Password updated successfully. You can now log in with your new password.' };
  }

  registerStudent(payload) {
    const trimmedEmail = (payload.email || '').trim().toLowerCase();
    const existing = this.data.students.find(s => (s.email || '').toLowerCase() === trimmedEmail) ||
                     this.data.admins.find(a => (a.email || '').toLowerCase() === trimmedEmail);
    if (existing) {
      return {
        success: false,
        code: 'ACCOUNT_EXISTS',
        email: trimmedEmail,
        error: 'An account with this email already exists. Redirecting you to Login.'
      };
    }

    const salt = this._generateSalt();
    const newStudent = {
      id: `usr-student-${Date.now()}`,
      name: payload.name || 'New Learner',
      email: trimmedEmail,
      passwordHash: this._hashWithSalt(payload.password || '', salt),
      role: 'student',
      status: 'active',
      college: payload.college || '',
      branch: payload.branch || '',
      year: payload.year || '',
      skills: payload.skills || [],
      focusTopics: payload.focusTopics || [],
      profileImage: payload.profileImage || '',
      avatarInitials: (payload.name || 'LM').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase(),
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      tasksCompleted: 0,
      focusTimeMinutes: 0,
      streak: 0,
      growthScore: 0,
      dailyCompletion: 0,
      xp: 0,
      level: 1,
      mainGoal: payload.mainGoal || ''
    };

    this.data.students.unshift(newStudent);
    this.logActivity('System', 'STUDENT_REGISTER', newStudent.name, `New student registered: ${newStudent.email}`);
    this.save();
    const safeUser = { ...newStudent };
    delete safeUser.passwordHash;
    return { success: true, user: safeUser, role: 'student', token: `lf_session_${newStudent.id}_${Date.now()}` };
  }

  registerAdmin(payload) {
    const trimmedEmail = (payload.email || '').trim().toLowerCase();
    const existing = this.data.admins.find(a => (a.email || '').toLowerCase() === trimmedEmail) ||
                     this.data.students.find(s => (s.email || '').toLowerCase() === trimmedEmail);
    if (existing) {
      return {
        success: false,
        code: 'ACCOUNT_EXISTS',
        email: trimmedEmail,
        error: 'An account with this email already exists. Please switch to Admin Login.'
      };
    }

    const salt = this._generateSalt();
    const displayName = (payload.name || '').trim() || 'Admin User';
    const newAdmin = {
      id: `usr-admin-${Date.now()}`,
      name: displayName,
      email: trimmedEmail,
      passwordHash: this._hashWithSalt(payload.password || '', salt),
      role: 'admin',
      adminLevel: 'ADMIN',
      status: 'active',
      department: (payload.department || '').trim() || 'Academics & Operations',
      avatarInitials: displayName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase(),
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString()
    };

    this.data.admins.unshift(newAdmin);
    this.logActivity(displayName, 'ADMIN_REGISTER', displayName, `New admin account created: ${newAdmin.email}`);
    this.save();
    const safeUser = { ...newAdmin };
    delete safeUser.passwordHash;
    return { success: true, user: safeUser, role: 'admin', token: `lf_session_${newAdmin.id}_${Date.now()}` };
  }

  getStudentById(id) {
    return this.data.students.find(s => s.id === id);
  }

  updateStudentProfile(id, updates) {
    const student = this.data.students.find(s => s.id === id);
    if (!student) return { success: false, error: 'Student not found' };
    
    Object.assign(student, updates);
    this.save();
    return { success: true, user: { ...student } };
  }

  // --- ADMIN: STUDENT MANAGEMENT ---
  getStudentsList({ search = '', branch = 'all', year = 'all', status = 'all', college = 'all', page = 1, limit = 10 } = {}) {
    let filtered = [...this.data.students];

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(s =>
        (s.name || '').toLowerCase().includes(q) ||
        (s.email || '').toLowerCase().includes(q) ||
        (s.college || '').toLowerCase().includes(q) ||
        (s.branch || '').toLowerCase().includes(q) ||
        (s.skills || []).some(sk => sk.toLowerCase().includes(q))
      );
    }

    if (branch !== 'all') {
      filtered = filtered.filter(s => s.branch === branch);
    }

    if (year !== 'all') {
      filtered = filtered.filter(s => s.year === year);
    }

    if (status !== 'all') {
      filtered = filtered.filter(s => s.status === status);
    }

    if (college !== 'all') {
      filtered = filtered.filter(s => s.college === college);
    }

    const total = filtered.length;
    const startIndex = (page - 1) * limit;
    const paginated = filtered.slice(startIndex, startIndex + limit);

    return {
      students: paginated,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1
      }
    };
  }

  toggleStudentStatus(id, adminName = 'Admin') {
    const student = this.data.students.find(s => s.id === id);
    if (!student) return { success: false, error: 'Student not found' };

    const oldStatus = student.status;
    student.status = oldStatus === 'active' ? 'suspended' : 'active';
    
    this.logActivity(
      adminName,
      student.status === 'suspended' ? 'SUSPEND_STUDENT' : 'ACTIVATE_STUDENT',
      student.name,
      `Changed status from ${oldStatus} to ${student.status}`
    );
    this.save();
    return { success: true, student, message: `Student status updated to ${student.status}` };
  }

  // --- TASKS & TASK MANAGEMENT ---
  getTasksForStudent(studentId) {
    return this.data.tasks.filter(t => t.studentId === studentId);
  }

  getAllTasks() {
    return this.data.tasks;
  }

  createStudentTask(studentId, taskData) {
    const newTask = {
      id: `tsk-${Date.now()}`,
      studentId,
      title: taskData.title,
      category: taskData.category || 'Education',
      priority: taskData.priority || 'Medium',
      dueTime: taskData.dueTime || '06:00 PM',
      dueDate: taskData.dueDate || new Date().toISOString().split('T')[0],
      duration: taskData.duration || '30 min',
      status: taskData.status || 'Pending',
      xp: taskData.xp || 30,
      assignedBy: taskData.assignedBy || 'Self',
      createdAt: new Date().toISOString()
    };

    this.data.tasks.unshift(newTask);

    // Create persistent reminder notification for incomplete task
    this.createNotification({
      userId: studentId,
      type: 'TASK_REMINDER',
      title: `Upcoming Task: ${newTask.title}`,
      message: `Scheduled for ${newTask.dueTime} today. Complete it to earn ${newTask.xp} XP!`,
      persistent: true,
      relatedTaskId: newTask.id
    });

    this.save();
    return { success: true, task: newTask };
  }

  toggleTaskCompletion(taskId, studentId) {
    const task = this.data.tasks.find(t => t.id === taskId);
    if (!task) return { success: false, error: 'Task not found' };

    const wasCompleted = task.status === 'Completed';
    task.status = wasCompleted ? 'Pending' : 'Completed';

    const student = this.data.students.find(s => s.id === (studentId || task.studentId));
    if (student) {
      if (!wasCompleted) {
        student.tasksCompleted = (student.tasksCompleted || 0) + 1;
        student.xp = (student.xp || 0) + (task.xp || 35);
        student.dailyCompletion = Math.min(100, (student.dailyCompletion || 0) + 15);
      } else {
        student.tasksCompleted = Math.max(0, (student.tasksCompleted || 0) - 1);
        student.xp = Math.max(0, (student.xp || 0) - (task.xp || 35));
        student.dailyCompletion = Math.max(0, (student.dailyCompletion || 0) - 15);
      }
    }

    // Dismiss or resolve persistent notification for this task
    if (task.status === 'Completed') {
      this.data.notifications.forEach(n => {
        if (n.relatedTaskId === taskId) {
          n.read = true;
          n.persistent = false;
        }
      });
    }

    this.save();
    return { success: true, task, wasCompleted: !wasCompleted };
  }

  adminAssignTask({ title, category, priority, dueTime, dueDate, duration, xp, targetType, targetIds, branch, year, adminName = 'Admin' }) {
    let targetStudents = [];

    if (targetType === 'ALL') {
      targetStudents = this.data.students.filter(s => s.status === 'active');
    } else if (targetType === 'BRANCH' && branch) {
      targetStudents = this.data.students.filter(s => s.status === 'active' && s.branch === branch);
    } else if (targetType === 'YEAR' && year) {
      targetStudents = this.data.students.filter(s => s.status === 'active' && s.year === year);
    } else if (Array.isArray(targetIds) && targetIds.length > 0) {
      targetStudents = this.data.students.filter(s => targetIds.includes(s.id));
    }

    if (targetStudents.length === 0) {
      return { success: false, error: 'No matching active students found for this assignment.' };
    }

    const createdTasks = [];

    targetStudents.forEach(student => {
      const task = {
        id: `tsk-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        studentId: student.id,
        title,
        category: category || 'Education',
        priority: priority || 'Medium',
        dueTime: dueTime || '05:00 PM',
        dueDate: dueDate || new Date().toISOString().split('T')[0],
        duration: duration || '45 min',
        status: 'Pending',
        xp: xp || 40,
        assignedBy: `${adminName} (Admin)`,
        createdAt: new Date().toISOString()
      };
      this.data.tasks.unshift(task);
      createdTasks.push(task);

      // Create persistent notification for student
      this.createNotification({
        userId: student.id,
        type: 'TASK_ASSIGNED',
        title: `Admin Assigned: ${title}`,
        message: `${adminName} assigned task "${title}" in ${category || 'Education'}. Due: ${dueDate} ${dueTime}.`,
        persistent: true,
        relatedTaskId: task.id
      });
    });

    this.logActivity(
      adminName,
      'ASSIGN_TASK',
      title,
      `Assigned "${title}" to ${targetStudents.length} student(s) (${targetType})`
    );

    this.save();
    return { success: true, count: targetStudents.length, tasks: createdTasks };
  }

  deleteTask(taskId, adminName = 'Admin') {
    const index = this.data.tasks.findIndex(t => t.id === taskId);
    if (index === -1) return { success: false, error: 'Task not found' };

    const task = this.data.tasks[index];
    this.data.tasks.splice(index, 1);
    this.logActivity(adminName, 'DELETE_TASK', task.title, `Deleted task for student ID: ${task.studentId}`);
    this.save();
    return { success: true };
  }

  // --- FOCUS TOPICS ---
  getFocusTopics() {
    return this.data.focusTopics;
  }

  getActiveFocusTopics() {
    return this.data.focusTopics.filter(t => t.status === 'ACTIVE');
  }

  addFocusTopic({ name, description, icon }, adminName = 'Admin') {
    if (!name) return { success: false, error: 'Topic name is required' };
    
    const existing = this.data.focusTopics.find(t => t.name.toLowerCase() === name.toLowerCase());
    if (existing) return { success: false, error: 'A focus topic with this name already exists.' };

    const newTopic = {
      id: `ft-${Date.now()}`,
      name,
      description: description || 'Focus area for student skill acquisition',
      icon: icon || '🎯',
      status: 'ACTIVE',
      createdAt: new Date().toISOString().split('T')[0]
    };

    this.data.focusTopics.push(newTopic);
    this.logActivity(adminName, 'ADD_FOCUS_TOPIC', name, `Added topic "${name}" with icon ${icon}`);
    this.save();
    return { success: true, topic: newTopic };
  }

  updateFocusTopic(id, updates, adminName = 'Admin') {
    const topic = this.data.focusTopics.find(t => t.id === id);
    if (!topic) return { success: false, error: 'Topic not found' };

    Object.assign(topic, updates);
    this.logActivity(adminName, 'UPDATE_FOCUS_TOPIC', topic.name, `Updated focus topic attributes`);
    this.save();
    return { success: true, topic };
  }

  toggleFocusTopicStatus(id, adminName = 'Admin') {
    const topic = this.data.focusTopics.find(t => t.id === id);
    if (!topic) return { success: false, error: 'Topic not found' };

    topic.status = topic.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    this.logActivity(adminName, 'TOGGLE_FOCUS_TOPIC', topic.name, `Set status to ${topic.status}`);
    this.save();
    return { success: true, topic };
  }

  deleteFocusTopic(id, adminName = 'Admin') {
    const index = this.data.focusTopics.findIndex(t => t.id === id);
    if (index === -1) return { success: false, error: 'Topic not found' };

    const topic = this.data.focusTopics[index];
    this.data.focusTopics.splice(index, 1);
    this.logActivity(adminName, 'DELETE_FOCUS_TOPIC', topic.name, `Deleted focus topic`);
    this.save();
    return { success: true };
  }

  // --- ANNOUNCEMENTS ---
  getAnnouncements(userRole = 'student', studentBranch = '', studentYear = '') {
    if (userRole === 'admin') return this.data.announcements;

    // Filter announcements visible to this student
    return this.data.announcements.filter(a => {
      if (a.targetAudience === 'ALL') return true;
      if (a.targetAudience.startsWith('BRANCH:') && studentBranch) {
        return a.targetAudience === `BRANCH:${studentBranch}`;
      }
      if (a.targetAudience.startsWith('YEAR:') && studentYear) {
        return a.targetAudience === `YEAR:${studentYear}`;
      }
      return true;
    });
  }

  createAnnouncement({ title, message, category, priority, targetAudience, expiryDate, adminName = 'Dr. Vikram Malhotra' }) {
    if (!title || !message) return { success: false, error: 'Title and message are required' };

    const newAnnouncement = {
      id: `ann-${Date.now()}`,
      title,
      message,
      category: category || 'General',
      priority: priority || 'Normal',
      targetAudience: targetAudience || 'ALL',
      publishDate: new Date().toISOString().split('T')[0],
      expiryDate: expiryDate || '2026-12-31',
      authorName: adminName,
      authorRole: 'Admin'
    };

    this.data.announcements.unshift(newAnnouncement);

    // Create notifications for all relevant students
    const targetStudents = this.data.students.filter(s => {
      if (s.status !== 'active') return false;
      if (targetAudience === 'ALL') return true;
      if (targetAudience.startsWith('BRANCH:')) return s.branch === targetAudience.replace('BRANCH:', '');
      if (targetAudience.startsWith('YEAR:')) return s.year === targetAudience.replace('YEAR:', '');
      return true;
    });

    targetStudents.forEach(student => {
      this.createNotification({
        userId: student.id,
        type: 'ANNOUNCEMENT',
        title: `📢 Announcement: ${title}`,
        message: message.slice(0, 120) + (message.length > 120 ? '...' : ''),
        persistent: false
      });
    });

    this.logActivity(adminName, 'CREATE_ANNOUNCEMENT', title, `Broadcasted announcement (${targetAudience})`);
    this.save();
    return { success: true, announcement: newAnnouncement };
  }

  deleteAnnouncement(id, adminName = 'Admin') {
    const index = this.data.announcements.findIndex(a => a.id === id);
    if (index === -1) return { success: false, error: 'Announcement not found' };

    const ann = this.data.announcements[index];
    this.data.announcements.splice(index, 1);
    this.logActivity(adminName, 'DELETE_ANNOUNCEMENT', ann.title, 'Deleted announcement');
    this.save();
    return { success: true };
  }

  // --- NOTIFICATIONS ---
  getNotificationsForUser(userId) {
    return this.data.notifications.filter(n => n.userId === userId);
  }

  createNotification({ userId, type, title, message, persistent = false, relatedTaskId = null }) {
    const newNotif = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      userId,
      type: type || 'SYSTEM',
      title,
      message,
      read: false,
      persistent,
      relatedTaskId,
      createdAt: new Date().toISOString()
    };
    this.data.notifications.unshift(newNotif);
    this.save();
    return newNotif;
  }

  markNotificationAsRead(id) {
    const notif = this.data.notifications.find(n => n.id === id);
    if (notif) {
      notif.read = true;
      this.save();
    }
  }

  markAllNotificationsRead(userId) {
    this.data.notifications.forEach(n => {
      if (n.userId === userId) n.read = true;
    });
    this.save();
  }

  // --- FOCUS SESSIONS ---
  logFocusSession({ studentId, topic, durationMinutes, notes, completed = true }) {
    const newSession = {
      id: `fs-${Date.now()}`,
      studentId,
      topic: topic || 'General Focus',
      durationMinutes: durationMinutes || 25,
      completed,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      notes: notes || 'Completed Pomodoro session.',
      createdAt: new Date().toISOString()
    };

    this.data.focusSessions.unshift(newSession);

    const student = this.data.students.find(s => s.id === studentId);
    if (student) {
      student.focusTimeMinutes = (student.focusTimeMinutes || 0) + durationMinutes;
      student.xp = (student.xp || 0) + Math.round(durationMinutes * 1.5);
    }

    this.save();
    return { success: true, session: newSession };
  }

  getFocusSessionsForStudent(studentId) {
    return this.data.focusSessions.filter(fs => fs.studentId === studentId);
  }

  // --- ACHIEVEMENTS ---
  getAchievements() {
    return this.data.achievements;
  }

  // --- ADMIN OVERVIEW & ANALYTICS ---
  getAdminOverview() {
    const totalStudents = this.data.students.length;
    const activeStudents = this.data.students.filter(s => s.status === 'active').length;
    const inactiveStudents = this.data.students.filter(s => s.status === 'suspended').length;
    const tasksCompleted = this.data.tasks.filter(t => t.status === 'Completed').length;
    const pendingTasks = this.data.tasks.filter(t => t.status === 'Pending' || t.status === 'In Progress').length;
    
    const totalFocusMinutes = this.data.focusSessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
    const avgFocusTime = this.data.focusSessions.length ? Math.round(totalFocusMinutes / this.data.focusSessions.length) : 42;

    const activeStreaks = this.data.students.filter(s => (s.streak || 0) > 0).length;

    return {
      totalStudents,
      activeStudents,
      inactiveStudents,
      tasksCompleted,
      pendingTasks,
      avgFocusTime: `${avgFocusTime} min`,
      activeStreaks
    };
  }

  getAnalyticsData(timeframe = '30d') {
    return {
      timeframe,
      dailyActiveStudents: [
        { day: 'Mon', count: 18 },
        { day: 'Tue', count: 24 },
        { day: 'Wed', count: 22 },
        { day: 'Thu', count: 28 },
        { day: 'Fri', count: 32 },
        { day: 'Sat', count: 35 },
        { day: 'Sun', count: 30 }
      ],
      weeklyActiveStudents: [
        { week: 'W1', count: 68 },
        { week: 'W2', count: 74 },
        { week: 'W3', count: 82 },
        { week: 'W4', count: 91 }
      ],
      taskCompletionRate: 78.5,
      avgFocusTimeMinutes: 44,
      overdueTaskPercentage: 7.8,
      popularFocusTopics: [
        { name: 'AI & Machine Learning', count: 48, percentage: 32 },
        { name: 'Coding', count: 42, percentage: 28 },
        { name: 'Education', count: 28, percentage: 18 },
        { name: 'Career', count: 18, percentage: 12 },
        { name: 'Projects', count: 14, percentage: 10 }
      ],
      studentEngagementScore: 86,
      weeklyActivityHeatmap: [
        { hour: 'Morning (8-12)', activity: 84 },
        { hour: 'Afternoon (12-5)', activity: 62 },
        { hour: 'Evening (5-9)', activity: 95 },
        { hour: 'Night (9-12)', activity: 71 }
      ]
    };
  }

  // --- REPORTS ---
  generateReportData(reportType) {
    if (reportType === 'student_activity') {
      return this.data.students.map(s => ({
        ID: s.id,
        Name: s.name,
        Email: s.email,
        College: s.college,
        Branch: s.branch,
        Year: s.year,
        Status: s.status,
        Streak: `${s.streak} days`,
        TasksCompleted: s.tasksCompleted,
        FocusMinutes: s.focusTimeMinutes,
        GrowthScore: s.growthScore
      }));
    }

    if (reportType === 'task_completion') {
      return this.data.tasks.map(t => {
        const student = this.data.students.find(s => s.id === t.studentId);
        return {
          TaskID: t.id,
          Title: t.title,
          StudentName: student ? student.name : 'Unknown',
          Category: t.category,
          Priority: t.priority,
          Status: t.status,
          DueDate: `${t.dueDate} ${t.dueTime}`,
          XPReward: t.xp,
          AssignedBy: t.assignedBy
        };
      });
    }

    if (reportType === 'focus_sessions') {
      return this.data.focusSessions.map(f => {
        const student = this.data.students.find(s => s.id === f.studentId);
        return {
          SessionID: f.id,
          StudentName: student ? student.name : 'Unknown',
          Topic: f.topic,
          DurationMinutes: f.durationMinutes,
          Date: f.date,
          Time: f.time,
          Completed: f.completed ? 'YES' : 'NO',
          Notes: f.notes
        };
      });
    }

    // Engagement
    return this.data.students.map(s => ({
      Name: s.name,
      College: s.college,
      XP: s.xp,
      Level: s.level,
      DailyProgress: `${s.dailyCompletion}%`,
      ActiveFocusAreas: (s.focusTopics || []).join(', ')
    }));
  }

  exportReportToCSV(reportType) {
    const records = this.generateReportData(reportType);
    if (!records || records.length === 0) return '';

    const headers = Object.keys(records[0]);
    const csvRows = [];
    csvRows.push(headers.join(','));

    for (const row of records) {
      const values = headers.map(header => {
        const escaped = ('' + (row[header] ?? '')).replace(/"/g, '""');
        return `"${escaped}"`;
      });
      csvRows.push(values.join(','));
    }

    return csvRows.join('\n');
  }

  // --- ACTIVITY LOGS ---
  getActivityLogs() {
    return this.data.activityLogs;
  }

  logActivity(adminName, action, targetName, details) {
    const log = {
      id: `act-${Date.now()}`,
      adminName: adminName || 'Admin',
      action,
      targetName: targetName || '',
      details: details || '',
      timestamp: new Date().toISOString()
    };
    this.data.activityLogs.unshift(log);
    if (this.data.activityLogs.length > 100) this.data.activityLogs.pop();
    this.save();
    return log;
  }

  // ════════════════════════════════════════════════════════════════
  // ── DAILY CHALLENGES METHODS ────────────────────────────────────
  // ════════════════════════════════════════════════════════════════
  getDailyChallenges(studentId) {
    if (!this.data.dailyChallenges) this.data.dailyChallenges = INITIAL_DAILY_CHALLENGES;
    return this.data.dailyChallenges.map(ch => ({
      ...ch,
      isCompleted: studentId ? (ch.completedBy || []).includes(studentId) : false
    }));
  }

  completeDailyChallenge(challengeId, studentId, isCorrect = true) {
    if (!this.data.dailyChallenges) this.data.dailyChallenges = INITIAL_DAILY_CHALLENGES;
    const challenge = this.data.dailyChallenges.find(c => c.id === challengeId);
    if (!challenge) return { success: false, error: 'Challenge not found' };

    if (!challenge.completedBy) challenge.completedBy = [];
    if (!challenge.completedBy.includes(studentId)) {
      challenge.completedBy.push(studentId);

      // Award XP & Coins to student
      const student = this.getStudentById(studentId);
      if (student) {
        student.xp = (student.xp || 0) + (challenge.xp || 40);
        student.coins = (student.coins || 150) + (challenge.coins || 25);
        student.streak = (student.streak || 0) + 1;
        this.updateStudentProfile(studentId, {
          xp: student.xp,
          coins: student.coins,
          streak: student.streak
        });
      }

      this.addNotification({
        userId: studentId,
        type: 'CHALLENGE_SOLVED',
        title: 'Daily Challenge Solved! 🏆',
        message: `You earned +${challenge.xp} XP and +${challenge.coins} Lifora Coins for solving "${challenge.title}"!`
      });

      this.save();
    }

    return { success: true, challenge };
  }

  addDailyChallenge(challengeData) {
    if (!this.data.dailyChallenges) this.data.dailyChallenges = INITIAL_DAILY_CHALLENGES;
    const newChallenge = {
      id: `dch-${Date.now()}`,
      title: challengeData.title || 'Untitled Challenge',
      category: challengeData.category || 'DSA & Coding',
      icon: challengeData.icon || '💻',
      difficulty: challengeData.difficulty || 'Medium',
      question: challengeData.question || '',
      options: challengeData.options || ['Option A', 'Option B', 'Option C', 'Option D'],
      correctIndex: Number(challengeData.correctIndex || 0),
      explanation: challengeData.explanation || 'Correct solution.',
      codeSnippet: challengeData.codeSnippet || '',
      xp: Number(challengeData.xp || 50),
      coins: Number(challengeData.coins || 30),
      completedBy: []
    };
    this.data.dailyChallenges.unshift(newChallenge);
    this.save();
    return newChallenge;
  }

  deleteDailyChallenge(challengeId) {
    if (!this.data.dailyChallenges) return false;
    this.data.dailyChallenges = this.data.dailyChallenges.filter(c => c.id !== challengeId);
    this.save();
    return true;
  }

  // ════════════════════════════════════════════════════════════════
  // ── PRIVACY SCHEDULE & FOCUS SHIELD METHODS ─────────────────────
  // ════════════════════════════════════════════════════════════════
  getPrivacySchedule(studentId) {
    if (!this.data.privacySchedule) this.data.privacySchedule = INITIAL_PRIVACY_SCHEDULE;
    if (studentId) {
      return this.data.privacySchedule.filter(s => s.studentId === studentId);
    }
    return this.data.privacySchedule;
  }

  toggleSlotPrivacy(slotId, studentId, newLevel) {
    if (!this.data.privacySchedule) this.data.privacySchedule = INITIAL_PRIVACY_SCHEDULE;
    const slot = this.data.privacySchedule.find(s => s.id === slotId && s.studentId === studentId);
    if (!slot) return { success: false, error: 'Schedule slot not found' };

    slot.privacyLevel = newLevel || (slot.privacyLevel === 'private' ? 'public' : 'private');
    this.save();
    return { success: true, slot };
  }

  addScheduleSlot(slotData, studentId) {
    if (!this.data.privacySchedule) this.data.privacySchedule = INITIAL_PRIVACY_SCHEDULE;
    const newSlot = {
      id: `ps-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      studentId: studentId || 'usr-student-1',
      day: slotData.day || 'Today',
      date: slotData.date || '',
      startTime: slotData.startTime || '',
      endTime: slotData.endTime || '',
      durationMinutes: Number(slotData.durationMinutes || 25),
      startTimestamp: slotData.startTimestamp ? Number(slotData.startTimestamp) : null,
      endTimestamp: slotData.endTimestamp ? Number(slotData.endTimestamp) : null,
      timeSlot: slotData.timeSlot || '04:00 PM - 05:30 PM',
      subject: slotData.subject || 'Self-Study',
      title: slotData.title || 'Focus Study Block',
      groupName: slotData.groupName || '',
      privacyLevel: slotData.privacyLevel || 'private',
      dndEnabled: slotData.dndEnabled ?? true,
      status: 'upcoming',
      notes: slotData.notes || 'Personal study block.',
      shieldActivatedAt: slotData.shieldActivatedAt || null,
      shieldCompletedAt: slotData.shieldCompletedAt || null,
    };
    this.data.privacySchedule.push(newSlot);
    this.save();
    return newSlot;
  }

  updateScheduleSlot(slotId, updates) {
    if (!this.data.privacySchedule) return null;
    const idx = this.data.privacySchedule.findIndex(s => s.id === slotId);
    if (idx === -1) return null;
    this.data.privacySchedule[idx] = { ...this.data.privacySchedule[idx], ...updates };
    this.save();
    return this.data.privacySchedule[idx];
  }

  deleteScheduleSlot(slotId, studentId) {
    if (!this.data.privacySchedule) return false;
    this.data.privacySchedule = this.data.privacySchedule.filter(s => s.id !== slotId || s.studentId !== studentId);
    this.save();
    return true;
  }

  toggleFocusShield(studentId, active, durationMins = 25) {
    if (!this.data.focusShieldState) {
      this.data.focusShieldState = { active: false, activatedAt: null, durationMins: 25, mutedCount: 0 };
    }
    this.data.focusShieldState.active = active;
    this.data.focusShieldState.activatedAt = active ? new Date().toISOString() : null;
    this.data.focusShieldState.durationMins = durationMins;
    if (active) {
      this.data.focusShieldState.mutedCount = (this.data.focusShieldState.mutedCount || 0) + 1;
    }
    this.save();
    return this.data.focusShieldState;
  }

  getFocusShieldStatus(studentId) {
    return this.data.focusShieldState || { active: false, activatedAt: null, durationMins: 25, mutedCount: 0 };
  }

  getPrivacyAnalytics() {
    const slots = this.data.privacySchedule || [];
    const totalSlots = slots.length;
    const privateSlots = slots.filter(s => s.privacyLevel === 'private').length;
    const groupSlots = slots.filter(s => s.privacyLevel === 'group').length;
    const publicSlots = slots.filter(s => s.privacyLevel === 'public').length;
    const dndSlots = slots.filter(s => s.dndEnabled).length;

    return {
      totalSlots,
      privateSlots,
      groupSlots,
      publicSlots,
      dndSlots,
      privateRatio: totalSlots ? Math.round((privateSlots / totalSlots) * 100) : 0,
      activeShieldUsers: this.data.focusShieldState?.active ? 1 : 0
    };
  }

  // ════════════════════════════════════════════════════════════════
  // ── LIVE MASTERCLASSES & CHEATSHEETS ────────────────────────────
  // ════════════════════════════════════════════════════════════════
  getLiveMasterclasses() {
    return this.data.liveMasterclasses || INITIAL_LIVE_MASTERCLASSES;
  }

  getFormulaCheatsheets() {
    return this.data.formulaCheatsheets || INITIAL_FORMULA_CHEATSHEETS;
  }
}

export const dataService = new DataService();
