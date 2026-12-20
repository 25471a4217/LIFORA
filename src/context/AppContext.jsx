import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getQuestionsForUserTopics } from '../data/quizQuestions';
import { dataService } from '../services/dataService';

const INITIAL_FOCUS = ['Coding', 'AI & Machine Learning', 'Education', 'Projects', 'Career'];

const INITIAL_STATE = {
  currentView: 'splash', // splash | login | register | terms | onboarding | student | admin
  authenticated: false,
  role: 'student', // 'student' | 'admin'
  token: null,
  onboardingComplete: true,
  user: {
    id: 'usr-student-1',
    name: 'Rahul Sharma',
    email: 'student@lifora.com',
    role: 'student',
    status: 'active',
    college: 'IIT Delhi',
    branch: 'Computer Science',
    year: 'Year 3',
    skills: ['Python', 'React', 'Data Structures', 'Machine Learning', 'Docker'],
    focusTopics: INITIAL_FOCUS,
    profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    avatarInitials: 'RS',
    mainGoal: 'Full Stack & AI Engineer at top tech company',
    level: 14,
    xp: 3450,
    streak: 14,
    growthScore: 88,
    tasksCompleted: 24,
    dailyCompletion: 75,
    focusTimeMinutes: 1420
  },
  selectedAreas: INITIAL_FOCUS,
  mainGoal: 'Full Stack & AI Engineer at top tech company',
  selectedTime: '2 Hours',
  timeslots: ['Morning', 'Evening'],
  taskFilter: 'all',
  tasks: [],
  notifications: [],
  announcements: [],
  focusSessions: [],
  achievements: [],
  courses: [
    { id: 'python', title: 'Python Mastery', progress: 68, current: 'Data Structures', next: 'Machine Learning', locked: false },
    { id: 'ai', title: 'AI Foundations', progress: 42, current: 'Neural Networks', next: 'Model Deployment', locked: false },
    { id: 'flutter', title: 'Flutter Developer', progress: 24, current: 'Widgets', next: 'State Management', locked: false },
    { id: 'business', title: 'Business Strategy', progress: 14, current: 'Market Study', next: 'Product Roadmap', locked: true },
  ],
  skillsData: [
    { id: 'python', name: 'Python', level: 3, xp: 60, icon: '🐍', theme: 'linear-gradient(135deg, #306998, #ffd43b)' },
    { id: 'java', name: 'Java', level: 2, xp: 40, icon: '☕', theme: 'linear-gradient(135deg, #f89820, #5382a1)' },
    { id: 'html', name: 'HTML & CSS', level: 4, xp: 80, icon: '🎨', theme: 'linear-gradient(135deg, #e34c26, #264de4)' },
    { id: 'communication', name: 'Communication', level: 3, xp: 55, icon: '🗣️', theme: 'linear-gradient(135deg, #00f2fe, #4facfe)' },
    { id: 'ai', name: 'AI & ML', level: 1, xp: 20, icon: '🧠', theme: 'linear-gradient(135deg, #b46fff, #5d8bff)' },
    { id: 'business', name: 'Entrepreneurship', level: 2, xp: 50, icon: '🚀', theme: 'linear-gradient(135deg, #f6d365, #fda085)' }
  ],
  modules: [
    { title: 'Python Basics', status: 'complete' },
    { title: 'Functions', status: 'complete' },
    { title: 'OOP', status: 'complete' },
    { title: 'Data Structures', status: 'current' },
    { title: 'Machine Learning', status: 'locked' },
  ],
  quiz: {
    activeTopic: 'all',
    questions: getQuestionsForUserTopics(INITIAL_FOCUS, 5),
    current: 0,
    score: 0,
  },
  chatHistory: [
    { sender: 'ai', text: 'I am your personal Life OS coach. What are we working on today?' },
  ]
};

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem('liforaState_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...INITIAL_STATE, ...parsed };
      }
    } catch (_) {}
    return INITIAL_STATE;
  });

  // Reload user tasks, challenges, and schedules when user or role changes
  const refreshUserData = useCallback((userId, role, branch, year) => {
    if (role === 'student' && userId) {
      const tasks = dataService.getTasksForStudent(userId);
      const notifications = dataService.getNotificationsForUser(userId);
      const announcements = dataService.getAnnouncements('student', branch, year);
      const focusSessions = dataService.getFocusSessionsForStudent(userId);
      const achievements = dataService.getAchievements();
      const dailyChallenges = dataService.getDailyChallenges(userId);
      const privacySchedule = dataService.getPrivacySchedule(userId);
      const focusShieldState = dataService.getFocusShieldStatus(userId);
      const liveMasterclasses = dataService.getLiveMasterclasses();
      const formulaCheatsheets = dataService.getFormulaCheatsheets();

      setState(prev => ({
        ...prev,
        tasks,
        notifications,
        announcements,
        focusSessions,
        achievements,
        dailyChallenges,
        privacySchedule,
        focusShieldState,
        liveMasterclasses,
        formulaCheatsheets
      }));
    } else if (role === 'admin') {
      const announcements = dataService.getAnnouncements('admin');
      const achievements = dataService.getAchievements();
      const dailyChallenges = dataService.getDailyChallenges();
      const privacySchedule = dataService.getPrivacySchedule();
      const privacyAnalytics = dataService.getPrivacyAnalytics();
      const liveMasterclasses = dataService.getLiveMasterclasses();
      const formulaCheatsheets = dataService.getFormulaCheatsheets();

      setState(prev => ({
        ...prev,
        announcements,
        achievements,
        dailyChallenges,
        privacySchedule,
        privacyAnalytics,
        liveMasterclasses,
        formulaCheatsheets
      }));
    }
  }, []);

  useEffect(() => {
    if (state.authenticated && state.user?.id) {
      refreshUserData(state.user.id, state.role, state.user.branch, state.user.year);
    }
  }, [state.authenticated, state.user?.id, state.role, refreshUserData]);

  // Persist state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('liforaState_v2', JSON.stringify(state));
    } catch (_) {}
  }, [state]);

  const update = useCallback((patch) => {
    setState(prev => ({ ...prev, ...patch }));
  }, []);

  const updateUser = useCallback((patch) => {
    setState(prev => {
      const updatedUser = { ...prev.user, ...patch };
      if (prev.role === 'student' && prev.user?.id) {
        dataService.updateStudentProfile(prev.user.id, patch);
      }
      return { ...prev, user: updatedUser };
    });
  }, []);

  const updateQuiz = useCallback((patch) => {
    setState(prev => ({ ...prev, quiz: { ...prev.quiz, ...patch } }));
  }, []);

  const loginUser = useCallback((email, password) => {
    const res = dataService.authenticate(email, password);
    if (!res.success) {
      return res;
    }

    const { user, role, token } = res;
    const focusTopics = user.focusTopics || INITIAL_FOCUS;

    setState(prev => ({
      ...prev,
      authenticated: true,
      role,
      token,
      onboardingComplete: true,
      user,
      selectedAreas: focusTopics,
      tasks: role === 'student' ? dataService.getTasksForStudent(user.id) : [],
      notifications: role === 'student' ? dataService.getNotificationsForUser(user.id) : [],
      announcements: dataService.getAnnouncements(role, user.branch, user.year),
      focusSessions: role === 'student' ? dataService.getFocusSessionsForStudent(user.id) : [],
      achievements: dataService.getAchievements(),
      dailyChallenges: dataService.getDailyChallenges(user.id),
      privacySchedule: dataService.getPrivacySchedule(user.id),
      focusShieldState: dataService.getFocusShieldStatus(user.id),
      liveMasterclasses: dataService.getLiveMasterclasses(),
      formulaCheatsheets: dataService.getFormulaCheatsheets()
    }));

    return res;
  }, []);

  const loginWithOAuth = useCallback((oauthResult) => {
    if (!oauthResult?.user) {
      return { success: false, error: 'Missing user profile from OAuth provider.' };
    }
    const u = oauthResult.user;
    const role = u.role === 'admin' ? 'admin' : 'student';
    const initials = (u.name || u.email || 'LF')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('');
    const mergedUser = {
      ...INITIAL_STATE.user,
      ...u,
      role,
      status: u.status || 'active',
      avatarInitials: initials || 'LF',
      provider: oauthResult.provider,
    };

    setState((prev) => ({
      ...prev,
      authenticated: true,
      role,
      token: oauthResult.accessToken || oauthResult.idToken || null,
      onboardingComplete: true,
      user: mergedUser,
      selectedAreas: mergedUser.focusTopics || INITIAL_FOCUS,
      tasks: role === 'student' ? dataService.getTasksForStudent(mergedUser.id) : [],
      notifications: role === 'student' ? dataService.getNotificationsForUser(mergedUser.id) : [],
      announcements: dataService.getAnnouncements(role, mergedUser.branch, mergedUser.year),
      focusSessions: role === 'student' ? dataService.getFocusSessionsForStudent(mergedUser.id) : [],
      achievements: dataService.getAchievements(),
      dailyChallenges: dataService.getDailyChallenges(mergedUser.id),
      privacySchedule: dataService.getPrivacySchedule(mergedUser.id),
      focusShieldState: dataService.getFocusShieldStatus(mergedUser.id),
      liveMasterclasses: dataService.getLiveMasterclasses(),
      formulaCheatsheets: dataService.getFormulaCheatsheets(),
    }));

    return { success: true, role, user: mergedUser };
  }, []);

  const logoutUser = useCallback(() => {
    setState(prev => ({
      ...prev,
      authenticated: false,
      role: 'student',
      token: null,
      currentView: 'login'
    }));
  }, []);

  // Instant Portal Switcher (Student ⇄ Admin)
  const switchPortal = useCallback((targetRole) => {
    if (targetRole === 'admin') {
      const adminUser = dataService.data.admins?.[0] || {
        id: 'usr-admin-1',
        name: 'Dr. Vikram Malhotra',
        email: 'admin@lifora.com',
        role: 'admin'
      };
      setState(prev => ({
        ...prev,
        authenticated: true,
        role: 'admin',
        user: adminUser,
        announcements: dataService.getAnnouncements('admin'),
        dailyChallenges: dataService.getDailyChallenges(),
        privacySchedule: dataService.getPrivacySchedule(),
        privacyAnalytics: dataService.getPrivacyAnalytics()
      }));
    } else {
      const studentUser = dataService.getStudentById('usr-student-1') || dataService.data.students?.[0];
      setState(prev => ({
        ...prev,
        authenticated: true,
        role: 'student',
        user: studentUser,
        tasks: dataService.getTasksForStudent(studentUser?.id),
        notifications: dataService.getNotificationsForUser(studentUser?.id),
        dailyChallenges: dataService.getDailyChallenges(studentUser?.id),
        privacySchedule: dataService.getPrivacySchedule(studentUser?.id),
        focusShieldState: dataService.getFocusShieldStatus(studentUser?.id)
      }));
    }
  }, []);

  const handleToggleTask = useCallback((taskId) => {
    if (!state.user?.id) return;
    const res = dataService.toggleTaskCompletion(taskId, state.user.id);
    if (res.success) {
      const updatedTasks = dataService.getTasksForStudent(state.user.id);
      const updatedUser = dataService.getStudentById(state.user.id);
      const updatedNotifs = dataService.getNotificationsForUser(state.user.id);

      setState(prev => ({
        ...prev,
        tasks: updatedTasks,
        notifications: updatedNotifs,
        user: updatedUser ? { ...prev.user, ...updatedUser } : prev.user
      }));
    }
  }, [state.user?.id]);

  const handleAddStudentTask = useCallback((taskPayload) => {
    if (!state.user?.id) return;
    const res = dataService.createStudentTask(state.user.id, taskPayload);
    if (res.success) {
      const updatedTasks = dataService.getTasksForStudent(state.user.id);
      const updatedNotifs = dataService.getNotificationsForUser(state.user.id);
      setState(prev => ({
        ...prev,
        tasks: updatedTasks,
        notifications: updatedNotifs
      }));
    }
  }, [state.user?.id]);

  // DAILY CHALLENGE COMPLETION
  const handleCompleteDailyChallenge = useCallback((challengeId, isCorrect = true) => {
    if (!state.user?.id) return;
    const res = dataService.completeDailyChallenge(challengeId, state.user.id, isCorrect);
    if (res.success) {
      const updatedChallenges = dataService.getDailyChallenges(state.user.id);
      const updatedUser = dataService.getStudentById(state.user.id);
      const updatedNotifs = dataService.getNotificationsForUser(state.user.id);

      setState(prev => ({
        ...prev,
        dailyChallenges: updatedChallenges,
        notifications: updatedNotifs,
        user: updatedUser ? { ...prev.user, ...updatedUser } : prev.user
      }));
    }
    return res;
  }, [state.user?.id]);

  // PRIVACY SCHEDULE TOGGLE
  const handleToggleSlotPrivacy = useCallback((slotId, newLevel) => {
    if (!state.user?.id) return;
    const res = dataService.toggleSlotPrivacy(slotId, state.user.id, newLevel);
    if (res.success) {
      const updatedSchedule = dataService.getPrivacySchedule(state.user.id);
      setState(prev => ({
        ...prev,
        privacySchedule: updatedSchedule
      }));
    }
    return res;
  }, [state.user?.id]);

  // ADD SCHEDULE SLOT
  const handleAddScheduleSlot = useCallback((slotData) => {
    if (!state.user?.id) return;
    const newSlot = dataService.addScheduleSlot(slotData, state.user.id);
    const updatedSchedule = dataService.getPrivacySchedule(state.user.id);
    setState(prev => ({
      ...prev,
      privacySchedule: updatedSchedule
    }));
    return newSlot;
  }, [state.user?.id]);

  // UPDATE SCHEDULE SLOT (persists reschedule + Focus Shield activation timestamps)
  const handleUpdateScheduleSlot = useCallback((slotId, updates) => {
    if (!slotId) return null;
    const updatedSlot = dataService.updateScheduleSlot(slotId, updates);
    const updatedSchedule = state.user?.id
      ? dataService.getPrivacySchedule(state.user.id)
      : (state.privacySchedule || []).map(s => (s.id === slotId ? { ...s, ...updates } : s));
    setState(prev => ({
      ...prev,
      privacySchedule: updatedSchedule
    }));
    return updatedSlot;
  }, [state.user?.id, state.privacySchedule]);

  // DELETE SCHEDULE SLOT
  const handleDeleteScheduleSlot = useCallback((slotId) => {
    if (!state.user?.id) return;
    dataService.deleteScheduleSlot(slotId, state.user.id);
    const updatedSchedule = dataService.getPrivacySchedule(state.user.id);
    setState(prev => ({
      ...prev,
      privacySchedule: updatedSchedule
    }));
  }, [state.user?.id]);

  // TOGGLE FOCUS SHIELD (DND)
  const handleToggleFocusShield = useCallback((active, durationMins = 25) => {
    if (!state.user?.id) return;
    const updatedState = dataService.toggleFocusShield(state.user.id, active, durationMins);
    setState(prev => ({
      ...prev,
      focusShieldState: updatedState
    }));
    return updatedState;
  }, [state.user?.id]);

  const handleLogFocusSession = useCallback((sessionPayload) => {
    if (!state.user?.id) return;
    const res = dataService.logFocusSession({
      studentId: state.user.id,
      ...sessionPayload
    });
    if (res.success) {
      const updatedSessions = dataService.getFocusSessionsForStudent(state.user.id);
      const updatedUser = dataService.getStudentById(state.user.id);
      setState(prev => ({
        ...prev,
        focusSessions: updatedSessions,
        user: updatedUser ? { ...prev.user, ...updatedUser } : prev.user
      }));
    }
  }, [state.user?.id]);

  const handleUpdateStudentFocusTopics = useCallback((newTopics) => {
    if (!state.user?.id) return;
    const cleanTopics = (newTopics || []).slice(0, 5);
    dataService.updateStudentProfile(state.user.id, { focusTopics: cleanTopics });
    setState(prev => ({
      ...prev,
      selectedAreas: cleanTopics,
      user: { ...prev.user, focusTopics: cleanTopics }
    }));
  }, [state.user?.id]);

  const handleMarkNotifRead = useCallback((notifId) => {
    dataService.markNotificationAsRead(notifId);
    if (state.user?.id) {
      const updatedNotifs = dataService.getNotificationsForUser(state.user.id);
      setState(prev => ({ ...prev, notifications: updatedNotifs }));
    }
  }, [state.user?.id]);

  return (
    <AppContext.Provider
      value={{
        state,
        update,
        updateUser,
        updateQuiz,
        loginUser,
        loginWithOAuth,
        logoutUser,
        switchPortal,
        refreshUserData,
        handleToggleTask,
        handleAddStudentTask,
        handleCompleteDailyChallenge,
        handleToggleSlotPrivacy,
        handleAddScheduleSlot,
        handleUpdateScheduleSlot,
        handleDeleteScheduleSlot,
        handleToggleFocusShield,
        handleLogFocusSession,
        handleUpdateStudentFocusTopics,
        handleMarkNotifRead
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
