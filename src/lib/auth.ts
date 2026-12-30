import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import { Platform } from "react-native";

/**
 * On-device account. One account per device; nothing is sent anywhere.
 * The password is never stored: only a random salt and an iterated
 * SHA-256 digest of salt + password. Logging in recomputes the digest
 * and compares. A session flag keeps the user signed in until logout.
 */

const ACCOUNT_KEY = "metot.account.v1";
const SESSION_KEY = "metot.session.v1";
const ATTEMPTS_KEY = "metot.loginAttempts.v1";

const ITERATIONS = 1000;
const MAX_ATTEMPTS = 5;
const LOCK_MS = 30_000;

export type Account = {
  username: string;
  displayName: string;
  salt: string;
  hash: string;
  createdAt: number;
  biometric: boolean;
};

export type PublicAccount = Omit<Account, "salt" | "hash">;

export function toPublic(a: Account): PublicAccount {
  const { salt: _s, hash: _h, ...rest } = a;
  return rest;
}

function hex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function digest(salt: string, password: string): Promise<string> {
  let h = salt + ":" + password;
  for (let i = 0; i < ITERATIONS; i++) {
    h = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, salt + h);
  }
  return h;
}

// ASCII only: avoids locale-dependent case folding (Hermes has no Intl).
export const USERNAME_RE = /^[a-zA-Z0-9._-]{3,20}$/;
export const MIN_PASSWORD = 6;

export function normalizeUsername(u: string): string {
  return u.trim().toLowerCase();
}

export async function getAccount(): Promise<Account | null> {
  try {
    const raw = await AsyncStorage.getItem(ACCOUNT_KEY);
    if (!raw) return null;
    const a = JSON.parse(raw) as Account;
    return a && typeof a.username === "string" && typeof a.hash === "string" ? a : null;
  } catch {
    return null;
  }
}

async function saveAccount(a: Account): Promise<void> {
  await AsyncStorage.setItem(ACCOUNT_KEY, JSON.stringify(a));
}

export async function register(input: {
  username: string;
  displayName: string;
  password: string;
}): Promise<Account> {
  const salt = hex(Crypto.getRandomBytes(16));
  const account: Account = {
    username: normalizeUsername(input.username),
    displayName: input.displayName.trim() || input.username.trim(),
    salt,
    hash: await digest(salt, input.password),
    createdAt: Date.now(),
    biometric: false,
  };
  await saveAccount(account);
  await setSession(true);
  return account;
}

export type LoginResult =
  | { ok: true; account: Account }
  | { ok: false; reason: "wrong" | "locked"; retryInMs?: number; left?: number };

type Attempts = { count: number; lockedUntil: number };

async function getAttempts(): Promise<Attempts> {
  try {
    const raw = await AsyncStorage.getItem(ATTEMPTS_KEY);
    if (raw) return JSON.parse(raw) as Attempts;
  } catch {}
  return { count: 0, lockedUntil: 0 };
}

export async function login(username: string, password: string): Promise<LoginResult> {
  const account = await getAccount();
  const att = await getAttempts();
  const now = Date.now();
  if (att.lockedUntil > now) {
    return { ok: false, reason: "locked", retryInMs: att.lockedUntil - now };
  }
  const match =
    !!account &&
    normalizeUsername(username) === account.username &&
    (await digest(account.salt, password)) === account.hash;
  if (!match || !account) {
    const count = att.count + 1;
    const locked = count >= MAX_ATTEMPTS;
    await AsyncStorage.setItem(
      ATTEMPTS_KEY,
      JSON.stringify({ count: locked ? 0 : count, lockedUntil: locked ? now + LOCK_MS : 0 })
    );
    return locked
      ? { ok: false, reason: "locked", retryInMs: LOCK_MS }
      : { ok: false, reason: "wrong", left: MAX_ATTEMPTS - count };
  }
  await AsyncStorage.removeItem(ATTEMPTS_KEY);
  await setSession(true);
  return { ok: true, account };
}

export async function changePassword(current: string, next: string): Promise<boolean> {
  const account = await getAccount();
  if (!account || (await digest(account.salt, current)) !== account.hash) return false;
  const salt = hex(Crypto.getRandomBytes(16));
  await saveAccount({ ...account, salt, hash: await digest(salt, next) });
  return true;
}

export async function updateProfile(patch: Partial<Pick<Account, "displayName" | "biometric">>): Promise<Account | null> {
  const account = await getAccount();
  if (!account) return null;
  const next = { ...account, ...patch };
  await saveAccount(next);
  return next;
}

export async function hasSession(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(SESSION_KEY)) === "1";
  } catch {
    return false;
  }
}

export async function setSession(on: boolean): Promise<void> {
  if (on) await AsyncStorage.setItem(SESSION_KEY, "1");
  else await AsyncStorage.removeItem(SESSION_KEY);
}

/** Deletes the account and every app record on this device. */
export async function deleteAccountAndData(): Promise<void> {
  const keys = await AsyncStorage.getAllKeys();
  await AsyncStorage.multiRemove(
    keys.filter((k) => k.startsWith("metot.") && k !== "metot.lang.v1" && k !== "metot.onboarded.v1")
  );
}

/* ---------- Biometrics (native only) ---------- */

export async function biometricAvailable(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  try {
    const LA = await import("expo-local-authentication");
    return (await LA.hasHardwareAsync()) && (await LA.isEnrolledAsync());
  } catch {
    return false;
  }
}

export async function biometricPrompt(message: string, cancel: string): Promise<boolean> {
  if (Platform.OS === "web") return false;
  try {
    const LA = await import("expo-local-authentication");
    const r = await LA.authenticateAsync({ promptMessage: message, cancelLabel: cancel });
    return r.success;
  } catch {
    return false;
  }
}

/** Biometric sign-in: unlocks the existing session on success. */
export async function loginWithBiometric(message: string, cancel: string): Promise<Account | null> {
  const account = await getAccount();
  if (!account?.biometric) return null;
  if (!(await biometricPrompt(message, cancel))) return null;
  await AsyncStorage.removeItem(ATTEMPTS_KEY);
  await setSession(true);
  return account;
}
