import { scryptSync } from 'node:crypto';
import { timingSafeEqual } from 'node:crypto';

export async function handleAuthenticatedAccountRoutes(req,res,{db,user,send,body,stateGet,scopedState,projectScopeIds,cleanUser,digest,projectSpecs}){
  const url=new URL(req.url,'http://localhost');
      if(req.method==='GET'&&url.pathname==='/api/bootstrap'){const row=db.prepare('SELECT revision FROM app_state WHERE id=1').get(),full=stateGet(),users=db.prepare('SELECT id,username,display_name,role FROM users WHERE active=1 ORDER BY display_name').all().map(u=>({id:u.id,username:u.username,name:u.display_name,role:u.role}));return send(res,200,{user:cleanUser(user),users,projectSpecs:projectSpecs(),projectAssignments:[...projectScopeIds(full,user)],state:scopedState(full,user),revision:row.revision});}
  return false;
}
