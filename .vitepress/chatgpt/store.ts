// The ChatGPT connection on disk (Node only, dev server): one row in a private
// SQLite file in .wellenplan/chatgpt/ (git-ignored, mode 700/600).

import { closeSync, lstatSync, mkdirSync, openSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { setTimeout } from "node:timers/promises";
import { ChatGPTError, type ChatGPTProfile, record } from "./oauth.ts";

const DATABASE = "session.sqlite",
  LOCK_WAIT_MS = 40_000,
  LOCK_RETRY_MS = 100,
  SQLITE_BUSY = 5;

export const issuedClientId = (value: unknown): value is string =>
  typeof value === "string" && /^oaiapp_[a-zA-Z0-9_-]+$/u.test(value);

const invalidProfile = (): ChatGPTError =>
  new ChatGPTError(500, "The saved ChatGPT connection is invalid.");

const decode = (payload: string): ChatGPTProfile => {
  const value: unknown = JSON.parse(payload);
  if (!record(value) || !issuedClientId(value.clientId)) {
    throw invalidProfile();
  }
  const {
    clientId,
    subject,
    email,
    idToken,
    accessToken,
    refreshToken,
    expiresAt,
    earliestRefreshAt,
  } = value;
  const registration = {
    clientId,
    ...(typeof subject === "string" ? { subject } : {}),
    ...(typeof email === "string" ? { email } : {}),
    ...(value.needsConsent === true ? { needsConsent: true } : {}),
  };
  if (accessToken === undefined && refreshToken === undefined) {
    return registration;
  }
  if (
    typeof subject !== "string" ||
    !subject ||
    typeof email !== "string" ||
    typeof idToken !== "string" ||
    !idToken ||
    typeof accessToken !== "string" ||
    !accessToken ||
    typeof refreshToken !== "string" ||
    !refreshToken ||
    typeof expiresAt !== "number" ||
    !Number.isFinite(expiresAt) ||
    typeof earliestRefreshAt !== "number" ||
    !Number.isFinite(earliestRefreshAt) ||
    !Array.isArray(value.scopes) ||
    !value.scopes.every((scope: unknown) => typeof scope === "string")
  ) {
    throw invalidProfile();
  }
  return {
    ...registration,
    subject,
    email,
    idToken,
    accessToken,
    refreshToken,
    expiresAt,
    earliestRefreshAt,
    scopes: value.scopes,
  };
};

const readProfile = (db: DatabaseSync): ChatGPTProfile | undefined => {
  if (!db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'profile'").get()) {
    return undefined;
  }
  const row = db.prepare("SELECT payload FROM profile WHERE id = 1").get();
  if (row === undefined) {
    return undefined;
  }
  if (typeof row.payload !== "string") {
    throw invalidProfile();
  }
  return decode(row.payload);
};

// SQLite serializes refresh and sign-out even if two dev servers share the checkout.
// Wait asynchronously so a transaction that is waiting on OpenAI can finish.
const begin = async (db: DatabaseSync): Promise<void> => {
  const deadline = Date.now() + LOCK_WAIT_MS;
  for (;;) {
    try {
      db.exec("BEGIN IMMEDIATE");
      return;
    } catch (error) {
      if (!record(error) || error.errcode !== SQLITE_BUSY || Date.now() >= deadline) {
        throw error;
      }
      await setTimeout(LOCK_RETRY_MS);
    }
  }
};

export const createChatGPTStore = (directory: string) => {
  const path = join(directory, DATABASE);
  const open = (write: boolean): DatabaseSync | undefined => {
    try {
      if (write) {
        mkdirSync(directory, { mode: 0o700, recursive: true });
      }
      const folder = lstatSync(directory);
      if (!folder.isDirectory() || (folder.mode & 0o077) !== 0) {
        throw new ChatGPTError(500, "The local ChatGPT session folder must be private (mode 700).");
      }
      if (write) {
        try {
          closeSync(openSync(path, "wx", 0o600));
        } catch (error) {
          if (!record(error) || error.code !== "EEXIST") {
            throw error;
          }
        }
      }
      const file = lstatSync(path);
      if (!file.isFile() || (file.mode & 0o077) !== 0) {
        throw new ChatGPTError(500, "The local ChatGPT session file must be private (mode 600).");
      }
      return new DatabaseSync(path, { readOnly: !write });
    } catch (error) {
      if (!write && record(error) && error.code === "ENOENT") {
        return undefined;
      }
      throw error;
    }
  };
  return {
    read(): ChatGPTProfile | undefined {
      using db = open(false);
      return db && readProfile(db);
    },
    async update<T>(
      operation: (
        current: ChatGPTProfile | undefined,
        save: (profile: ChatGPTProfile | undefined) => void,
      ) => Promise<T> | T,
    ): Promise<T> {
      using db = open(true);
      if (!db) {
        throw new ChatGPTError(500, "Could not open local ChatGPT session storage.");
      }
      await begin(db);
      db.exec(
        "PRAGMA secure_delete = ON; CREATE TABLE IF NOT EXISTS profile (id INTEGER PRIMARY KEY, payload TEXT NOT NULL)",
      );
      const result = await operation(readProfile(db), (profile) => {
        if (profile === undefined) {
          db.exec("DELETE FROM profile WHERE id = 1");
        } else {
          db.prepare("INSERT OR REPLACE INTO profile (id, payload) VALUES (1, ?)").run(
            JSON.stringify(profile),
          );
        }
      });
      db.exec("COMMIT");
      return result;
    },
  };
};
