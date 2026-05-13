import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";
const connectionString = `${process.env.DATABASE_URL}`;
const pool = new Pool({ connectionString ,ssl: { rejectUnauthorized: false }, });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });


async function createDummyUsers(){
    await prisma.user.create({
        data:{
            username: "Alice123",
            password: "alice@localhost",
            age: 30,
            city: "New York",
            todo:{
                create:{
                    title: "My first todo",
                    // description: "This is my first todo",
                    // isDone: false,
                }
            }
        }
    })
}

createDummyUsers()