import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client.js";
import express from "express";


const connectionString = `${process.env.DATABASE_URL}`;
const adapter = new PrismaPg({ connectionString,ssl: {
    rejectUnauthorized: false  // ← this is what's missing
  },
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000, });
const client = new PrismaClient({
  adapter,
  log: ["query", "info", "warn", "error"],
});

// async function main(){
//   const user = await client.user.createMany({
//     data: [
//       { username: "Alice", password: "alice@localhost",age: 30,city: "New York" },
//       { username: "Bob", password: "bob@localhost",age: 25,city: "Los Angeles" },
//     ],
//   });
//  console.log(user)
//   console.log("done")
// }

// main();

// async function deleteUser(){
//     await client.user.delete({
//         where: {
//             username: "Alice"
//         }
//     })
// }

// deleteUser().then(() => {
//     console.log("User deleted successfully");
// })
// .catch((error) => {
//     console.error("Error deleting user:", error);
// })

// async function updateUser(){
//     await client.user.update({
//         where: {
//             username: "Bob"
//         },
//         data: {
//             age: 26,
//             city: "San Francisco"
//         }
//     })
// }

// updateUser().then(() => {
//     console.log("User updated successfully");
// })
// .catch((error) => {
//     console.error("Error updating user:", error);
// })

// async function findUsers(){
//     const users = await client.user.findFirst({
//             where: {
//                 username: "Bob"
//             },
//             include:{
//              todo: true
//             }
//     });
//     console.log(users);
// }

// findUsers().then(() => {
//     console.log("Users retrieved successfully");
// })
// .catch((error) => {
//     console.error("Error retrieving users:", error);
// })

const app = express();
app.use(express.json());


app.post("/users", async (req, res) => {
    try {
        const { username, password, age, city } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await client.user.create({
            data: {
                username,
                password: hashedPassword,
                age,
                city,
            },
        });

        res.status(201).json(newUser);


    } catch (error) {
        console.error("Error creating user:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

app.get("/users", async (req, res) => {
  try {
    const users = await client.user.findMany({
      include: {
        todo: true,
      },
    });
    res.json(users);
  } catch (error) {
    console.error("Error retrieving users:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get("/users/:id/todos", async (req, res) => {
  try {
    //add pagination and sorting and filteing
    const {
      page = "1",
      limit = "10",
      sortBy = "id",
      order = "asc",
      completed,
      search,
    } = req.query;

    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    const user = await client.user.findFirst({
      where: {
        id: Number(req.params.id),
      },
      select: {
        id: true,
        username: true,
        age: true,
        city: true,
        todo: {
          where: {
            // Filtering
            ...(completed !== undefined && { completed: completed === "true" }),
            ...(search && {
              title: {
                contains: search as string,
                mode: "insensitive", // case-insensitive search
              },
            }),
          },
          // Sorting
          orderBy: {
            [sortBy as string]: order === "asc" ? "asc" : "desc",
          },
          // Pagination
          skip,
          take: limitNum,
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Total count for pagination metadata
    const totalTodos = await client.todo.count({
      where: {
        userId: Number(req.params.id),
        ...(completed !== undefined && { completed: completed === "true" }),
        ...(search && {
          title: { contains: search as string, mode: "insensitive" },
        }),
      },
    });

    res.json({
      user,
      pagination: {
        total: totalTodos,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(totalTodos / limitNum),
      },
    });
  } catch (error) {
    console.error("Error retrieving user:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
