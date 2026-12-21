import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError, createAuthMiddleware, getSessionFromCtx } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { MongoClient, ObjectId } from "mongodb";
import { DEMO_ACCOUNTS } from "./auth-errors";

const cache = globalThis as typeof globalThis & { khayalAuthMongo?: MongoClient };
const client = (cache.khayalAuthMongo ??= new MongoClient(process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017", { maxPoolSize: 5, minPoolSize: 0, maxIdleTimeMS: 30_000 }));
const db = client.db(process.env.DB_NAME ?? "khayal_dev");
const siteUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";

export function connectAuthDb() {
  return client.connect();
}

const DEMO_EMAILS = new Set<string>(Object.values(DEMO_ACCOUNTS).map((account) => account.email));
const SHARED_LOCKED = new Set(["/change-password", "/change-email", "/delete-user", "/set-password", "/revoke-other-sessions", "/revoke-sessions"]);

const googleReady = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  session: { cookieCache: { enabled: true, maxAge: 2 * 60 } },
  // on in production; the CI test run turns it off because the suites sign in many test accounts within seconds
  rateLimit: { enabled: process.env.AUTH_RATE_LIMIT !== "off" && process.env.NODE_ENV === "production" },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    autoSignIn: true,
  },
  socialProviders: googleReady
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID!,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          prompt: "select_account",
        },
      }
    : {},
  user: {
    deleteUser: {
      enabled: true,
      beforeDelete: async (user) => {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/${user.id}/erase`, {
          method: "POST",
          headers: { "x-internal-secret": process.env.INTERNAL_SECRET ?? "" },
        }).catch(() => null);
        if (!res?.ok) {
          const body = res ? await res.json().catch(() => null) : null;
          throw new APIError("BAD_REQUEST", { message: body?.message ?? "We could not close your account right now. Please try again." });
        }
      },
    },
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "user", input: false },
      sellerStatus: { type: "string", required: false, input: false },
      accountType: { type: "string", required: false, input: true },
      businessName: { type: "string", required: false, input: false },
      makesArt: { type: "boolean", required: false, input: false },
      artistVerified: { type: "boolean", required: false, input: false },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (SHARED_LOCKED.has(ctx.path)) {
        const session = await getSessionFromCtx(ctx).catch(() => null);
        if (session && DEMO_EMAILS.has(session.user.email)) {
          throw new APIError("FORBIDDEN", { message: "This is a shared demo account, so its password and account cannot be changed. Create your own account to try this." });
        }
        return;
      }
      if (ctx.path !== "/sign-up/email") return;
      const password = String((ctx.body as { password?: unknown } | undefined)?.password ?? "");
      if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
        throw new APIError("BAD_REQUEST", { message: "Password must be at least 6 characters with an uppercase and a lowercase letter" });
      }
    }),
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user, context) => {
          const artist = context?.path === "/sign-up/email" && user.accountType === "seller";
          return {
            data: {
              ...user,
              role: "user",
              sellerStatus: null,
              makesArt: artist,
              accountType: undefined,
            },
          };
        },
      },
      update: {
        before: async (user) => {
          const { accountType, role, sellerStatus, ...rest } = user as Record<string, unknown>;
          return { data: rest };
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          const user = ObjectId.isValid(session.userId)
            ? await db.collection("user").findOne({ _id: new ObjectId(session.userId) }, { projection: { isBanned: 1, sampleHidden: 1 } })
            : null;
          if (user?.sampleHidden) {
            throw new APIError("FORBIDDEN", { message: "The demo accounts are switched off while Khayal is live. Create your own account to join." });
          }
          if (user?.isBanned) {
            throw new APIError("FORBIDDEN", { message: "Your account has been suspended. Contact support for help." });
          }
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: siteUrl,
        audience: siteUrl,
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          name: user.name,
          image: user.image ?? null,
          role: (user as { role?: string }).role ?? "user",
        }),
      },
    }),
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
