import { scryptSync, randomBytes, timingSafeEqual } from 'node:crypto';

export async function handlePasswordChangeRoute(req,res,{db,user,send,body,audit}){
  const url=new URL(req.url,'http://localhost');
      if(req.method==='POST'&&url.pathname==='/api/change-password'){const b=await body(req),row=db.prepare('SELECT * FROM users WHERE id=?').get(user.id);const old=scryptSync(String(b.currentPassword||''),row.salt,64);if(!timingSafeEqual(old,Buffer.from(row.password_hash,'hex')))return send(res,400,{error:'Current password does not match.'});if(String(b.newPassword||'').length<12)return send(res,400,{error:'Use at least 12 characters.'});const salt=randomBytes(16).toString('hex');db.prepare('UPDATE users SET salt=?,password_hash=?,must_change=0 WHERE id=?').run(salt,scryptSync(b.newPassword,salt,64).toString('hex'),user.id);audit(user,'Changed password',user.id);return send(res,200,{ok:true});}
  return false;
}
