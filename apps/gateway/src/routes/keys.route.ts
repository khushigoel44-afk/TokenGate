import { Router } from "express";
import express from "express";
import { authmiddleware } from "../middleware/auth.js";
import { generateapikey } from "../utils/apikey.js";
import { client } from "@repo/db/client";
const router = express.Router() as Router;

router.post("/keys", authmiddleware, async (req, res)=>{
    try{
        const tenantid = res.locals.tenantid;
        const { rawkey, hashedkey } = generateapikey();
        const data = await client.apiKey.create({
            data: {
                keyhash: hashedkey,
                tenantid: tenantid,
                isActive: true,
                routingpolicy: {
                    create: {
                        tenantid: tenantid,
                        simple_model: "gemini-3.5-flash-lite",   
                        complex_model: "gemini-3.8-flash",       
                        fallback_model: "gemini-3.1-flash-lite",
                        maxtoken: 1024,
                        isActive: true
                    }
                }
            }
        })
        res.status(200).json({
            message: "Api key generated successfully!",
            rawkey
        })
    } catch(err){
        res.status(500).json({
            message: "Api key cannot be fetched!"
        })
        return;
    }
})

export default router;