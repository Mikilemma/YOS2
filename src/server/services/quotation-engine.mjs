import {ensure,number,compile,quantity,convert,rounded} from './expressions.mjs';
import {activityKey,specs,workbookParents,workbookRanges,workbookSupplyRows} from './quotation-defaults.mjs';

export function specificationLibrary(rules){
  return (rules?.specifications??specs).map(row=>{
    const original=specs.find(x=>x.id===row.id);
    const source=original&&original.activity===row.activity&&original.description===row.description
      ? original.source : 'YOS SPEC '+row.id;
    return {...row,source};
  });
}
function validateLibrary(rules){
  const rows=specificationLibrary(rules);
  ensure(unique(rows,x=>x.id),'Specification codes must be unique');
  const defaults=new Set();
  for(const row of rows){
    ensure(/^[A-Za-z0-9_.-]{1,60}$/.test(row.id)&&filled(row.description)&&row.description.length<=2000,'Check specification code and wording');
    ensure(!/^(check mark|✓)$/i.test(row.description.trim()),'Supply markers cannot be BOQ descriptions');
    if(row.active===false)continue;
    ensure(workbookRanges.some(x=>x.activity===row.activity)||rules.activities.some(a=>a.code===row.activity),'Unknown specification activity '+row.activity);
    const original=specs.find(x=>x.id===row.id);
    ensure(!original||original.activity===row.activity,'Workbook source cannot move between activities');
    if(row.preferred){
      ensure(!defaults.has(row.activity),'Only one active default per activity: '+row.activity);
      defaults.add(row.activity);
    }
    if(row.rate!==undefined&&row.rate!=='')number(row.rate,'specification rate');
    if(row.supplyItem||row.party)ensure(filled(row.supplyItem)&&['Client','Main contractor','YAFRA'].includes(row.party),'Specify both the supply link and responsible party');
  }
}
function resolvedSpecification(key,library,selection,legacy){
  const choices=library.filter(x=>x.activity===key&&x.active!==false);
  if(selection?.id==='custom'){
    ensure(typeof selection.text==='string'&&selection.text.length<=2000,'Invalid custom specification');
    return {description:selection.text,source:'',id:'custom'};
  }
  if(selection){
    const match=choices.find(x=>x.id===selection.id);
    ensure(match,'Invalid specification for '+key);
    return match;
  }
  if(legacy!==undefined){
    const match=choices.find(x=>x.description===legacy);
    return match||{description:legacy,source:'',id:'custom'};
  }
  return choices.find(x=>x.preferred)||{id:'custom',description:'',source:''};
}
function resolveSupply(option){
  const result=[];
  for(const [id,choice] of Object.entries(option.marks||{})){
    const item=workbookSupplyRows.find(r=>r.book+'-'+r.row===id);
    ensure(item,'Unknown workbook supply row');
    const {external='',internal='',party=''}=choice;
    ensure(['','✓'].includes(external)&&['','✓'].includes(internal),'Use blank or ✓ for supply');
    ensure(!(external&&internal),'Conflicting supply marks on '+id);
    if(!external&&!internal)continue;
    ensure(!external||['Client','Main contractor'].includes(party),'Choose Client or Main contractor on '+id);
    result.push({name:id+' · '+item.name,party:internal?'YAFRA':party,book:item.book,row:item.row,external,internal});
  }
  return result;
}
export function validateProjectSpec(line,library){
  const source=line.specificationSource;
  if(!source||!/^(SHORING SPECIFICATIONS!|NAILLING SPECIFICATIONS!|YOS SPEC )/.test(source))return;
  const key=activityKey(line.itemNo,line.reference);
  ensure(library.some(x=>x.active!==false&&x.activity===key&&x.source===source&&x.description===line.specification),
    'Specification source does not match '+line.itemNo);
}

export const quoteRoles=['Superadministrator','Technical Director','General Manager','Design Engineer','Estimator/QS'];
export const active=rows=>rows.filter(x=>x.active!==false);
const idPattern=/^[A-Za-z][A-Za-z0-9_]{0,55}$/;
export const filled=x=>typeof x==='string'&&x.trim().length>0;
const unique=(rows,key)=>new Set(rows.map(key)).size===rows.length;
const params=(rules,template)=>[...new Set(['Company',rules.templates.find(t=>t.name===template)?.workType,template])].flatMap(scope=>active(rules.parameters).filter(p=>p.scope===scope));
const commercial=['vat','markup','overhead','risk','contingency','discount','moneyDigits'];
function environment(rules,template){
  const select=rows=>active(rows).filter(x=>x.template===template);
  const inputs=select(rules.inputs),ruleset=select(rules.formulas),parameters=params(rules,template);
  const extra=template==='Anchor'?['parentPiles']:template==='Shoring'?['layers']:[];
  const names=[...inputs,...ruleset,...new Map(parameters.map(p=>[p.code,p])).values(),...extra.map(code=>({code}))];
  ensure(unique(names,x=>x.code),'Duplicate variable in '+template);
  const compiled=new Map(ruleset.map(row=>[row.code,compile(row.expression)]));
  const dependencies=new Map();
  for(const row of ruleset){
    const refs=row.expression.match(/[a-zA-Z_]\w*\s*\(?/g)||[];
    dependencies.set(row.code,refs.filter(x=>!x.endsWith('(')).map(x=>x.trim()));
  }
  const done=new Set(),stack=new Set();
  function visit(code){
    if(done.has(code))return;
    ensure(names.some(n=>n.code===code),'Unknown variable '+code+' in '+template);
    ensure(!stack.has(code),'Circular reference at '+code);
    stack.add(code);
    for(const ref of dependencies.get(code)||[])visit(ref);
    stack.delete(code);done.add(code);
  }
  for(const row of ruleset)visit(row.code);
  const unitOf=key=>names.find(x=>x.code===key)?.unit||'no';
  for(const a of select(rules.activities)){
    ensure(filled(a.description)&&filled(a.workType)&&filled(a.unit),'Incomplete activity '+a.code);
    quantity(1,a.unit);
    if(!['manual','rate'].includes(a.source)){
      visit(a.source);convert(quantity(1,unitOf(a.source)),a.unit);
    }
    if(a.group)visit(a.group);
    if(a.rate!==''&&a.rate!=null)number(a.rate,a.code+' reference rate');
    if(a.choice)ensure(/^[\w-]+:[\w-]+$/.test(a.choice),'Use group:variant for exclusive choices');
  }
  return {inputs,ruleset,parameters,compiled,unitOf};
}
export function validateRules(rules){
  validateLibrary(rules);
  const templates=active(rules.templates),types=[...templates.map(t=>t.name),'Anchor'];
  ensure(templates.length&&unique(types,x=>x)&&templates.every(x=>filled(x.name)&&filled(x.workType)),'Use unique, named templates and work types');
  for(const row of [...rules.inputs,...rules.formulas,...rules.parameters]){
    ensure(idPattern.test(row.code)&&!['constructor','prototype'].includes(row.code),'Use a unique variable name starting with a letter');
    quantity(1,row.unit);
  }
  for(const key of ['stock','steel'])for(const p of active(rules.parameters).filter(x=>x.code===key))
    ensure(+p.value>0,'Use a positive '+key+' value');
  for(const p of active(rules.parameters)){
    ensure(['Company',...types,...templates.map(t=>t.workType)].includes(p.scope),'Unknown scope '+p.scope);
    number(p.value,p.code);
    if(commercial.includes(p.code))ensure(p.scope==='Company'&&p.unit===(p.code==='moneyDigits'?'factor':'%'),'Commercial parameters must use company scope and correct units');
  }
  for(const k of commercial)ensure(active(rules.parameters).some(p=>p.code===k),'Missing '+k);
  ensure(unique(active(rules.parameters),x=>x.scope+':'+x.code),'Duplicate parameter');
  ensure(unique(active(rules.activities),x=>x.code)&&active(rules.activities).every(x=>/^[\w.-]+$/.test(x.code)),'Use unique activity codes');
  for(const row of [...active(rules.inputs),...active(rules.formulas),...active(rules.activities)])ensure(types.includes(row.template),'Unknown template '+row.template);
  ensure(rules.reviewers.at(-1)?.role==='General Manager','General Manager must be the final quotation approver');
  ensure(rules.reviewers.length&&rules.reviewers.every(r=>filled(r.stage)&&quoteRoles.includes(r.role)),'Reviewers must have quotation access');
  ensure(unique(rules.reviewers,r=>r.stage),'Use distinct stage names');
  for(const t of types){
    const env=environment(rules,t);
    for(const item of env.inputs)if(item.initial!==''&&item.initial!=null)number(item.initial,item.code,item.code==='foundation'?-1e6:0);
  }
  const prices=Object.fromEntries(active(rules.parameters).map(p=>[p.code,Number(p.value)]));
  totals(0,prices);
  ensure(unique(active(rules.supply),x=>x.name)&&active(rules.supply).every(x=>filled(x.name)&&['Client','Main contractor','YAFRA'].includes(x.party)),'Check supply defaults');
  ensure(active(rules.ground).every(x=>filled(x.name))&&unique(active(rules.ground),x=>x.name),'Check ground classes');
}
function evaluateRow(env,inputs,overrides,extra){
  const values=new Map(),result=Object.create(null);
  for(const p of env.parameters){
    const value=number(Object.hasOwn(overrides,p.code)?overrides[p.code]:p.value,p.code);
    values.set(p.code,quantity(value,p.unit));result[p.code]=value;
  }
  for(const item of env.inputs){
    const value=number(inputs[item.code]??item.initial,item.code,item.code==='foundation'?-1e6:0);
    if(['no','no.'].includes(item.unit.toLowerCase()))ensure(Number.isInteger(value),'Use a whole number for '+item.code);
    values.set(item.code,quantity(value,item.unit));result[item.code]=value;
  }
  for(const [code,value] of Object.entries(extra)){values.set(code,quantity(value,'no'));result[code]=value;}
  function get(code){
    if(!values.has(code)){
      const expr=env.compiled.get(code);
      ensure(expr,'Missing variable '+code);
      try{
        const value=expr(get);
        result[code]=number(convert(value,env.unitOf(code)),code);
        values.set(code,value);
      }catch(e){throw Error(code+' · '+e.message);}
    }
    return values.get(code);
  }
  for(const rule of env.ruleset)get(rule.code);
  return result;
}
export function totals(subtotal,settings){
  const d=number(settings.moneyDigits,'currency decimals',0,6);
  ensure(Number.isInteger(d),'Currency decimals must be an integer');
  const round=v=>rounded(v,d);
  const discount=round(subtotal*number(settings.discount,'discount',0,100)/100);
  const net=round(subtotal-discount),tax=round(net*number(settings.vat,'VAT',0,100)/100);
  return {subtotal:round(subtotal),discount,net,tax,gross:round(net+tax)};
}
function price(line,settings,supply){
  if(line.mode!=='Cost')return {rate:line.rate===''||line.rate==null?null:number(line.rate,'unit rate'),base:null};
  ensure(line.resources?.length,'Enter cost resources');
  const costs=line.resources.map(r=>{
    ensure(filled(r.name),'Enter resource name');
    if(r.material){
      const assignment=supply.find(x=>x.name===r.material);
      ensure(assignment,'Unknown supply item '+r.material);
      if(assignment.party!=='YAFRA')return 0;
    }
    const usage=number(r.usage,'resource consumption');
    const qty=r.basis==='Productivity'?1/usage:usage;
    return number(qty*number(r.rate,'resource cost')*(1+number(r.waste,'waste')/100),'resource amount');
  });
  const base=costs.reduce((a,b)=>a+b,0);
  const raw=['overhead','risk','contingency','markup'].reduce((v,k)=>v*(1+settings[k]/100),base);
  return {base,rate:rounded(number(raw,'unit rate'),settings.moneyDigits)};
}
export function calculate(rules,option,strict=false){
  const {rows,overrides={},lines={},selections={}}=option;
  const library=specificationLibrary(rules),marks=resolveSupply(option);
  const supply=[...(option.supply||[]),...marks];
  ensure(Array.isArray(rows)&&rows.length,'Add at least one design row');
  ensure(unique(rows,x=>x.mark)&&rows.every(x=>filled(x.mark)),'Each zone or layer needs a unique mark');
  ensure(unique(supply,x=>x.name)&&supply.every(x=>filled(x.name)&&['Client','Main contractor','YAFRA'].includes(x.party)),'Check supply names and responsibility');
  const settings=Object.create(null);
  for(const p of active(rules.parameters).filter(p=>p.scope==='Company'))settings[p.code]=number(p.value,p.code);
  for(const [key,value] of Object.entries(overrides)){
    ensure(active(rules.parameters).some(p=>p.code===key)&&key!=='moneyDigits','Unknown override '+key);
    settings[key]=number(value,key);
  }
  if(Object.keys(overrides).length)ensure(filled(option.reason),'Explain parameter overrides, including tax changes');
  totals(0,settings);
  const results=[],groups=new Map(),envs=new Map();
  function run(template,inputs,extra,label){
    if(!envs.has(template))envs.set(template,environment(rules,template));
    const env=envs.get(template);
    let values;
    try{values=evaluateRow(env,inputs,overrides,extra);}catch(e){throw Error(label+' · '+e.message);}
    results.push({label,template,values});
    for(const item of active(rules.activities).filter(x=>x.template===template)){
      const group=item.group?values[item.group]:'';
      const code=item.code+(item.group?'@'+group:'');
      const line=groups.get(code)||{...item,code,groupValue:group,design:null};
      if(item.group)line.description=item.description+' · '+item.group+' '+group+' '+env.unitOf(item.group);
      if(!['manual','rate'].includes(item.source)){
        const n=convert(quantity(values[item.source],env.unitOf(item.source)),item.unit);
        line.design=env.parameters.some(p=>p.code===item.source)?n:(line.design||0)+n;
      }
      groups.set(code,line);
    }
    return values;
  }
  for(const row of rows){
    ensure(active(rules.templates).some(x=>x.name===row.template),'Inactive or missing design template');
    const anchors=row.anchors||[];
    ensure(Array.isArray(anchors)&&(row.template==='Shoring'||!anchors.length),'Anchor layers require a shoring wall');
    if(row.ground)ensure(active(rules.ground).some(g=>g.name===row.ground),'Invalid ground classification');
    const parent=run(row.template,row.values,row.template==='Shoring'?{layers:anchors.length}:{},row.mark);
    if(row.template==='Shoring'){
      ensure(parent.pileDia>0&&parent.wall>0&&parent.wallDepth>0&&parent.pileLength>0,'Check wall and pile dimensions');
      anchors.forEach((a,i)=>{
        ensure(+a.strands>0&&+a.drill>0,'Check anchor configuration');
        run('Anchor',a,{parentPiles:parent.piles},row.mark+' / Anchor '+(i+1));
      });
    }
    if(row.template==='Nailing')ensure(parent.wall>0&&parent.depth>0&&parent.drilling>0&&parent.diameter>0&&parent.bars>0,'Check nail and wall dimensions');
  }
  const choices=new Map(),boq=[],issues=[];
  let subtotal=0,cost=0,known=true;
  for(const item of groups.values()){
    const edit=lines[item.code]||{};
    const key=activityKey(item.code,item.reference);
    const shared=workbookParents.some(x=>x.activity===key);
    const legacy=edit.specification!==undefined&&edit.specification!==item.specification?edit.specification:undefined;
    const spec=resolvedSpecification(key,library,selections[key],legacy);
    const mappedRate=spec.rate!==undefined&&spec.rate!==''?spec.rate:undefined;
    const [family,variant]=item.choice?.split(':')||[];
    if(family&&!choices.has(family))choices.set(family,variant);
    if(edit.include!==undefined)ensure(typeof edit.include==='boolean','Invalid inclusion flag');
    if(edit.rateOnly!==undefined)ensure(typeof edit.rateOnly==='boolean','Invalid rate-only flag');
    const include=edit.include??(!family||choices.get(family)===variant);
    const rateOnly=edit.rateOnly??(item.source==='rate');
    if(include&&item.code==='SH-64'&&item.source==='manual')ensure(!rateOnly,'Shoring mesh requires a confirmed manual quantity');
    const design=item.design;
    const manual=edit.quantity!==undefined&&edit.quantity!=='';
    const qty=rateOnly?0:manual?number(edit.quantity,item.code+' quantity'):design;
    let rate=null,base=null;
    try{({rate,base}=price({...item,...edit,rate:edit.rate??mappedRate??item.rate},settings,supply));}
    catch(e){if(include)issues.push(item.code+' · '+e.message);}
    if(include){
      if(item.code==='SH-64'&&item.source==='manual'&&qty===0)issues.push('Enter a positive confirmed mesh quantity or exclude SH-64');
      if(spec.supplyItem&&!supply.some(x=>x.name===spec.supplyItem&&x.party===spec.party))issues.push(item.code+' requires '+spec.supplyItem+' supplied by '+spec.party);
      if(qty===null)issues.push(item.code+' needs a manual quantity');
      if(edit.specification!==undefined)ensure(typeof edit.specification==='string'&&edit.specification.length<=2000,'Check specification length');
      if(rate===null)issues.push(item.code+' needs a price');
      if((manual||rateOnly!== (item.source==='rate'))&&!filled(edit.reason))issues.push(item.code+' needs an adjustment reason');
      if(family){
        const conflict=boq.find(x=>x.include&&x.choice?.split(':')[0]===family&&x.choice!==item.choice);
        ensure(!conflict,'Choose only one '+family+' pricing alternative');
      }
    }
    const amount=rate!==null&&qty!==null?rounded(number(qty*rate,'line amount'),settings.moneyDigits):null;
    if(include){
      subtotal+=amount||0;
      if(base===null&&qty)known=false;
      cost+=(base||0)*(qty||0);
    }
    const description=shared||!spec.description?item.description:spec.description;
    boq.push({...item,description,include,rateOnly,quantity:qty,rate,base,amount,activity:key,shared,
      specification:spec.description,specificationId:spec.id,specificationSource:spec.source});
  }
  ensure(boq.length,'No activities mapped');
  if(!boq.some(b=>b.include&&!b.rateOnly&&b.quantity>0))issues.push('Include a billable quantity');
  if(strict)ensure(!issues.length,issues.join(' · '));
  const sum=totals(rounded(subtotal,settings.moneyDigits),settings);
  const heading=boq.some(x=>x.include&&x.code.startsWith('SH-'))?resolvedSpecification('SH-17',library,selections['SH-17']):null;
  return {results,boq,issues,settings,heading,marks,...sum,cost:known?cost:null,profit:known&&!issues.length?sum.net-cost:null};
}
