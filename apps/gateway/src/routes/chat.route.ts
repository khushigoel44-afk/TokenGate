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
        console.log(apirecordkey);
        const recordpolicy = res.locals.activepolicy;
        console.log(recordpolicy);
        const model = requestedmodel || recordpolicy.simple_model;
        console.log(model);

        const rresult = await llmresponsegenerate(
            prompt,
            recordpolicy.maxtoken,
            model
        )
        console.log(rresult);

        const cost = calculatecost(
            rresult.model,
            rresult.prompt_token,
            rresult.completion_token
        )
        console.log(cost);

        const latency = Date.now() - starttime;
        
        const data = await client.usageLedger.create({
            data: {
                tenantid: apirecordkey.tenantid, 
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
        console.log(data);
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
            message: "Some problem with the endpoint",
            err
        })
        return;
    }
})

export default router;