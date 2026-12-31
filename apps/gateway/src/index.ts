import dotenv from "dotenv";
dotenv.config();
import express from "express";
import signup from "./routes/auth.route.js";
import login from "./routes/auth.route.js";
import chat from "./routes/chat.route.js";

const app = express();

app.use(express.json());

app.use("/v1/auth", signup);
app.use("v1/auth", login);
app.use("v1/auth", chat);

app.listen(4000, ()=>{
    console.log("Listening on Port 4000!")
    console.log(process.env.DATABASE_URL)
})