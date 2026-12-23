import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";

export const authentifier: RequestHandler = (req, res, next) =>{
    try{
        const authorization = req.headers.authorization;

        if(!authorization || !authorization.startsWith("Bearer")){
            return res.status(401).json({
                message: "Authentification nécessaire",
            });
  }
            const token = authorization.split(" ")[1];

            const jwtSecret = process.env.JWT_SECRET;


            if(!jwtSecret){
                console.error("JWT_SECRET non configurée")
                return res.status(500).json({
                    message: "Erreur de configuration du serveur.",
                });
            }

            const decoded = jwt.verify(token, jwtSecret);

            if (typeof decoded === "string" || typeof decoded.userId !== 'number'){

                return res.status(401).json({
                    message: "Token invalide",
                });
            }

            res.locals.userId = decoded.userId;
            next();

        } catch (error) {
    return res.status(401).json({
      message: "Token invalide ou expiré.",
    });

    }
}