import { create } from 'zustand';
import type {
  SessionInfo,
  SessionStatus,
  TeamInfo,
  ChatMessage,
  ContentBlock,
} from '../../shared/types';

interface SessionMeta {
  model?: string;
  totalCostUsd?: number;
  totalInputTokens?: number;
  totalOutputTokens?: number;
  currentToolName?: string;       // e.g. "Glob", "Read" — while tool is executing
  lastToolOutput?: string;        // short summary for display, e.g. "Glob output (0280rs)"
  lastEventAt?: number;           // Date.now() of the last CLI event received
}

interface SessionState {
  info: SessionInfo;
  messages: ChatMessage[];
  meta: SessionMeta;
}

interface SessionStore {
  sessions: Map<string, SessionState>;
  teams: Map<string, TeamInfo>;
  activeSessionId: string | null;

  // Session actions
  setActiveSession: (id: string | null) => void;
  addSession: (info: SessionInfo) => void;
  removeSession: (id: string) => void;
  updateSessionStatus: (id: string, status: SessionStatus) => void;
  updateSessionPreview: (id: string, preview: string) => void;

  // Meta actions
  updateSessionMeta: (id: string, meta: Partial<SessionMeta>) => void;

  // Message actions
  addMessage: (sessionId: string, message: ChatMessage) => void;
  updateMessage: (sessionId: string, message: ChatMessage) => void;
  appendToLastAssistantMessage: (
    sessionId: string,
    content: ContentBlock,
  ) => void;

  // Persistence actions
  hydrate: () => Promise<void>;
  loadSessionMessages: (sessionId: string) => Promise<void>;
  setSessionMessages: (sessionId: string, messages: ChatMessage[]) => void;
  deleteSession: (id: string) => Promise<void>;

  // Team actions
  addTeam: (team: TeamInfo) => void;
  removeTeam: (id: string) => void;
  updateTeamStatus: (
    id: string,
    status: TeamInfo['status'],
  ) => void;
  addTeamMember: (teamId: string, sessionId: string) => void;
}

export const useSessionStore = create<SessionStore>((set) => ({
  sessions: new Map(),
  teams: new Map(),
  activeSessionId: null,

  setActiveSession: (id) => set({ activeSessionId: id }),

  addSession: (info) =>
    set((state) => {
      const sessions = new Map(state.sessions);
      sessions.set(info.id, { info, messages: [], meta: {} });
      return { sessions };
    }),

  removeSession: (id) =>
    set((state) => {
      const sessions = new Map(state.sessions);
      sessions.delete(id);
      const activeSessionId =
        state.activeSessionId === id ? null : state.activeSessionId;
      return { sessions, activeSessionId };
    }),

  updateSessionStatus: (id, status) =>
    set((state) => {
      const sessions = new Map(state.sessions);
      const session = sessions.get(id);
      if (session) {
        sessions.set(id, {
          ...session,
          info: { ...session.info, status },
        });
      }
      return { sessions };
    }),

  updateSessionMeta: (id, meta) =>
    set((state) => {
      const sessions = new Map(state.sessions);
      const session = sessions.get(id);
      if (session) {
        sessions.set(id, {
          ...session,
          meta: { ...session.meta, ...meta },
        });
      }
      return { sessions };
    }),

  updateSessionPreview: (id, preview) =>
    set((state) => {
      const sessions = new Map(state.sessions);
      const session = sessions.get(id);
      if (session) {
        sessions.set(id, {
          ...session,
          info: { ...session.info, lastMessagePreview: preview },
        });
      }
      return { sessions };
    }),

  addMessage: (sessionId, message) =>
    set((state) => {
      const sessions = new Map(state.sessions);
      const session = sessions.get(sessionId);
      if (session) {
        sessions.set(sessionId, {
          ...session,
          messages: [...session.messages, message],
        });
      }
      return { sessions };
    }),

  updateMessage: (sessionId, message) =>
    set((state) => {
      const sessions = new Map(state.sessions);
      const session = sessions.get(sessionId);
      if (!session) return { sessions };

      const messages = session.messages.map((m) =>
        m.id === message.id ? message : m
      );
      sessions.set(sessionId, { ...session, messages });
      return { sessions };
    }),

  appendToLastAssistantMessage: (sessionId, content) =>
    set((state) => {
      const sessions = new Map(state.sessions);
      const session = sessions.get(sessionId);
      if (!session) return { sessions };

      const messages = [...session.messages];
      const lastMsg = messages[messages.length - 1];
      if (lastMsg?.role === 'assistant') {
        messages[messages.length - 1] = {
          ...lastMsg,
          content: [...lastMsg.content, content],
        };
        sessions.set(sessionId, { ...session, messages });
      }
      return { sessions };
    }),

  hydrate: async () => {
    const sessions = await window.api.session.list();
    set((state) => {
      const newSessions = new Map(state.sessions);
      for (const info of sessions) {
        // Only add if not already present (don't overwrite live sessions)
        if (!newSessions.has(info.id)) {
          newSessions.set(info.id, { info, messages: [], meta: {} });
        }
      }
      return { sessions: newSessions };
    });
  },

  loadSessionMessages: async (sessionId) => {
    const messages = await window.api.session.getMessages(sessionId);
    set((state) => {
      const sessions = new Map(state.sessions);
      const session = sessions.get(sessionId);
      if (session) {
        sessions.set(sessionId, { ...session, messages });
      }
      return { sessions };
    });
  },

  setSessionMessages: (sessionId, messages) =>
    set((state) => {
      const sessions = new Map(state.sessions);
      const session = sessions.get(sessionId);
      if (session) {
        sessions.set(sessionId, { ...session, messages });
      }
      return { sessions };
    }),

  deleteSession: async (id) => {
    await window.api.session.delete(id);
    set((state) => {
      const sessions = new Map(state.sessions);
      sessions.delete(id);
      const activeSessionId =
        state.activeSessionId === id ? null : state.activeSessionId;
      return { sessions, activeSessionId };
    });
  },

  addTeam: (team) =>
    set((state) => {
      const teams = new Map(state.teams);
      teams.set(team.id, team);
      return { teams };
    }),

  removeTeam: (id) =>
    set((state) => {
      const teams = new Map(state.teams);
      teams.delete(id);
      return { teams };
    }),

  updateTeamStatus: (id, status) =>
    set((state) => {
      const teams = new Map(state.teams);
      const team = teams.get(id);
      if (team) {
        teams.set(id, { ...team, status });
      }
      return { teams };
    }),

  addTeamMember: (teamId, sessionId) =>
    set((state) => {
      const teams = new Map(state.teams);
      const team = teams.get(teamId);
      if (team) {
        teams.set(teamId, {
          ...team,
          members: [...team.members, sessionId],
        });
      }
      return { teams };
    }),
}));

// Selector hook for messages of a specific session
export function useSessionMessages(sessionId: string | null) {
  return useSessionStore((state) => {
    if (!sessionId) return [];
    return state.sessions.get(sessionId)?.messages ?? [];
  });
}
