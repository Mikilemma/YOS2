export function createStateRepository(db){
  const stateGet=()=>JSON.parse(db.prepare('SELECT json FROM app_state WHERE id=1').get().json);
  const statePut=(state,revision)=>db.prepare('UPDATE app_state SET json=?,revision=?,updated_at=? WHERE id=1').run(JSON.stringify(state),revision,new Date().toISOString());
  const audit=(user,action,recordId,details={})=>db.prepare('INSERT INTO audit_log(user_id,username,role,action,record_id,details,created_at) VALUES(?,?,?,?,?,?,?)').run(user.id,user.username,user.role,action,recordId||null,JSON.stringify(details),new Date().toISOString());
  return {stateGet,statePut,audit};
}
