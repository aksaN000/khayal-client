import { MongoClient } from "mongodb";
import { auth } from "../src/lib/auth";
import { DEMO_ACCOUNTS } from "../src/lib/auth-errors";

const ACCOUNTS = [
  { ...DEMO_ACCOUNTS.user, name: "Nusrat Jahan", role: "user", sellerStatus: null, city: "Dhaka", address: "House 12, Road 4, Dhanmondi, Dhaka" },
  { ...DEMO_ACCOUNTS.seller, name: "Tahmina Rahman", role: "seller", sellerStatus: "approved", city: "Rajshahi", address: "Rong Atelier, Shaheb Bazar, Rajshahi" },
  {
    email: process.env.ADMIN_EMAIL ?? "",
    password: process.env.ADMIN_PASSWORD ?? "",
    name: "Khayal Admin",
    role: "admin",
    sellerStatus: null,
    city: "Dhaka",
    address: "Dhaka",
  },
];

async function main() {
  const client = new MongoClient(process.env.MONGODB_URI!);
  await client.connect();
  const users = client.db(process.env.DB_NAME ?? "khayal_dev").collection("user");

  for (const account of ACCOUNTS) {
    if (!account.email || !account.password) {
      console.log(`skipped ${account.email || "admin"}: email or password not set`);
      continue;
    }
    try {
      await auth.api.signUpEmail({ body: { name: account.name, email: account.email, password: account.password } });
      console.log(`created ${account.email}`);
    } catch (error) {
      console.log(`exists ${account.email}: ${(error as Error).message}`);
    }
    await users.updateOne(
      { email: account.email.toLowerCase() },
      { $set: { role: account.role, sellerStatus: account.sellerStatus, city: account.city, address: account.address, isBanned: false, demo: true } },
    );
  }
  await client.close();
  process.exit(0);
}

main();
