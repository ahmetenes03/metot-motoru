import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { MoodLog, Experiment } from "../types";
import {
  getMoodLogs,
  saveMoodLog,
  deleteMoodLog,
  getExperiments,
  saveExperiment,
  deleteExperiment,
} from "./storage";

type Store = {
  logs: MoodLog[];
  experiments: Experiment[];
  loading: boolean;
  addLog: (log: MoodLog) => Promise<void>;
  removeLog: (id: string) => Promise<void>;
  upsertExperiment: (exp: Experiment) => Promise<void>;
  removeExperiment: (id: string) => Promise<void>;
  /** Depodan yeniden yükle (ör. yedek içe aktarımından sonra) */
  refresh: () => Promise<void>;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [logs, setLogs] = useState<MoodLog[]>([]);
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    const [l, e] = await Promise.all([getMoodLogs(), getExperiments()]);
    setLogs(l);
    setExperiments(e);
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const addLog = useCallback(
    async (log: MoodLog) => {
      await saveMoodLog(log);
      await reload();
    },
    [reload]
  );

  const removeLog = useCallback(
    async (id: string) => {
      await deleteMoodLog(id);
      await reload();
    },
    [reload]
  );

  const upsertExperiment = useCallback(
    async (exp: Experiment) => {
      await saveExperiment(exp);
      await reload();
    },
    [reload]
  );

  const removeExperiment = useCallback(
    async (id: string) => {
      await deleteExperiment(id);
      await reload();
    },
    [reload]
  );

  return (
    <Ctx.Provider
      value={{
        logs,
        experiments,
        loading,
        addLog,
        removeLog,
        upsertExperiment,
        removeExperiment,
        refresh: reload,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useStore(): Store {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
