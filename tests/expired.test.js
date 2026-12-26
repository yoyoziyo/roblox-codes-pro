import test from "node:test";
import assert from "node:assert/strict";
import {updateExpired} from "../scripts/expired.js";
test("only the last removal batch survives edits, excluding reactivated codes",()=>{
  let game={codes:["A","B","C"]};
  for(const [codes,expected] of [[["C"],["A","B"]],[["C"],["A","B"]],[["C","A"],["B"]],[["A"],["C"]],[["A","C"],undefined]]){
    const next={codes};
    updateExpired(game,next);
    assert.deepEqual(next.expiredCodes,expected);
    game=next;
  }
});
