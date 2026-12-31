import { Router } from "express";
import { client } from "@repo/db/client";
import express from "express";
import { calculatecost } from "../utils/cost.js";
import { llmresponsegenerate } from "../utils/llm.js";
import { validateapi } from "../middleware/validateapikey.js";

const router = express.Router() as Router;

router.post("/chat", validateapi, async (req, res)=>{
    const starttime = Date.now();
    try{
        const { prompt, model: requestedmodel } = req.body as {
            prompt?: string,
            model?: string
        }
        if(!prompt || typeof prompt!== 'string'){
            res.status(403).json({
                message: "Provide prompt (string).."
            })
            return;
        }
        const apirecordkey = res.locals.apikey_final;
        const recordpolicy = res.locals.activepolicy;
        const model = requestedmodel || recordpolicy.simple_model;

        const rresult = await llmresponsegenerate(
            prompt,
            recordpolicy.maxtoken,
            model
        )

        const cost = calculatecost(
            rresult.model,
            rresult.prompt_token,
            rresult.completion_token
        )

        const latency = Date.now() - starttime;
        
        const data = await client.usageLedger.create({
            data: {
                tenantid: apirecordkey.tid, 
                apikeyid:apirecordkey.aid,
                routingid: recordpolicy.rid,
                model: rresult.model,
                prompttoken: rresult.prompt_token,
                completiontoken: rresult.completion_token,
                actualcost: cost,
                savedcost: "0.000000",
                cacheHit: false
            }
        })
        res.json({
            model: rresult.model,
            reply: rresult.reply,
            usage: {
                prompttoken: rresult.prompt_token,
                completiontoken: rresult.completion_token,
                cost_usd: cost,
                latency: latency
            }

        })


    } catch(err){
        res.status(403).json({
            message: "Some problem with the endpoint"
        })
        return;
    }
})

export default router;