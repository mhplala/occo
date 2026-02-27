import { create } from 'zustand';
import type {
  SessionInfo,
  SessionStatus,
  TeamInfo,
  ChatMessage,
  ContentBlock,
} from '../../shared/types';

interface SessionState {
  info: SessionInfo;
  messages: ChatMessage[];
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

  // Message actions
  addMessage: (sessionId: string, message: ChatMessage) => void;
  appendToLastAssistantMessage: (
    sessionId: string,
    content: ContentBlock,
  ) => void;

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
      sessions.set(info.id, { info, messages: [] });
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
