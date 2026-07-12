import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { MoodLog } from "../types";
import { getMoodLogs, saveMoodLog, deleteMoodLog } from "./storage";

type Store = {
  logs: MoodLog[];
  loading: boolean;
  add: (log: MoodLog) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

const Ctx = createContext<Store | null>(null);

export function MoodLogProvider({ children }: { children: ReactNode }) {
  const [logs, setLogs] = useState<MoodLog[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLogs(await getMoodLogs());
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const add = useCallback(
    async (log: MoodLog) => {
      await saveMoodLog(log);
      await reload();
    },
    [reload]
  );

  const remove = useCallback(
    async (id: string) => {
      await deleteMoodLog(id);
      await reload();
    },
    [reload]
  );

  return (
    <Ctx.Provider value={{ logs, loading, add, remove }}>
      {children}
    </Ctx.Provider>
  );
}

export function useMoodLogs(): Store {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useMoodLogs must be used within MoodLogProvider");
  return ctx;
}
