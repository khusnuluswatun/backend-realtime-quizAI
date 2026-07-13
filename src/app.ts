import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env";
import authRouter from "./modules/auth/auth.router";
import { errorHandler } from "./middlewares/error.middleware";
// import { authenticate } from "./middlewares/auth.middleware";
// import { requireRole } from "./middlewares/role.middleware";
import materiRouter from "./modules/materi/materi.router";
import kuisRouter from "./modules/kuis/kuis.router";
import sesiRouter from "./modules/sesi/sesi.router";
import hasilRouter from "./modules/hasil/hasil.router";


const app = express();

app.use(helmet());
//app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(cors({ origin: "*", credentials: false }));
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.json({ message: "LabLearn API is running..." });
});


app.use("/api/auth", authRouter);

app.use("/api/materi", materiRouter);

app.use("/api/kuis", kuisRouter);
app.use("/api/sesi", sesiRouter);

app.use("/api/hasil", hasilRouter);

app.use(errorHandler);

export default app;