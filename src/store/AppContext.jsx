import { createContext, useContext, useEffect, useState } from "react";
import {
  initialProjects, initialSubs, initialPermits,
  initialTasks, initialBudget, initialSafetyItems, initialDIYProjects,
} from "./initialData";

const AppContext = createContext(null);
const STORAGE_KEY = "buildboss-app-state-v1";

function getDefaultState() {
  return {
    appMode: "contractor",
    diyProjects: initialDIYProjects,
    stage: 1,
    hireSubStep: "find",
    activeProject: initialProjects[0]?.id ?? null,
    projects: initialProjects,
    subs: initialSubs,
    permits: initialPermits,
    tasks: initialTasks,
    budget: initialBudget,
    safety: initialSafetyItems,
  };
}

function loadSavedState() {
  if (typeof window === "undefined") return getDefaultState();

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();

    return {
      ...getDefaultState(),
      ...JSON.parse(raw),
    };
  } catch (error) {
    console.warn("Unable to load saved BuildBoss state:", error);
    return getDefaultState();
  }
}

export function AppProvider({ children }) {
  const [initialState] = useState(() => loadSavedState());

  const [appMode, setAppMode] = useState(initialState.appMode); // "contractor" | "diy"
  const [diyProjects, setDIYProjects] = useState(initialState.diyProjects);
  const [stage, setStage] = useState(initialState.stage);
  const [hireSubStep, setHireSubStep] = useState(initialState.hireSubStep);
  const [activeProject, setActiveProject] = useState(initialState.activeProject);
  const [projects, setProjects] = useState(initialState.projects);
  const [subs, setSubs] = useState(initialState.subs);
  const [permits, setPermits] = useState(initialState.permits);
  const [tasks, setTasks] = useState(initialState.tasks);
  const [budget, setBudget] = useState(initialState.budget);
  const [safety, setSafety] = useState(initialState.safety);

  useEffect(() => {
    const nextState = {
      appMode,
      diyProjects,
      stage,
      hireSubStep,
      activeProject,
      projects,
      subs,
      permits,
      tasks,
      budget,
      safety,
    };

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  }, [activeProject, appMode, budget, diyProjects, hireSubStep, permits, projects, safety, stage, subs, tasks]);

  useEffect(() => {
    if (!projects.length) {
      if (activeProject !== null) setActiveProject(null);
      return;
    }

    const stillExists = projects.some((project) => project.id === activeProject);
    if (!stillExists) {
      setActiveProject(projects[0].id);
    }
  }, [activeProject, projects]);

  const proj = projects.find(p => p.id === activeProject);
  const projBudget = budget.filter(b => b.projectId === activeProject);
  const projTasks = tasks.filter(t => t.projectId === activeProject);
  const projPermits = permits.filter(p => p.projectId === activeProject);

  const totalBudgeted = projBudget.reduce((s, b) => s + b.budgeted, 0);
  const totalActual = projBudget.reduce((s, b) => s + b.actual, 0);
  const totalPaid = projBudget.filter(b => b.paid).reduce((s, b) => s + b.actual, 0);
  const safetyPct = safety.length
    ? Math.round((safety.filter(s => s.done).length / safety.length) * 100)
    : 0;

  function goToHire(subStep = "find") {
    setStage(3);
    setHireSubStep(subStep);
  }

  return (
    <AppContext.Provider value={{
      appMode, setAppMode,
      diyProjects, setDIYProjects,
      stage, setStage,
      hireSubStep, setHireSubStep, goToHire,
      activeProject, setActiveProject,
      proj, projBudget, projTasks, projPermits,
      totalBudgeted, totalActual, totalPaid, safetyPct,
      projects, setProjects,
      subs, setSubs,
      permits, setPermits,
      tasks, setTasks,
      budget, setBudget,
      safety, setSafety,
      resetAppState: () => {
        const defaultState = getDefaultState();
        window.localStorage.removeItem(STORAGE_KEY);
        setAppMode(defaultState.appMode);
        setDIYProjects(defaultState.diyProjects);
        setStage(defaultState.stage);
        setHireSubStep(defaultState.hireSubStep);
        setActiveProject(defaultState.activeProject);
        setProjects(defaultState.projects);
        setSubs(defaultState.subs);
        setPermits(defaultState.permits);
        setTasks(defaultState.tasks);
        setBudget(defaultState.budget);
        setSafety(defaultState.safety);
      },
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
