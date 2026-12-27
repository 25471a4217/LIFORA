
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";

const databaseUrl = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!databaseUrl || !authToken) {
  throw new Error("Turso DATABASE_URL or AUTH_TOKEN is missing in .env");
}

const adapter = new PrismaLibSQL({
  url: databaseUrl,
  authToken: authToken,
});

export const prisma = new PrismaClient({ adapter });

export async function connectDatabase() {
  await prisma.$connect();
  console.log("✅ Connected to Turso Database");
}



