// One migration for the existing shared journal. The second row is a private
// pre-migration snapshot, never exposed by the progress endpoint.
export function restartReviews(state, now) {
  const date = new Intl.DateTimeFormat("sv-SE",{
    timeZone:"Africa/Casablanca", year:"numeric",month:"2-digit",day:"2-digit"
  }).format(new Date(now));
  const {chunkBatch,...other}=state;
  return {...other,start:date,reviewEpoch:now,cards:state.cards.map(card=>{
    const copy={...card};
    for(const key of ["memoryStep","retryChunk","learningStep","relearnDays","recallDay"]) delete copy[key];
    return {...copy,reviews:0,lapses:0,interval:0,ease:2.5,lastReviewedAt:null,
      lastRating:null,lastLevel:null,dueAt:now};
  })};
}

export function migrateJournal(storage, now=Date.now()){
  const sql=storage.sql;
  if(sql.exec("SELECT id FROM progress WHERE id = 2").toArray().length) return;
  storage.transactionSync(()=>{
    const [row]=sql.exec("SELECT version, data FROM progress WHERE id = 1").toArray();
    if(!row) return;
    const state=JSON.parse(row.data);
    if(state.reviewEpoch || state.start!=="2026-12-09") return;
    const data=JSON.stringify(restartReviews(state,now));
    if(new TextEncoder().encode(data).length>1500000) throw Error("Journal trop volumineux");
    sql.exec("INSERT INTO progress VALUES (2, ?, ?)",row.version,row.data);
    sql.exec("UPDATE progress SET version = version + 1, data = ? WHERE id = 1",data);
  });
}
