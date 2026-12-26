import test from "node:test";
import assert from "node:assert/strict";
import {chooseCampaign,mountPromotion} from "../promotions.js";

test("Roblox join campaigns require a code and the official domain",()=>{
  const pick=url=>chooseCampaign([{id:"oc",url}],"game")?.url;
  const url="https://www.roblox.com/join/ztfin";
  assert.equal(pick(url),url);
  assert.equal(pick("https://www.roblox.com/join/"),undefined);
  assert.equal(pick("https://roblox.com.example/join/ztfin"),undefined);
});

test("Only configured Roblox campaigns rotate, excluding the current game",()=>{
  const first={id:"first",url:"https://www.roblox.com/share?code=test&type=ExperienceDetails"};
  const second={id:"second",url:"https://www.roblox.com/games/123"};
  const list=[{id:"empty",url:""},{id:"other",url:"https://roblox.com.example/games/123"},first,second];
  assert.equal(chooseCampaign(list,"third",()=>0),first);
  assert.equal(chooseCampaign(list,"third",()=>0.99),second);
  assert.equal(chooseCampaign(list,"first"),second);
  assert.equal(chooseCampaign(list.slice(0,2),"third"),undefined);
  mountPromotion({children:[]},undefined,"");
});

test("Manual unit only falls back on explicit unfilled status",()=>{
  let update;
  const children=[];
  const slot={children,append:el=>children.push(el),querySelector:()=>children[1]};
  globalThis.window={};
  globalThis.document={documentElement:{lang:"en"},createElement:()=>({
    dataset:{},style:{},querySelector:()=>({}),addEventListener(){},remove(){children.pop()}
  })};
  globalThis.MutationObserver=class {constructor(cb){update=cb} observe(){}};
  try{
    mountPromotion(slot,{id:"example"},"123");
    for(const status of ["filled","unfill-optimized","unfilled","unfilled","filled"]){
      children[0].dataset.adStatus=status;
      update();
      assert.equal(children.length,status==="unfilled"?2:1);
    }
  }finally{
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.MutationObserver;
  }
});
