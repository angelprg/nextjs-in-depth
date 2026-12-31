import "server-only";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { setTimeout } from "node:timers/promises";
import { createClient } from "redis";
import { readSettings } from "./settings";

function connect() {
  const client = createClient({
    url: readSettings().redisUrl,
    // Without a connection, fail at once instead of collecting commands for later.
    disableOfflineQueue: true,
  });
  // Without this line, Node.js would stop the server after an error.
  client.on("error", (error) => {
    console.error("Redis:", error);
  });
  // From now on, the client connects again by itself whenever it has to.
  void client.connect();
  return client;
}

// `pnpm dev` loads this file again after each change. The connection should survive that.
const keeper = globalThis as { redis?: ReturnType<typeof connect> };

/** One connection for the whole server. It is made when somebody needs it first. */
export async function redis() {
  const client = (keeper.redis ??= connect());
  // `once` waits for the event, and throws after an error or when the time is over.
  if (!client.isReady) await once(client, "ready", { signal: AbortSignal.timeout(2000) });
  return client;
}

const LOCK_MS = 10_000;

// Redis runs a script without anything in between. The lock may have ended by itself, and
// belong to somebody else by now. Then we must not remove it.
const UNLOCK = `if redis.call("GET", KEYS[1]) == ARGV[1] then return redis.call("DEL", KEYS[1]) end`;

/**
 * Runs `work` while nobody else does so for the same name, in any process. The lock ends after
 * ten seconds, in case that this process disappears. So `work` has to be faster.
 */
export async function withLock<Value>(name: string, work: () => Promise<Value>): Promise<Value> {
  const client = await redis();
  const key = `lock:${name}`;
  const owner = randomUUID();

  const giveUpAt = Date.now() + LOCK_MS;
  // NX: only if the key does not exist. PX: Redis deletes it after so many milliseconds.
  const onlyIfFree = {
    condition: "NX",
    expiration: { type: "PX", value: LOCK_MS },
  } as const;
  while ((await client.set(key, owner, onlyIfFree)) === null) {
    if (Date.now() > giveUpAt) throw new Error(`Could not get the lock ${name}`);
    await setTimeout(25);
  }

  try {
    return await work();
  } finally {
    await client.eval(UNLOCK, { keys: [key], arguments: [owner] });
  }
}
