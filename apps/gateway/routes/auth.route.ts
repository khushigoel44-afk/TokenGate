import express from "express";
import { Router } from "express";
import bcrypt from "bcrypt";
const router = express.Router() as Router;
router.use(express.json());
import { client } from "@repo/db/client";

router.post("/signup", async (req,res)=>{
    try{
        const company_name = req.body.company_name;
        const email = req.body.email;
        const password = req.body.password;
        if(!company_name || !email) {
            res.status(403).json({
                message: "Kindly Enter all the details!"
            })
            return
        }
        const uservalid = await client.tenant.findFirst({
            where: { name: company_name }
        })
        if(uservalid) {
            res.status(403).json({
                message: "User Alreday Exists!"
            })
            return
        }
        const emailvalid = await client.tenant.findFirst({
            where: { email: email }
        })
        if(emailvalid) {
            res.status(403).json({
                message: "Email Alreday Registered!"
            })
            return
        }
        const hashedpass = await bcrypt.hash(password, 10);
        const user = await client.tenant.create({
            data: {
                name: company_name,
                email: email,
                passwordHash: hashedpass
            }
        })
        res.send({
            message: "User Registered Successfully!",
            user
        })
    } catch(err){
        res.status(403).json({
            message: "Some Error Occurred!",
            err
        })
    }
})

// app.post("/login", (req,res)=>{
//     const company_name = req.body.company_name;
//     const email = req.body.email;
//     const password = req.body.password;
// })

export default router;