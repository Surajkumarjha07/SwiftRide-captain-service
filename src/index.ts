import express, { Request, Response } from "express";
import dotenv from "dotenv";
import captainRoutes from "./routes/actions.routes.js";
import cookieParser from "cookie-parser";
import rideRoutes from "./routes/rides.routes.js";
import startKafka from "./kafka/index.kafka.js";
import internalRoutes from "./routes/internal.routes.js";
import bulkUpdateLocation from "./utils/bulkUpdate.js";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req: Request, res: Response) => {
    res.send("Hello! I am captain-service");
})

// start kafka
await startKafka();

// timely updates the location in the database
bulkUpdateLocation();

app.use("/actions", captainRoutes);
app.use("/rides", rideRoutes);
app.use("/internal", internalRoutes);

app.listen(Number(process.env.CAPTAIN_SERVICE_PORT) || 4002, () => {
    console.log("Captain service is running!");
})