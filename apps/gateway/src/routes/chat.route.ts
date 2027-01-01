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
        const { prompt, model: requestedmodel, stream } = req.body as {
            prompt?: string,
            model?: string,
            stream?: boolean
        }
        if(!prompt || typeof prompt!== 'string'){
            res.status(403).json({
                message: "Provide prompt (string).."
            })
            return;
        }
        console.log("********")
        console.log(prompt)
        const apirecordkey = res.locals.apikey_final;
        console.log(apirecordkey);
        const recordpolicy = res.locals.activepolicy;
        console.log(recordpolicy);
        const model = requestedmodel || recordpolicy.simple_model;
        console.log(model);

        if(stream){
            res.setHeader("Content-Type", "text/event-stream");
            res.setHeader("Cache-Control", "no-cache, no-transform");
            res.setHeader("X-Accel-Buffering", "no");
            res.setHeader("Connection", "keep-alive");
            res.flushHeaders();

            let closedconnection = false;
            req.on("close", ()=>{
                closedconnection = true;
            })

            const rresult = await llmresponsegenerate(
                prompt,
                recordpolicy.maxtoken,
                model,
                (rawsseblock)=>{
                    if(!closedconnection) res.write(rawsseblock);
                }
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

            if(!closedconnection){
                res.write(
                    `data: ${JSON.stringify({
                        done: true,
                        usage: {
                            prompttoken: rresult.prompt_token,
                            completiontoken: rresult.completion_token,
                            cost_used: cost,
                            latency
                        }
                    })}\n\n`
                );
                res.end();
            } 
            return;
        } else{
                const rresult = await llmresponsegenerate(
                    prompt,
                    recordpolicy.maxtoken,
                    model,
                    () => {}
                )
                const cost = calculatecost(
                    rresult.model,
                    rresult.prompt_token,
                    rresult.completion_token,
                )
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
            } 

    } catch(err){
        console.error("chat endpoints error: ", err);
        if(res.headersSent){
            res.end();
            return;
        }

        res.status(500).json({
        message: "Some server (llm) side error!"
    })
    return;
    }
})

export default router;