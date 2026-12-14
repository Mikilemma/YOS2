export const equipmentIncomeStatuses=['Accrued','Invoiced internally','Settled'];

export function validateEquipmentIncomeStatusUpdate(beforeLog,afterLog,user,role,settings){
  if(!beforeLog||!afterLog||beforeLog.id!==afterLog.id||JSON.stringify({...beforeLog,incomeStatus:undefined,incomeStatusHistory:undefined})!==JSON.stringify({...afterLog,incomeStatus:undefined,incomeStatusHistory:undefined}))return false;
  const oldStatus=beforeLog.incomeStatus||'Accrued',history=beforeLog.incomeStatusHistory||[],nextHistory=afterLog.incomeStatusHistory||[],entry=nextHistory.at(-1),allowedRoles=settings.equipmentIncomeStatusRoles||['Finance Officer','Technical Director','General Manager','Superadministrator'];
  if((role!=='Superadministrator'&&!allowedRoles.includes(role))||!equipmentIncomeStatuses.includes(oldStatus)||equipmentIncomeStatuses.indexOf(afterLog.incomeStatus)!==equipmentIncomeStatuses.indexOf(oldStatus)+1||nextHistory.length!==history.length+1||JSON.stringify(nextHistory.slice(0,history.length))!==JSON.stringify(history)||!entry||Object.keys(entry).sort().join('|')!=='at|by|from|note|role|to'||entry.by!==user.id||entry.role!==role||entry.from!==oldStatus||entry.to!==afterLog.incomeStatus||typeof entry.note!=='string'||entry.note.length>500||!Number.isFinite(Date.parse(entry.at)))return false;
  return true;
}
