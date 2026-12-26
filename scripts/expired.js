export function updateExpired(previous,next){
  const active=new Set(next.codes);
  const removed=(previous.codes||[]).filter(c=>!active.has(c));
  const expired=(removed.length?removed:previous.expiredCodes||[]).filter(c=>!active.has(c));
  if(expired.length&&next.codeStatus!=="no-code-system")next.expiredCodes=[...new Set(expired)];
  else delete next.expiredCodes;
}
