import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export async function handleLoginRoutes(req,res,{db,body,send,digest,cleanUser,userFor}){
  const url=new URL(req.url,'http://localhost');
      if(req.method==='POST'&&url.pathname==='/api/login'){const b=await body(req),u=db.prepare('SELECT * FROM users WHERE username=? AND active=1').get(String(b.username||'').toLowerCase());if(!u)return send(res,401,{error:'Invalid username or password.'});const hash=scryptSync(String(b.password||''),u.salt,64);if(!timingSafeEqual(hash,Buffer.from(u.password_hash,'hex')))return send(res,401,{error:'Invalid username or password.'});const token=randomBytes(32).toString('hex');db.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)').run(digest(token),u.id,Date.now()+8*60*60*1000);return send(res,200,{user:cleanUser(u)},{'set-cookie':`yos_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800`});}
      if(req.method==='POST'&&url.pathname==='/api/logout'){const user=userFor(req);if(user)db.prepare('DELETE FROM sessions WHERE user_id=?').run(user.id);return send(res,200,{ok:true},{'set-cookie':'yos_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'});}
  return false;
}
