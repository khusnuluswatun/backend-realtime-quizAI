import "./config/env";
import http from "http";
import app from "./app";
import { env } from "./config/env";
import { db } from "./config/db";
import { initSocket } from "./socket/index";

const PORT = env.PORT;

async function main() {
  try {
    await db.$connect();
    console.log("Database terhubung");

    // buat HTTP server dari Express
    const httpServer = http.createServer(app);

    initSocket(httpServer);
    console.log("Socket.io siap");

    httpServer.listen(PORT, () => {
      console.log(`Server jalan di http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Gagal start server:", err);
    process.exit(1);
  }
}

main();