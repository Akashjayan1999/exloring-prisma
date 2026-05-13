import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
const connectionString = `${process.env.DATABASE_URL}`;
const adapter = new PrismaPg({ connectionString, ssl: {
        rejectUnauthorized: false // ← this is what's missing
    },
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000, });
const client = new PrismaClient({
    adapter,
    log: ["query", "info", "warn", "error"],
});
async function createDummyUsers() {
    await client.user.create({
        data: {
            username: "Alice",
            password: "alice@localhost",
            age: 30,
            city: "New York",
            todo: {
                create: {
                    title: "My first todo",
                    description: "This is my first todo",
                    isDone: false,
                }
            }
        }
    });
}
createDummyUsers();
//# sourceMappingURL=seed.js.map