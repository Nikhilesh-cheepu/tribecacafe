import "dotenv/config";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "./contract.d.js";
import contractJson from "./contract.json" with { type: "json" };
import { resolveDatabaseUrl } from "@/lib/resolve-database-url";

export const contract = contractFromJson<Contract>(contractJson);

type Db = ReturnType<typeof postgres<Contract>>;

const globalForDb = globalThis as unknown as { __tribecaDb?: Db };

function createDb(): Db {
  const url = resolveDatabaseUrl();
  if (!url) {
    throw new Error(
      "Database URL missing. Set DATABASE_PUBLIC_URL (Vercel/local) and/or DATABASE_URL.",
    );
  }
  return postgres({
    contract,
    url,
  });
}

/** Lazy client — avoids empty-URL crash during `next build` page collection. */
export const db: Db = new Proxy({} as Db, {
  get(_target, prop, receiver) {
    const client = globalForDb.__tribecaDb ?? createDb();
    if (process.env.NODE_ENV !== "production") {
      globalForDb.__tribecaDb = client;
    } else if (!globalForDb.__tribecaDb) {
      globalForDb.__tribecaDb = client;
    }
    const value = Reflect.get(client as object, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
