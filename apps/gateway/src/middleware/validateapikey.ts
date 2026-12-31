import { Request, Response, NextFunction } from "express";
import { client } from "@repo/db/client";
import { hashedkeyfunction } from "../utils/apikey.js";

export async function validateapi(
    req: Request,
    res: Response,
    next: NextFunction
){
    try{
        const apikey = req.headers.authorization;
        if(!apikey || !apikey.startsWith("Bearer ")){
            res.status(403).json({
                message: "Api Key Not provided!"
            })
            return;
        }
        const hash = apikey.slice(7).trim();
        if(!hash){
            res.status(403).json({
                message: "Empty Virtual Key provided!"
            })
            return;
        }
        const hashedvalue = hashedkeyfunction(hash);
        const apikeyvalue = await client.apiKey.findFirst({
            where: { keyhash: hashedvalue },
            include: {
                tenant: true,
                routingpolicy: {
                    where: {
                        isActive: true,
                    },
                    take: 1
                }
            }
        })
        if(!apikeyvalue || !apikeyvalue.isActive || apikeyvalue.revokedAt){
            res.status(403).json({
                message: "Api key not active or revoked!"
            })
            return;
        }
        const activepolicy_key = apikeyvalue.routingpolicy[0];
        if(!activepolicy_key){
            res.status(403).json({
                message: "No active routing found for this api key!"
            })
            return;
        }

        res.locals.apikey_final = apikeyvalue;
        res.locals.activepolicy = activepolicy_key;

        next();
    } catch(err){
        res.status(500).json({
            message: "Failed to Validate the api key!",
            err
        })
    }

}

