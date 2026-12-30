import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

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
  getVictories,
  saveVictory,
  deleteVictory,
  getHabits,
  saveHabit,
  deleteHabit,
  getCbas,
  saveCba,
  deleteCba,
} from "./storage";

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [logs, setLogs] = useState([]);
  const [experiments, setExperiments] = useState([]);
  const [checkIns, setCheckIns] = useState([]);
  const [taskPlans, setTaskPlans] = useState([]);
  const [victories, setVictories] = useState([]);
  const [habits, setHabits] = useState([]);
  const [cbas, setCbas] = useState([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    const [l, e, c, t, v, h, cb] = await Promise.all([
      getMoodLogs(),
      getExperiments(),
      getCheckIns(),
      getTaskPlans(),
      getVictories(),
      getHabits(),
      getCbas(),
    ]);
    setLogs(l);
    setExperiments(e);
    setCheckIns(c);
    setTaskPlans(t);
    setVictories(v);
    setHabits(h);
    setCbas(cb);
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const wrap = useCallback(
    (fn) =>
      async (a) => {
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
        victories,
        habits,
        cbas,
        loading,
        addLog: wrap(saveMoodLog),
        removeLog: wrap(deleteMoodLog),
        upsertExperiment: wrap(saveExperiment),
        removeExperiment: wrap(deleteExperiment),
        addCheckIn: wrap(saveCheckIn),
        removeCheckIn: wrap(deleteCheckIn),
        upsertTaskPlan: wrap(saveTaskPlan),
        removeTaskPlan: wrap(deleteTaskPlan),
        addVictory: wrap(saveVictory),
        removeVictory: wrap(deleteVictory),
        upsertHabit: wrap(saveHabit),
        removeHabit: wrap(deleteHabit),
        upsertCba: wrap(saveCba),
        removeCba: wrap(deleteCba),
        refresh: reload,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
