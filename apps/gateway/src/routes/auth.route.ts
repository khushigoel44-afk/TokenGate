import express from "express";
import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
const router = express.Router() as Router;
router.use(express.json());
import { client } from "@repo/db/client";

router.post("/signup", async (req,res)=>{
    try{
        const name = req.body.name;
        const email = req.body.email;
        const password = req.body.password;
        if(!name || !email) {
            res.status(403).json({
                message: "Kindly Enter all the details!"
            })
            return
        }
        const uservalid = await client.tenant.findFirst({
            where: { name: name }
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
                name: name,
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

router.post("/login", async (req,res)=>{
    const name = req.body.name;
    const email = req.body.email;
    const password = req.body.password;
    if(!name || !email) {
        res.status(403).json({
            message: "Enter All the Required Data!"
        })
        return;
    }
    const validname = await client.tenant.findFirst({
        where: { name: name }
    })
    if(!validname) {
        res.status(403).json({
            message: "User does not exist. Signup First!"
        })
        return;
    }
    const tenantidvalidate = await client.tenant.findFirst({
        where: { email: email }
    })
    if(!tenantidvalidate) {
        res.status(403).json({
            message: "Email not present in the records.. Signup First!"
        })
        return;
    }
    const jwtsec = process.env.JWT_SECRET;
    if(!jwtsec){
        res.status(403).json({
            message: "jwt secret does not exist!"
        })
        return;
    }
    const token = jwt.sign({
        tenantid: tenantidvalidate.tid
    }, jwtsec)

    res.send({
        message: "User Logged IN Successfully!",
        token
    })
})

export default router;