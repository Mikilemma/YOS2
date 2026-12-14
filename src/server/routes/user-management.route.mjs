import { randomBytes, scryptSync } from 'node:crypto';

export async function handleUserManagementRoute(req,res,{db,user,send,forbidden,accountSummary,accountRoles,canManageAccountRole,isUserAdministrator,audit,body,stateGet}){
  const url=new URL(req.url,'http://localhost');
      if(url.pathname==='/api/roles'){
        if(user.role!=='Superadministrator')return forbidden(res,'Only a Superadministrator may create custom roles.');
        if(req.method==='GET')return send(res,200,{roles:db.prepare('SELECT id,name,base_role AS baseRole,created_at AS createdAt FROM custom_roles ORDER BY name').all(),baseRoles:accountRoles.filter(role=>role!=='Superadministrator')});
        if(req.method==='POST'||req.method==='PATCH'){
          const b=await body(req),name=String(b.name||'').trim().replace(/\s+/g,' '),baseRole=String(b.baseRole||'');
          if(!/^[\p{L}\p{N}][\p{L}\p{N} .&/_-]{2,59}$/u.test(name)||!accountRoles.includes(baseRole)||baseRole==='Superadministrator'||accountRoles.some(role=>role.toLocaleLowerCase()===name.toLocaleLowerCase()))return send(res,400,{error:'Use a unique role name of 3–60 characters and select a supported permission template.'});
          const editId=req.method==='PATCH'?String(b.id||''):'';
          if(req.method==='PATCH'&&!editId)return send(res,400,{error:'Select a custom role to edit.'});
          if(db.prepare('SELECT 1 FROM custom_roles WHERE name=? COLLATE NOCASE AND id<>?').get(name,editId))return send(res,409,{error:'That custom role already exists.'});
          if(editId){
            const prior=db.prepare('SELECT name,base_role AS baseRole FROM custom_roles WHERE id=?').get(editId);
            if(!prior)return send(res,404,{error:'Custom role not found.'});
            db.exec('BEGIN IMMEDIATE');
            try{
              db.prepare('UPDATE custom_roles SET name=?,base_role=? WHERE id=?').run(name,baseRole,editId);
              if(prior.baseRole!==baseRole){
                db.prepare('UPDATE users SET role=? WHERE custom_role_id=?').run(baseRole,editId);
                db.prepare('DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE custom_role_id=?)').run(editId);
              }
              audit(user,'Edited custom role',editId,{prior,name,baseRole});
              db.exec('COMMIT');
            }catch(error){db.exec('ROLLBACK');throw error;}
            return send(res,200,{role:{id:editId,name,baseRole}});
          }
          const id=randomBytes(18).toString('hex'),createdAt=new Date().toISOString();
          db.exec('BEGIN IMMEDIATE');try{db.prepare('INSERT INTO custom_roles(id,name,base_role,created_by,created_at) VALUES(?,?,?,?,?)').run(id,name,baseRole,user.id,createdAt);audit(user,'Created custom role',id,{name,baseRole});db.exec('COMMIT');}catch(error){db.exec('ROLLBACK');throw error;}
          return send(res,201,{role:{id,name,baseRole,createdAt}});
        }
      }
      if(req.method==='GET'&&url.pathname==='/api/users'){if(!isUserAdministrator(user))return forbidden(res,'Only an authorized system administrator may manage user accounts.');const activeSuperadmin=Boolean(db.prepare("SELECT 1 FROM users WHERE role='Superadministrator' AND active=1 LIMIT 1").get()),hasSuperadminAccount=Boolean(db.prepare("SELECT 1 FROM users WHERE role='Superadministrator' LIMIT 1").get());const rows=db.prepare('SELECT id,username,display_name,role,custom_role_id,active,must_change FROM users ORDER BY active DESC,display_name').all();return send(res,200,{users:rows.map(row=>({...accountSummary(row),manageable:row.id!==user.id&&canManageAccountRole(user.role,row.role,activeSuperadmin)})),assignableRoles:accountRoles.filter(role=>role!=='Superadministrator'||user.role==='Superadministrator'||!hasSuperadminAccount),customRoles:user.role==='Superadministrator'?db.prepare('SELECT id,name,base_role AS baseRole,created_at AS createdAt FROM custom_roles ORDER BY name').all():[]});}
      if(req.method==='POST'&&url.pathname==='/api/users'){
        if(!isUserAdministrator(user))return forbidden(res,'Only an authorized system administrator may manage user accounts.');
        const b=await body(req),action=String(b.action||''),tempPassword=randomBytes(24).toString('base64url');
        if(action==='create'){
          const username=String(b.username||'').trim().toLowerCase(),name=String(b.name||'').trim(),requestedRole=String(b.role||''),customRole=requestedRole.startsWith('custom:')&&user.role==='Superadministrator'?db.prepare('SELECT id,name,base_role FROM custom_roles WHERE id=?').get(requestedRole.slice(7)):null,role=customRole?.base_role||requestedRole;
          const hasSuperadminAccount=Boolean(db.prepare("SELECT 1 FROM users WHERE role='Superadministrator' LIMIT 1").get());
          if(!/^[a-z0-9][a-z0-9._-]{2,39}$/.test(username)||name.length<2||name.length>100||!accountRoles.includes(role)||requestedRole.startsWith('custom:')&&!customRole||!canManageAccountRole(user.role,role)||(role==='Superadministrator'&&user.role!=='Superadministrator'&&hasSuperadminAccount))return send(res,400,{error:'Enter a unique username, display name and role you are authorized to assign. A Superadministrator can only be added by an existing Superadministrator.'});
          if(db.prepare('SELECT 1 FROM users WHERE username=?').get(username))return send(res,409,{error:'That username is already in use.'});
          const id=randomBytes(18).toString('hex'),salt=randomBytes(16).toString('hex');db.exec('BEGIN IMMEDIATE');try{db.prepare('INSERT INTO users(id,username,display_name,role,custom_role_id,salt,password_hash,must_change,active) VALUES(?,?,?,?,?,?,?,1,1)').run(id,username,name,role,customRole?.id||null,salt,scryptSync(tempPassword,salt,64).toString('hex'));audit(user,'Created user account',id,{username,role,assignedRole:customRole?.name||null});db.exec('COMMIT');}catch(error){db.exec('ROLLBACK');throw error;}const created=db.prepare('SELECT id,username,display_name,role,custom_role_id,active,must_change FROM users WHERE id=?').get(id);return send(res,201,{user:accountSummary(created),temporaryPassword:tempPassword});
        }
        const targetId=String(b.userId||''),target=db.prepare('SELECT * FROM users WHERE id=?').get(targetId);if(!target)return send(res,404,{error:'User account not found.'});if(target.id===user.id)return send(res,400,{error:'You cannot reset or deactivate your own account here.'});if(!canManageAccountRole(user.role,target.role))return forbidden(res,'Your role cannot manage this account.');
        if(action==='reset-password'){
          const salt=randomBytes(16).toString('hex');db.exec('BEGIN IMMEDIATE');try{db.prepare('UPDATE users SET salt=?,password_hash=?,must_change=1 WHERE id=?').run(salt,scryptSync(tempPassword,salt,64).toString('hex'),target.id);db.prepare('DELETE FROM sessions WHERE user_id=?').run(target.id);audit(user,'Reset user password',target.id,{username:target.username,role:target.role,mustChangePassword:true});db.exec('COMMIT');}catch(error){db.exec('ROLLBACK');throw error;}const updated=db.prepare('SELECT id,username,display_name,role,custom_role_id,active,must_change FROM users WHERE id=?').get(target.id);return send(res,200,{user:accountSummary(updated),temporaryPassword:tempPassword});
        }
        if(action==='set-active'){
          if(typeof b.active!=='boolean')return send(res,400,{error:'Account activity must be a boolean.'});const active=b.active;if(!active&&target.active){const state=stateGet(),granted=new Set(db.prepare('SELECT project_id FROM project_access WHERE user_id=?').all(target.id).map(x=>x.project_id)),assigned=(state.projects||[]).some(p=>['Active','Mobilizing','Suspended'].includes(p.status)&&(p.projectManagerId===target.id||p.siteEngineerId===target.id||granted.has(p.id))),openCivil=(state.civilLogs||[]).some(l=>(l.constraints||[]).some(c=>c.ownerId===target.id&&c.status!=='Closed')),openMechanical=(state.mechanicalLogs||[]).some(l=>l.constraintOwnerId===target.id&&l.constraintStatus!=='Closed');if(assigned||openCivil||openMechanical)return send(res,409,{error:'Reassign this user’s active projects and open actions before deactivation.'});if(['Technical Director','General Manager','Superadministrator'].includes(target.role)&&db.prepare('SELECT COUNT(*) AS n FROM users WHERE active=1 AND role IN (\'Technical Director\',\'General Manager\',\'Superadministrator\') AND id<>?').get(target.id).n===0)return send(res,409,{error:'Keep at least one active system administrator account.'});}
          db.exec('BEGIN IMMEDIATE');try{db.prepare('UPDATE users SET active=? WHERE id=?').run(active?1:0,target.id);if(!active)db.prepare('DELETE FROM sessions WHERE user_id=?').run(target.id);audit(user,active?'Activated user account':'Deactivated user account',target.id,{username:target.username,role:target.role,before:!!target.active,after:active});db.exec('COMMIT');}catch(error){db.exec('ROLLBACK');throw error;}const updated=db.prepare('SELECT id,username,display_name,role,custom_role_id,active,must_change FROM users WHERE id=?').get(target.id);return send(res,200,{user:accountSummary(updated)});
        }
        return send(res,400,{error:'Unknown user-management action.'});
      }
  return false;
}
