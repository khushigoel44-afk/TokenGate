import jwt, { JwtPayload } from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";

export interface AuthRequest extends Request{
    name?: String
}

export function authmiddleware(
    req: AuthRequest, 
    res: Response, 
    next: NextFunction
    ){
    const token = req.headers.token as string | undefined;
    if(!token){
        res.status(403).json({
            message: "No Token Detected!"
        })
        return;
    }
    const jwtsec = process.env.JWT_SECRET;
    if(!jwtsec){
        res.status(403).json({
            message: "Expired/invalid token entered!"
        })
        return;
    }
    const val = jwt.verify(token, jwtsec) as JwtPayload;
    console.log(val);
    const name = val.name;
    console.log(name);
    if(!name){
        res.status(403).json({
            message: "Some Malformed Data Entered!"
        })
        return;
    }
    req.name = name;
    next();
}
