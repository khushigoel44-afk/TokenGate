import express from "express";
const app = express();
app.post("/signup", (req, res) => {
    const company_name = req.body.company_name;
    const email = req.body.email;
    const password = req.body.password;
});
app.post("/login", (req, res) => {
});
