import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { MoodLog, Experiment, CheckIn, TaskPlan } from "../types";
import {
  getMoodLogs,
  saveMoodLog,
  deleteMoodLog,
  getExperiments,
  saveExperiment,
  deleteExperiment,
  getCheckIns,
  saveCheckIn,
  deleteCheckIn,
  getTaskPlans,
  saveTaskPlan,
  deleteTaskPlan,
} from "./storage";

type Store = {
  logs: MoodLog[];
  experiments: Experiment[];
  checkIns: CheckIn[];
  taskPlans: TaskPlan[];
  loading: boolean;
  addLog: (log: MoodLog) => Promise<void>;
  removeLog: (id: string) => Promise<void>;
  upsertExperiment: (exp: Experiment) => Promise<void>;
  removeExperiment: (id: string) => Promise<void>;
  addCheckIn: (c: CheckIn) => Promise<void>;
  removeCheckIn: (id: string) => Promise<void>;
  upsertTaskPlan: (t: TaskPlan) => Promise<void>;
  removeTaskPlan: (id: string) => Promise<void>;
  /** Depodan yeniden yükle (ör. yedek içe aktarımından sonra) */
  refresh: () => Promise<void>;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [logs, setLogs] = useState<MoodLog[]>([]);
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [taskPlans, setTaskPlans] = useState<TaskPlan[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    const [l, e, c, t] = await Promise.all([
      getMoodLogs(),
      getExperiments(),
      getCheckIns(),
      getTaskPlans(),
    ]);
    setLogs(l);
    setExperiments(e);
    setCheckIns(c);
    setTaskPlans(t);
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const wrap = useCallback(
    <A,>(fn: (a: A) => Promise<void>) =>
      async (a: A) => {
        await fn(a);
        await reload();
      },
    [reload]
  );

  return (
    <Ctx.Provider
      value={{
        logs,
        experiments,
        checkIns,
        taskPlans,
        loading,
        addLog: wrap(saveMoodLog),
        removeLog: wrap(deleteMoodLog),
        upsertExperiment: wrap(saveExperiment),
        removeExperiment: wrap(deleteExperiment),
        addCheckIn: wrap(saveCheckIn),
        removeCheckIn: wrap(deleteCheckIn),
        upsertTaskPlan: wrap(saveTaskPlan),
        removeTaskPlan: wrap(deleteTaskPlan),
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
