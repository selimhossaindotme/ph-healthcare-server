import app from "./app";
import { prisma } from "./app/lib/prisma";

const bootstrap = async () => {
  try {
    // connect to the database or perform any other async operations here if needed
    prisma.$connect()
    console.log("Connected to the database successfully.");
    // Start the server

    app.listen(5000, () => {
      console.log(`Server is running on http://localhost:${5000}`);
    });
  } catch (error) {
    console.error("Error starting the server:", error);
  }
};

bootstrap();
