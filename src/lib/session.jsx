import { createContext, useContext, useState } from "react";
import { setSession, toPublic } from "./auth";

/**
 * Session state for the navigator: which account exists on the device and
 * whether it is signed in. The root stack switches screens on these two
 * values (React Navigation's recommended auth-flow pattern).
 */

const Ctx = createContext(null);

export function SessionProvider({
  initialAccount,
  initialSignedIn,
  children,
}) {
  const [account, setAcc] = useState(
    initialAccount ? toPublic(initialAccount) : null
  );
  const [signedIn, setSignedIn] = useState(initialSignedIn && !!initialAccount);

  const value = {
    account,
    signedIn,
    signIn: (a) => {
      setAcc(toPublic(a));
      setSignedIn(true);
    },
    signOut: async () => {
      await setSession(false);
      setSignedIn(false);
    },
    setAccount: (a) => {
      setAcc(a ? toPublic(a) : null);
      if (!a) setSignedIn(false);
    },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSession outside SessionProvider");
  return v;
}
