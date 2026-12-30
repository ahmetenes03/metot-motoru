import { createContext, useContext, useState, type ReactNode } from "react";
import { setSession, toPublic, type Account, type PublicAccount } from "./auth";

/**
 * Session state for the navigator: which account exists on the device and
 * whether it is signed in. The root stack switches screens on these two
 * values (React Navigation's recommended auth-flow pattern).
 */

type SessionCtx = {
  account: PublicAccount | null;
  signedIn: boolean;
  signIn: (a: Account) => void;
  signOut: () => Promise<void>;
  setAccount: (a: Account | null) => void;
};

const Ctx = createContext<SessionCtx | null>(null);

export function SessionProvider({
  initialAccount,
  initialSignedIn,
  children,
}: {
  initialAccount: Account | null;
  initialSignedIn: boolean;
  children: ReactNode;
}) {
  const [account, setAcc] = useState<PublicAccount | null>(
    initialAccount ? toPublic(initialAccount) : null
  );
  const [signedIn, setSignedIn] = useState(initialSignedIn && !!initialAccount);

  const value: SessionCtx = {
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

export function useSession(): SessionCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSession outside SessionProvider");
  return v;
}
