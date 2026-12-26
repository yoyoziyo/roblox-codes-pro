import {allowedMethods,requireAdmin,send,handleError} from "./_lib.js";
import seed from "./_charts.js";
import index from "../../data/index.json" with {type:"json"};
import fs from "node:fs/promises";
import path from "node:path";

export default async function handler(req,res){
  if(!allowedMethods(req,res,["GET"]))return;
  try{
    await requireAdmin(req);
    const ids=await Promise.all(index.games.map(async ({slug})=>{
      const game=JSON.parse(await fs.readFile(path.join(process.cwd(),"data/games",slug+".json"),"utf8"));
      return game.robloxUrl.match(/games\/(\d+)/)?.[1];
    }));
    send(res,200,{ids,rows:seed.filter(row=>!ids.includes(row.id))});
  }catch(error){handleError(res,error)}
}
