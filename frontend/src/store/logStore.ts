import { create } from "zustand";
import { RequestLog } from "@/types/requestLog";

export const maxLogs: number = 10;

type LogStore = {
    logs: RequestLog[];
    addLog: (log: RequestLog) => void;
    updateLog: (id: string, changes: Partial<RequestLog>) => void;
    clearLogs: () => void;
}

export const useLogStore = create<LogStore>((set) => ({
    logs: [],

    addLog: (log) =>
        set((state) => ({ logs: [log, ...state.logs].slice(0, maxLogs) })),

    updateLog: (id, changes) =>
        set((state) => ({
            logs: state.logs.map((log) =>
                log.id === id ? { ...log, ...changes } : log)
        })),

    clearLogs: () => set({ logs: [] }),
}));