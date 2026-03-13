import { create } from 'zustand';

export interface TimelineEvent {
  _id?: string;
  id?: number | string;
  date: string | Date;
  type: "upload" | "experiment" | "insight" | "connection" | "alert";
  title: string;
}

export interface Task {
  id: string;
  content: string;
}

export interface Column {
  id: string;
  title: string;
  taskIds: string[];
}

export interface Experiment {
  id: string;
  title: string;
  status: "in-progress" | "completed";
  objective: string;
  methodology: string;
  results: string;
}

export interface ResearchProject {
  _id: string;
  id?: string; // Fallback
  title: string;
  lastActive?: Date;
  events: TimelineEvent[];
  files: { filename: string; url?: string; status?: string; summary?: string; tags?: string[] }[];
  stats?: { hypotheses: number; insights: number; nodes: number };
  experiments: Experiment[];
  workflow: {
    tasks: Record<string, Task>;
    columns: Record<string, Column>;
    columnOrder: string[];
  };
}

interface AppState {
  // Theme & Layout
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  activeNode: string | null;
  setActiveNode: (id: string | null) => void;
  isSidebarOpen: boolean;
  toggleSidebar: () => void;

  // Auth State
  isAuthenticated: boolean;
  user: { name: string; email: string; avatar?: string } | null;
  loginUser: () => void;
  logoutUser: () => void;

  // Projects State
  projects: ResearchProject[];
  activeProjectId: string;
  setActiveProject: (id: string) => void;
  setProjects: (projects: ResearchProject[]) => void;

  // Global Actions targeting the active project
  addUploadEvent: (filename: string) => void;
  addInsightEvent: (title: string) => void;
  
  // Experiment Actions
  addExperiment: (experiment: Omit<Experiment, "id">) => void;
  deleteExperiment: (id: string) => void;
  
  // Workflow Actions
  addStage: (title: string) => void;
  addTask: (columnId: string, content: string) => void;
  updateWorkflow: (workflow: any) => void;
  
  // Library Actions
  updateFileSummary: (filename: string, summary: string) => void;
  deleteFile: (filename: string) => void;
  // Project Management
  renameProject: (id: string, newTitle: string) => void;
  deleteProject: (id: string) => void;
  // Notifications
  notifications: Array<{ id: string; message: string; type: "success" | "error" | "info" }>;
  addNotification: (message: string, type: "success" | "error" | "info") => void;
  removeNotification: (id: string) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  // Theme & Layout
  isDarkMode: true, // Default to dark mode for premium feel
  toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
  activeNode: null,
  setActiveNode: (id) => set({ activeNode: id }),
  isSidebarOpen: true,
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

  // Auth
  isAuthenticated: false,
  user: null,
  loginUser: () => set({ 
      isAuthenticated: true, 
      user: { name: "Dr. Smith", email: "smith@insightforge.ai", avatar: "S" } 
  }),
  logoutUser: () => set({ isAuthenticated: false, user: null }),

  // Projects
  projects: [],
  activeProjectId: "",
  setActiveProject: (id) => set({ activeProjectId: id }),
  setProjects: (projects) => set((state) => ({ 
      projects, 
      activeProjectId: (state.activeProjectId || projects.length === 0) ? state.activeProjectId : projects[0]._id 
  })),

  addUploadEvent: (filename) => set((state) => {
      const updatedProjects = state.projects.map(p => {
          if (p._id === state.activeProjectId || p.id === state.activeProjectId) {
              return {
                  ...p,
                  files: [...(p.files || []), { filename, status: "indexed" }],
                  events: [...(p.events || []), { id: Date.now(), date: new Date().toISOString(), type: "upload" as const, title: `Uploaded: ${filename.substring(0, 15)}...`}]
              };
          }
          return p;
      });
      return { projects: updatedProjects };
  }),

  addInsightEvent: (title) => set((state) => {
    const updatedProjects = state.projects.map(p => {
        if (p._id === state.activeProjectId || p.id === state.activeProjectId) {
            return {
                ...p,
                events: [...(p.events || []), { id: Date.now(), date: new Date().toISOString(), type: "insight" as const, title }]
            };
        }
        return p;
    });
    return { projects: updatedProjects };
  }),

  addExperiment: (exp) => set((state) => {
    const id = `exp-${Date.now()}`;
    const updatedProjects = state.projects.map(p => {
        if (p._id === state.activeProjectId || p.id === state.activeProjectId) {
            return {
                ...p,
                experiments: [...(p.experiments || []), { ...exp, id }]
            };
        }
        return p;
    });
    return { projects: updatedProjects };
  }),

  deleteExperiment: (id) => set((state) => {
    const updatedProjects = state.projects.map(p => {
        if (p._id === state.activeProjectId || p.id === state.activeProjectId) {
            return {
                ...p,
                experiments: (p.experiments || []).filter(e => e.id !== id)
            };
        }
        return p;
    });
    return { projects: updatedProjects };
  }),

  addStage: (title) => set((state) => {
    const colId = `col-${Date.now()}`;
    const updatedProjects = state.projects.map(p => {
        if (p._id === state.activeProjectId || p.id === state.activeProjectId) {
            const newColumn = { id: colId, title, taskIds: [] };
            const workflow = p.workflow || { tasks: {}, columns: {}, columnOrder: [] };
            return {
                ...p,
                workflow: {
                    ...workflow,
                    columns: { ...(workflow.columns || {}), [colId]: newColumn },
                    columnOrder: [...(workflow.columnOrder || []), colId]
                }
            };
        }
        return p;
    });
    return { projects: updatedProjects };
  }),

  addTask: (columnId, content) => set((state) => {
    const taskId = `task-${Date.now()}`;
    const updatedProjects = state.projects.map(p => {
        if (p._id === state.activeProjectId || p.id === state.activeProjectId) {
            const newTask = { id: taskId, content };
            const workflow = p.workflow || { tasks: {}, columns: {}, columnOrder: [] };
            const columns = workflow.columns || {};
            const column = columns[columnId] || { id: columnId, title: "Unknown", taskIds: [] };
            return {
                ...p,
                workflow: {
                    ...workflow,
                    tasks: { ...(workflow.tasks || {}), [taskId]: newTask },
                    columns: {
                        ...columns,
                        [columnId]: { ...column, taskIds: [...(column.taskIds || []), taskId] }
                    }
                }
            };
        }
        return p;
    });
    return { projects: updatedProjects };
  }),

  updateWorkflow: (workflow) => set((state) => {
    const updatedProjects = state.projects.map(p => {
        if (p._id === state.activeProjectId || p.id === state.activeProjectId) {
            return { ...p, workflow };
        }
        return p;
    });
    return { projects: updatedProjects };
  }),

  updateFileSummary: (filename, summary) => set((state) => {
    const updatedProjects = state.projects.map(p => {
        if (p._id === state.activeProjectId || p.id === state.activeProjectId) {
            return {
                ...p,
                files: (p.files || []).map(f => f.filename === filename ? { ...f, summary } : f)
            };
        }
        return p;
    });
    return { projects: updatedProjects };
  }),

  deleteFile: (filename: string) => set((state) => ({
    projects: state.projects.map(p => 
      (p._id === state.activeProjectId || p.id === state.activeProjectId)
        ? { ...p, files: (p.files || []).filter(f => (typeof f === 'string' ? f : f.filename) !== filename) }
        : p
    )
  })),

  renameProject: (id, newTitle) => set((state) => ({
    projects: state.projects.map(p => (p._id === id || p.id === id) ? { ...p, title: newTitle } : p)
  })),

  deleteProject: (id) => set((state) => {
    const newProjects = state.projects.filter(p => (p._id !== id && p.id !== id));
    const nextActiveId = newProjects.length > 0 ? (newProjects[0]._id || newProjects[0].id) : "";
    return {
      projects: newProjects,
      activeProjectId: state.activeProjectId === id ? nextActiveId : state.activeProjectId
    };
  }),

  notifications: [],
  addNotification: (message, type) => {
    const id = Math.random().toString(36).substring(7);
    set((state) => ({
      notifications: [...state.notifications, { id, message, type }]
    }));
    setTimeout(() => get().removeNotification(id), 5000);
  },
  removeNotification: (id) => set((state) => ({
    notifications: state.notifications.filter(n => n.id !== id)
  }))
}));
