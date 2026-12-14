import {randomUUID} from 'node:crypto';
import {initialRules} from '../services/quotation-defaults.mjs';
import {quoteRoles,calculate,validateRules,filled,totals,specificationLibrary,validateProjectSpec} from '../services/quotation-engine.mjs';
import {ensure,number,rounded} from '../services/expressions.mjs';

export function createQuotationService({db,audit,stateGet,businessDate}){
  db.exec(`CREATE TABLE IF NOT EXISTS estimate_releases(id INTEGER PRIMARY KEY, effective TEXT, payload TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS estimates(id TEXT PRIMARY KEY, payload TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS estimate_contracts(project TEXT PRIMARY KEY, quote TEXT UNIQUE, payload TEXT NOT NULL);`);
  const all=table=>db.prepare('SELECT payload FROM '+table+' ORDER BY rowid DESC').all().map(x=>JSON.parse(x.payload));
  const get=id=>JSON.parse(db.prepare('SELECT payload FROM estimates WHERE id=?').get(id)?.payload||'null');
  const save=q=>db.prepare('INSERT INTO estimates VALUES(?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload').run(q.id,JSON.stringify(q));
  const current=()=>JSON.parse(db.prepare('SELECT payload FROM estimate_releases WHERE effective<=? ORDER BY effective DESC,id DESC LIMIT 1').get(businessDate())?.payload||'null');
  const admin=user=>['Superadministrator','Technical Director','General Manager'].includes(user.role);
  function record(user,q,action,note=''){
    q.version++;
    q.history.push({action,note,by:user.username,role:user.role,at:new Date().toISOString()});
    audit(user,'Quotation '+action,q.id,{revision:q.revision,note,version:q.version});
    save(q);
  }
  function projectSpecs(){
    return specificationLibrary(current()?.rules).filter(x=>x.active!==false)
      .map(({id,activity,description,source,preferred})=>({id,activity,description,source,preferred}));
  }
  function checkAmendments(before,projects){
    if(!projects.length)return;
    const library=projectSpecs();
    for(const project of projects){
      const old=before.projects.find(x=>x.id===project.id);
      for(const line of project.boq){
        const prior=old.boq.find(x=>x.id===line.id);
        if(prior&&['specification','specificationSource','reference','itemNo'].every(key=>prior[key]===line[key]))continue;
        validateProjectSpec(line,library);
      }
    }
  }
  function reconcile(user,p,details){
    ensure(admin(user)||user.role===stateGet().settings.projectCreatorRole,'Project administration required');
    ensure(p&&!p.legacyImported,'Choose a verified project');
    ensure(!db.prepare('SELECT 1 FROM estimate_contracts WHERE project=?').get(p.id),'Already reconciled');
    ensure(Array.isArray(p.boq)&&new Set(p.boq.map(x=>x.itemNo)).size===p.boq.length,'Use unique BOQ numbers');
    for(const b of p.boq)ensure(!b.rateOnly||+b.contractQuantity===0,'Rate-only lines must have zero contract quantity');
    const q=details.quote?get(details.quote):null;
    if(!details.quote){
      const library=projectSpecs();
      for(const line of p.boq)validateProjectSpec(line,library);
    }
    if(details.quote){
      ensure(admin(user)&&q?.status==='Accepted','An authorized manager and accepted offer are required');
      const option=q.options[q.selected],rows=option.calculation.boq.filter(x=>x.include);
      ensure(details.selected===q.selected,'Select the accepted option for conversion');
      ensure(p.boq.length===rows.length,'Contract lines must correspond to the accepted offer');
      for(const line of rows){
        const b=p.boq.find(x=>x.itemNo===line.code);
        ensure(b&&b.unit===line.unit&&b.workType===line.workType&&b.designQuantity===line.design,'Preserve accepted design baseline for '+line.code);
        if(line.specificationId)ensure(b.specification===line.specification&&b.specificationSource===line.specificationSource&&b.description===line.description,'Keep the accepted specification for '+line.code);
        if(b.contractQuantity!==line.quantity||b.contractRate!==line.rate||b.rateOnly!==line.rateOnly)
          ensure(filled(details.reason),'Explain signed quantity or price changes');
      }
    }
    const basis=details.basis,vat=number(details.vat,'contract VAT',0,100);
    ensure(['Including VAT','Excluding VAT'].includes(basis)&&details.confirm===true,'Confirm the signed amount basis');
    const adjustment=number(details.adjustment,'contract adjustment',-1e12);
    const digits=q?.options[q.selected].calculation.settings.moneyDigits??2;
    const subtotal=rounded(p.boq.reduce((sum,b)=>sum+rounded(b.contractQuantity*b.contractRate,digits),0),digits);
    const amounts=totals(number(rounded(subtotal+adjustment,digits),'contract net'),{moneyDigits:digits,vat,discount:0});
    const difference=rounded(p.originalContract-(basis==='Including VAT'?amounts.gross:amounts.net),digits);
    if(difference||adjustment||q&&vat!==q.options[q.selected].calculation.settings.vat)
      ensure(filled(details.reason)&&filled(details.reference),'Record the authorized reference and reason for the difference, adjustment or VAT change');
    const entry={project:p.id,quote:q?.id||null,at:new Date().toISOString(),by:user.username,basis,vat,adjustment,subtotal,
      net:amounts.net,tax:amounts.tax,gross:amounts.gross,signed:p.originalContract,difference,reason:details.reason,reference:details.reference,lines:p.boq};
    db.prepare('INSERT INTO estimate_contracts VALUES(?,?,?)').run(p.id,entry.quote,JSON.stringify(entry));
    if(q){q.status='Converted';q.project=p.id;record(user,q,'Converted',p.id);}
    audit(user,'Reconciled signed contract',p.id,{difference,quote:entry.quote,reference:details.reference});
    return entry;
  }
  function execute(user,b){
    const root=user.role==='Superadministrator';
    const release=current();
    if(b.action==='preview'){
      const rules=b.rules&&admin(user)?b.rules:b.id?get(b.id)?.rules:release?.rules||initialRules;
      ensure(rules,'Quotation unavailable');
      validateRules(rules);
      return calculate(rules,b.option);
    }
    if(b.action==='propose'||b.action==='approveRules'||b.action==='rejectRules'){
      ensure(admin(user)&&filled(b.note),'Management authority and a reason are required');
      if(b.action==='propose'){
        validateRules(b.rules);
        const catalog=stateGet().catalogs;
        if(catalog)for(const x of [...b.rules.templates,...b.rules.activities]){
          if(x.active!==false)ensure(catalog.workTypes.includes(x.workType),'Add the work type to Catalogs before release: '+x.workType);
        }
        ensure(/^\d{4}-\d{2}-\d{2}$/.test(b.effective)&&new Date(b.effective).toISOString().slice(0,10)===b.effective,'Enter a valid effective date');
        const id=db.prepare('SELECT COALESCE(MAX(id),0)+1 AS id FROM estimate_releases').get().id;
        const entry={id,rules:b.rules,effective:b.effective,by:user.username,at:new Date().toISOString(),note:b.note,status:'Pending'};
        db.prepare('INSERT INTO estimate_releases VALUES(?,NULL,?)').run(id,JSON.stringify(entry));
        audit(user,'Proposed calculation rules',String(id),{reason:b.note});return entry;
      }
      const entry=all('estimate_releases').find(x=>x.id===b.id);
      ensure(entry?.status==='Pending'&&(root||entry.by!==user.username),'Pending rules require a separate approver');
      entry.status=b.action==='approveRules'?'Approved':'Rejected';
      entry.review={by:user.username,at:new Date().toISOString(),note:b.note};
      db.prepare('UPDATE estimate_releases SET effective=?,payload=? WHERE id=?').run(entry.status==='Approved'?entry.effective:null,JSON.stringify(entry),entry.id);
      audit(user,entry.status+' calculation rules',String(entry.id),{note:b.note});return entry;
    }
    if(b.action==='reconcile'){
      ensure(!b.details.quote,'Offer conversion must register a new project');
      const project=stateGet().projects.find(x=>x.id===b.project);
      ensure(!project?.boqRevisions?.length,'Reconcile the original signed BOQ before amendments');
      return reconcile(user,project,b.details);
    }
    const q=b.id?get(b.id):null;
    if(b.id)ensure(q&&q.version===b.version,'Quotation changed. Reload the portfolio first.');
    if(b.action==='new'||b.action==='revise'){
      ensure(release,'Approve an effective calculation release first');
      if(b.action==='revise'){
        ensure(q&&!['Converted','Accepted','Superseded'].includes(q.status)&&filled(b.note),'Select a revisable quotation and provide a reason');
        q.status='Superseded';record(user,q,'Superseded',b.note);
      }else ensure(!q,'Invalid new offer');
      const name=q?.name||b.name,client=q?.client||b.client;
      ensure(filled(name)&&filled(client),'Project and client required');
      const id=randomUUID(),series=q?.series||id;
      const draft={id,series,name,client,revision:q?q.revision+1:0,status:'Draft',created:businessDate(),by:user.username,
        rules:release.rules,release:release.id,selected:q?.selected||0,version:0,history:[],
        options:q?q.options.map(({calculation,...option})=>option):[{name:'Option 1',rows:[],supply:release.rules.supply.filter(x=>x.active!==false),overrides:{},lines:{}}]};
      record(user,draft,b.action,b.note);return draft;
    }
    ensure(q,'Quotation not found');
    if(['save','submit','refresh'].includes(b.action)){
      ensure(q.status==='Draft','Create a revision to change this quotation');
      if(b.action==='refresh'){
        ensure(release&&filled(b.note),'Explain the release change');
        q.release=release.id;q.rules=release.rules;
        q.options.forEach(o=>{delete o.calculation;delete o.problem;});
      }else{
        ensure(filled(b.name)&&filled(b.client)&&Array.isArray(b.options)&&b.options.length&&Number.isInteger(b.selected)&&b.options[b.selected],'Complete project, client and option');
        ensure(new Set(b.options.map(o=>o.name)).size===b.options.length,'Use distinct option names');
        q.name=b.name;q.client=b.client;q.selected=b.selected;
        q.options=b.options.map(o=>{
          ensure(filled(o.name),'Name each option');
          const option={name:o.name,rows:o.rows,overrides:o.overrides||{},reason:o.reason||'',supply:o.supply||[],marks:o.marks||{},selections:o.selections||{},lines:o.lines||{}};
          try{option.calculation=calculate(q.rules,option,b.action==='submit');}
          catch(e){if(b.action==='submit')throw e;option.problem=e.message;}
          return option;
        });
        if(b.action==='submit'){q.status='Review';q.stage=0;}
      }
    }else if(b.action==='approve'||b.action==='return'){
      const stage=q.rules.reviewers[q.stage];
      ensure(q.status==='Review'&&stage&&(root||stage.role===user.role),'Only the assigned reviewer can act');
      ensure(filled(b.note),'Record a review decision');
      b.note=stage.stage+' · '+b.note;
      if(b.action==='return')q.status='Returned';
      else if(++q.stage===q.rules.reviewers.length)q.status='Approved';
    }else{
      ensure(admin(user),'Management authority required');
      if(b.action==='issue'&&q.status==='Approved'){
        q.status='Issued';q.issued=businessDate();
      }else if(q.status==='Issued'&&['accept','reject'].includes(b.action)){
        ensure(filled(b.note),'Record the client decision reference');
        if(b.action==='accept'){
          ensure(Number.isInteger(b.selected)&&q.options[b.selected],'Select the accepted option');
          q.selected=b.selected;
        }
        q.status=b.action==='accept'?'Accepted':'Rejected';
      }else throw Error('Invalid quotation transition');
    }
    record(user,q,b.action,b.note);return q;
  }
  async function handle(req,res,{user,body,send}){
    if(!quoteRoles.includes(user.role))return send(res,403,{error:'Quotation access restricted'});
    if(req.method==='GET'){
      const release=current();
      return send(res,200,{quotes:all('estimates'),releases:admin(user)?all('estimate_releases'):[],rules:release?.rules||initialRules,
        release:release?.id||0,contracts:admin(user)?all('estimate_contracts'):[]});
    }
    if(req.method!=='POST')return send(res,405,{error:'Unsupported method'});
    const b=await body(req);
    db.exec('BEGIN IMMEDIATE');
    try{const value=execute(user,b);db.exec('COMMIT');return send(res,200,value);}
    catch(e){db.exec('ROLLBACK');return send(res,400,{error:e.message});}
  }
  return {handle,reconcile,projectSpecs,checkAmendments};
}
