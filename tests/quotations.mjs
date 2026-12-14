import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { calculate, validateRules, totals } from '../src/server/services/quotation-engine.mjs';
import { initialRules } from '../src/server/services/quotation-defaults.mjs';
import { createQuotationService } from '../src/server/routes/quotations.route.mjs';
import { compile, quantity, convert } from '../src/server/services/expressions.mjs';

const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-7,actual+' vs '+expected);
const nail={template:'Nailing',mark:'A',values:{wall:30,depth:1.5,spacing:1.5,drilling:8,bars:1,diameter:25,horizontal:10,horizontalGap:150,vertical:10,verticalGap:200}};
const wall={template:'Shoring',mark:'B',values:{wall:30,excavation:8,foundation:-1,embed:3,spacing:1.5,pileDia:800,mainCount:10,mainDia:20,spiral:10,pitch:150,cover:50,
  tieWidth:50,tieHeight:60,tieCount:4,tieDia:20,tieStirrup:8,tiePitch:200,tieCover:40,
  walerWidth:50,walerHeight:60,walerCount:4,walerDia:20,walerStirrup:8,walerPitch:200,walerCover:40},
  anchors:Array.from({length:7},(_,i)=>({drill:9,strands:i<5?2:5}))};
validateRules(initialRules);
const calc=option=>calculate(initialRules,option);
// Only populated descriptive cells are valid, even where Excel includes blank rows or supply symbols.
const expected={
  'SH-13':[2,3], 'SH-17':[134,135,136,137,138,139], 'SH-56':[7,8],
  'SH-58':[17,18,19,20,21,22,23,24,25,26,27,28], 'SH-62':[38,39,40,41,42,43],
  'SH-64':[54,55], 'SH-66':[67,68,69,70,71,72], 'SH-69':[81,82,83,84],
  'SH-81':[93,94], 'SH-83':[104,105], 'SH-91':[113,114], 'SH-93':[123,124],
  'SN-32':[4,5], 'SN-34':[6,7], 'SN-36':[17,18], 'SN-38':[28,29]
};
for(const [key,rows] of Object.entries(expected)){
  const choices=initialRules.specifications.filter(x=>x.activity===key);
  assert.deepEqual(choices.map(x=>x.row).sort((a,b)=>a-b),rows,key);
  assert.equal(choices.filter(x=>x.preferred).length,1);
  for(const spec of choices){
    const result=calc({rows:[key.startsWith('SN')?nail:wall],selections:{[key]:{id:spec.id}}});
    if(key==='SH-17')assert.equal(result.heading.description,spec.description);
    else{
      const lines=result.boq.filter(x=>x.activity===key);
      assert.ok(lines.length,key);
      for(const line of lines){
        assert.equal(line.specificationSource,spec.source);
        assert.equal(line.specification,spec.description);
        if(!line.shared)assert.equal(line.description,spec.description);
      }
    }
  }
}
assert.throws(()=>calc({rows:[nail],selections:{'SN-32':{id:'SN-SP-7'}}}),/Invalid specification/);
assert.throws(()=>calc({rows:[wall],selections:{'SH-93':{id:'SH-SP-129'}}}),/Invalid specification/);
const marks={'SN-14':{external:'✓',party:'Client'},'SN-17':{internal:'✓'}};
const marked=calc({rows:[nail],marks});
assert.deepEqual(marked.marks.map(m=>[m.row,m.party]),[[14,'Client'],[17,'YAFRA']]);
assert.throws(()=>calc({rows:[wall],marks:{'SH-17':{internal:'✓',external:'✓'}}}),/Conflicting/);
const withRate=structuredClone(initialRules);
Object.assign(withRate.specifications.find(s=>s.id==='SN-SP-4'),{rate:987,supplyItem:'cement',party:'Client'});
const option={rows:[nail],selections:{'SN-32':{id:'SN-SP-4'}}};
assert.ok(calculate(withRate,option).issues.some(x=>x.includes('cement')));
const assigned=calculate(withRate,{...option,supply:[{name:'cement',party:'Client'}]});
assert.equal(assigned.boq.find(x=>x.code==='SN-32').rate,987);
assert.ok(!assigned.issues.some(x=>x.includes('cement')));
const n=calc({rows:[nail]}),v=n.results[0].values;
assert.equal(v.nails,20);assert.equal(v.drillTotal,160);assert.equal(v.barTotal,170);
near(v.barWeight,625/162*170*1.03);near(v.wallArea,45);near(v.galvanized,49.5);
near(v.meshWeight,(11*31.5+151*1.5)*100/162);
const custom=calc({rows:[nail],overrides:{nailWaste:5},reason:'fixture'});
near(custom.results[0].values.barWeight,625/162*170*1.05);
const p=calc({rows:[wall,{...wall,mark:'C',values:{...wall.values,pileDia:1300},anchors:[]}]});
const design=code=>p.boq.find(b=>b.code===code).design;
assert.equal(design('SH-25@800'),220);
assert.equal(design('SH-25@1300'),220);
near(design('SH-58'),Math.PI*220*(.4**2+.65**2));
assert.equal(design('SH-77'),140);
assert.equal(design('SH-71@2'),1000);
assert.equal(design('SH-71@5'),400);
assert.equal(design('SH-64'),null);
assert.ok(p.issues.some(x=>x.includes('SH-64 needs a manual')));
near(design('SH-95'),18);
near(design('SH-91'),210);
near(design('SH-62'),126);
near(p.results[0].values.cage,20*(10*10*400/162+10*Math.hypot(Math.PI*.7,.15)/.15*100/162));
assert.throws(()=>calc({rows:[wall],lines:{'SH-66':{include:true}}}),/alternative/);
assert.throws(()=>calc({rows:[{...nail,values:{...nail.values,spacing:0}}]}),/Division/);
assert.throws(()=>calc({rows:[nail],overrides:{vat:0}}),/Explain/);
assert.throws(()=>compile('globalThis.process.exit()'));
assert.throws(()=>compile('a+b')(x=>quantity(1,x==='a'?'m':'kg')),/units/);
near(convert(compile('IF(a>0,SQRT(a^2),0)')(()=>quantity(250,'mm')),'m'),.25);
const routeWithoutManager=structuredClone(initialRules);
routeWithoutManager.reviewers.pop();
assert.throws(()=>validateRules(routeWithoutManager),/General Manager/);
const cycle=structuredClone(initialRules);cycle.formulas[0].expression='barTotal';
assert.throws(()=>validateRules(cycle),/Circular/);
const add=structuredClone(initialRules);
add.templates.push({name:'Extra',workType:'Other'});
add.inputs.push({template:'Extra',code:'length',unit:'m'});
add.formulas.push({template:'Extra',code:'doubleLength',unit:'m',expression:'length*2'});
add.activities.push({template:'Extra',code:'EXT',workType:'Other',description:'Extra line',unit:'m',source:'doubleLength',rate:4});
validateRules(add);
assert.equal(calculate(add,{rows:[{mark:'D',template:'Extra',values:{length:5}}]},true).gross,46);
const lines=Object.fromEntries(n.boq.map(b=>[b.code,{rate:100}]));
const offer={name:'Primary',rows:[nail],lines};
const priced=calc(offer);
assert.equal(priced.gross,160453.04);
const resources=[{name:'crew',usage:5,basis:'Productivity',rate:100,waste:0},{name:'cement',usage:2,rate:50,waste:10,material:'cement'}];
const costOffer={...offer,name:'Cost option',lines:{...lines,'SN-15':{mode:'Cost',resources}},supply:[{name:'cement',party:'Client'}],overrides:{markup:10},reason:'test'};
assert.equal(calc(costOffer).boq[0].rate,22);
costOffer.supply[0].party='YAFRA';
assert.equal(calc(costOffer).boq[0].rate,143);
assert.deepEqual(totals(100,{moneyDigits:2,vat:15,discount:10}),{subtotal:100,discount:10,net:90,tax:13.5,gross:103.5});

const db=new DatabaseSync(':memory:');
const events=[], state={settings:{projectCreatorRole:'Technical Director'},projects:[]};
const service=createQuotationService({db,stateGet:()=>state,businessDate:()=> '2026-12-14',audit:(...args)=>events.push(args)});
async function request(role,b,expected=200){
  let response;
  await service.handle({method:b?'POST':'GET'},null,{user:{role,username:role},body:async()=>b,send:(_,status,payload)=>{response={status,payload};}});
  assert.equal(response.status,expected,response.payload.error);
  return response.payload;
}
const td='Technical Director',gm='General Manager',engineer='Design Engineer',qs='Estimator/QS';
for(const role of ['Site Engineer','Project Manager','Finance Officer','Supply Officer','Mechanical Manager'])await request(role,null,403);
const propose={action:'propose',rules:initialRules,effective:'2026-12-01',note:'Test workbook examples'};
await request(engineer,propose,400);
await request(td,propose);
const approve={action:'approveRules',note:'Validated against test examples',id:1};
await request(td,approve,400);await request(gm,approve);
let q=await request(engineer,{action:'new',name:'Fixture',client:'Client'});
const action=(role,action,opts={},status)=>request(role,{id:q.id,version:q.version,action,note:'Reference',...opts},status);
await action(engineer,'submit',{name:q.name,client:q.client,options:[{...offer,lines:{}}],selected:0},400);
q=await action(qs,'submit',{name:q.name,client:q.client,options:[offer,costOffer],selected:0});
await action(qs,'save',{},400);
await action(qs,'approve',{},400);
q=await action(td,'approve');
q=await action(qs,'approve');
q=await action(gm,'approve');
q=await action(gm,'issue');
q=await action(gm,'accept',{selected:0});
const updated=structuredClone(initialRules);
updated.parameters.find(x=>x.code==='vat').value=12;
await request(td,{...propose,rules:updated});await request(gm,{...approve,id:2});
assert.equal((await request(td)).rules.parameters.find(x=>x.code==='vat').value,12);
assert.equal((await request(td)).quotes[0].options[0].calculation.gross,priced.gross);
const project={id:'P',originalContract:priced.gross,boq:priced.boq.filter(x=>x.include).map(x=>({itemNo:x.code,workType:x.workType,unit:x.unit,description:x.description,specification:x.specification,specificationSource:x.specificationSource,contractQuantity:x.quantity,contractRate:x.rate,designQuantity:x.design,rateOnly:x.rateOnly}))};
const details={selected:0,quote:q.id,basis:'Including VAT',confirm:true,vat:15,adjustment:0};
const user={username:'td',role:td};
assert.throws(()=>service.reconcile(user,{...project,originalContract:1},details),/reference/);
assert.equal(service.reconcile(user,project,details).difference,0);
assert.throws(()=>service.reconcile(user,project,details));
assert.equal((await request(td)).quotes[0].status,'Converted');
const future=structuredClone(initialRules);
future.parameters.find(p=>p.code==='nailWaste').value=9;
await request(td,{...propose,rules:future,effective:'2027-01-01'});
await request(gm,{...approve,id:3});
assert.equal((await request(td)).release,2,'future release must not take effect early');
q=await request(qs,{action:'new',name:'Other',client:'Client'});
const stale=q.version;
q=await action(qs,'submit',{name:q.name,client:q.client,selected:0,options:[offer]});
await action(td,'approve',{version:stale},400);
q=await action(td,'return');
const previous=q.id;
q=await action(engineer,'revise');
assert.equal(q.revision,1);
assert.equal((await request(td)).quotes.find(x=>x.id===previous).status,'Superseded');
assert.equal((await request(engineer)).contracts.length,0);
assert.ok(events.length>8);
db.close();
console.log('Quotation checks passed: formulas, grouping, alternatives, pricing, roles, release snapshots, approval and reconciliation.');
