import { drizzle } from 'drizzle-orm/d1'
import * as schema from './schema'

export const createDb = (db: D1Database) => {
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/e586b82b-ac42-4a15-8ab2-e7106ca5f4a5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'drizzle.ts:5',message:'createDb called',data:{dbParam:!!db,dbType:typeof db,dbKeys:db?Object.keys(db).slice(0,10):null},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'A,C,D'})}).catch(()=>{});
  // #endregion
  const result = drizzle(db, { schema })
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/e586b82b-ac42-4a15-8ab2-e7106ca5f4a5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'drizzle.ts:10',message:'drizzle returned',data:{resultExists:!!result,resultType:typeof result,resultKeys:result?Object.keys(result).slice(0,10):null},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'D'})}).catch(()=>{});
  // #endregion
  return result
}
