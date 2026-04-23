/**
 * localStorage helpers for Sankalp persistence
 */

const STORAGE_KEYS = {
  LANGUAGE: 'sankalp_language',
  GOALS: 'sankalp_goals',
  USER_PROFILE: 'sankalp_user_profile',
  PROGRESS: 'sankalp_progress',
};

export function saveGoal(goal: any) {
  if (typeof window === 'undefined') return;
  const currentGoals = JSON.parse(localStorage.getItem(STORAGE_KEYS.GOALS) || '[]');
  currentGoals.push({ ...goal, id: Date.now(), createdAt: new Date().toISOString() });
  localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(currentGoals));
}

export function getGoals() {
  if (typeof window === 'undefined') return [];
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.GOALS) || '[]');
}

export function saveUserProfile(profile: any) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
}

export function getUserProfile() {
  if (typeof window === 'undefined') return null;
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.USER_PROFILE) || '{}');
}

export function markStepComplete(goalId: number, stepIndex: number) {
  if (typeof window === 'undefined') return;
  const goals = getGoals();
  const goal = goals.find((g: any) => g.id === goalId);
  if (goal) {
    if (!goal.completedSteps) goal.completedSteps = [];
    if (!goal.completedSteps.includes(stepIndex)) {
      goal.completedSteps.push(stepIndex);
      localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
    }
  }
}
