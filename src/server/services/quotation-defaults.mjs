import {readFileSync} from 'node:fs';

// The same declarative JSON arrays supply the registration picker and the estimator.
const catalog=readFileSync(new URL('../../web/components/quotation-boq-catalog.js',import.meta.url),'utf8');
function readCatalog(name){
  const start=catalog.indexOf('const '+name+' =');
  if(start<0)throw Error('Missing '+name);
  const pos=catalog.indexOf('[',start);
  return JSON.parse(catalog.slice(pos,catalog.indexOf('];',pos)+1));
}
const templates=readCatalog('quotationBoqTemplates');
export const specs=readCatalog('quotationSpecifications');
export const workbookSupplyRows=readCatalog('workbookSupplyRows');
export const workbookParents=readCatalog('workbookParents');
export const workbookRanges=readCatalog('workbookRanges');
export function activityKey(code,reference=''){
  const raw=String(code||'').split('@')[0];
  const key=templates.find(t=>t.sheet+'!B'+t.row===reference)?.itemNo||raw;
  return workbookParents.find(p=>p.items.includes(key))?.activity||key;
}
const parameters=[
  ['steel',162,'mm²·m/kg'],['stock',12,'m'],['lap',50,'factor'],['hook',20,'factor'],
  ['nailExtra',.5,'m'],['nailWaste',3,'%'],['meshWaste',10,'%'],['strandExtra',1,'m'],
  ['beamDeduction',50,'mm'],['thickness',100,'mm'],['mobilization',1,'LS'],
  ['vat',15,'%'],['markup',0,'%'],['discount',0,'%'],['overhead',0,'%'],['risk',0,'%'],
  ['contingency',0,'%'],['moneyDigits',2,'factor']
].map(([code,value,unit])=>({code,value,unit,scope:'Company',description:code,active:true}));

const inputs=[];
function inputsFor(template,columns){
  for(const term of columns.split(/\s+/)){
    const [code,unit,initial='']=term.split(':');
    inputs.push({template,code,unit,initial,active:true});
  }
}
inputsFor('Nailing','wall:m depth:m spacing:m drilling:m bars:no diameter:mm angle:deg:0 horizontal:mm horizontalGap:mm vertical:mm verticalGap:mm beamWidth:cm:0 beamHeight:cm:0 mainCount:no:0 mainDia:mm:0 stirrup:mm:0 pitch:mm:0');
inputsFor('Shoring','wall:m excavation:m foundation:m:0 embed:m spacing:m pileDia:mm mainCount:no mainDia:mm spiral:mm pitch:mm cover:mm stiffener:mm:0 stiffGap:m:0');
for(const prefix of ['tie','waler'])inputsFor('Shoring',['Width:cm','Height:cm','Count:no','Dia:mm','Stirrup:mm','Pitch:mm','Cover:mm'].map(x=>prefix+x+':0').join(' '));
inputsFor('Anchor','strands:no drill:m');
const formulas=[];
function rule(template,code,unit,expression){
  formulas.push({template,code,unit,expression,active:true});
}
const nail=(...args)=>rule('Nailing',...args),pile=(...args)=>rule('Shoring',...args);
nail('nails','no','ROUNDUP(wall/spacing,0)');
nail('barLength','m','drilling+nailExtra');
nail('drillTotal','m','nails*drilling');
nail('barTotal','m','nails*barLength');
nail('barWeight','kg','diameter^2/steel*barTotal*bars*(1+nailWaste)');
nail('basePlates','no','nails');
nail('beamLength','m','wall');
nail('wallArea','m2','wall*depth');
nail('galvanized','m2','wallArea*(1+meshWaste)');
nail('shotVolume','m3','wallArea*thickness');
nail('meshWeight','kg','(ROUNDUP(depth/horizontalGap,0)+1)*(wall+(MAX(0,ROUNDUP(wall/stock,0)-1)+1)*lap*horizontal)*horizontal^2/steel+(ROUNDUP(wall/verticalGap,0)+1)*(depth+MAX(0,ROUNDUP(depth/stock,0)-1)*lap*vertical)*vertical^2/steel');
nail('beamSteel','kg','mainCount*(wall+MAX(0,ROUNDUP(wall/stock,0)-1)*lap*mainDia)*mainDia^2/steel+IF(stirrup>0,(ROUNDUP(wall/pitch,0)+1)*(2*(beamWidth+beamHeight-2*beamDeduction)+hook*stirrup)*stirrup^2/steel,wall*stirrup^2/steel)');
pile('wallDepth','m','excavation+foundation');
pile('pileDepth','m','wallDepth+embed');
pile('piles','no','ROUNDUP(wall/spacing,0)');
pile('pileLength','m','piles*(pileDepth-foundation)');
pile('concrete','m3','PI()*(pileDia/2)^2*pileLength');
pile('wallArea','m2','wall*wallDepth');
pile('shotArea','m2','(spacing-pileDia)*wallDepth*piles');
pile('shotVolume','m3','shotArea*thickness');
pile('laps','no','MAX(0,ROUNDUP(pileDepth/stock,0)-1)');
pile('cageMain','kg','mainCount*(pileDepth+laps*lap*mainDia)*mainDia^2/steel');
pile('circumference','m','PI()*(pileDia-2*cover)');
pile('cageSpiral','kg','(pileDepth*SQRT(circumference^2+pitch^2)/pitch+laps*lap*spiral)*spiral^2/steel');
pile('cageRings','kg','IF(stiffener>0,ROUNDUP(pileDepth/stiffGap,0)*circumference*stiffener^2/steel,wall*stiffener^2/steel)');
pile('cage','kg','piles*(cageMain+cageSpiral+cageRings)');
pile('walerLength','m','wall*layers');
for(const p of ['tie','waler']){
  // AH52 uses the wall length once. Keep this visible for engineering approval.
  pile(p+'Concrete','m3','wall*'+p+'Width*'+p+'Height');
  const beam='Count*(wall+MAX(0,ROUNDUP(wall/stock,0)-1)*lap*Dia)*Dia^2/steel+IF(Stirrup>0,ROUNDUP(wall/Pitch,0)*(2*(Width+Height-4*Cover)+hook*Stirrup)*Stirrup^2/steel,wall*Stirrup^2/steel)';
  pile(p+'Steel','kg','('+beam.replace(/Count|Dia|Stirrup|Pitch|Width|Height|Cover/g,key=>p+key)+')'+(p==='waler'?'*layers':''));
}
rule('Anchor','anchors','no','parentPiles');
rule('Anchor','strandLength','m','(drill+strandExtra)*anchors');

const map={
  SN15:'mobilization', SN23:'drillTotal',SN25:'manual',SN27:'manual',SN29:'manual',
  SN32:'wallArea',SN34:'meshWeight',SN36:'drillTotal',SN38:'barWeight',
  SH13:'mobilization',SH25:'pileLength',SH27:'rate',SH29:'rate',SH56:'cage',SH58:'concrete',
  SH62:'shotArea',SH64:'manual',SH66:'shotArea',SH71:'strandLength',SH77:'anchors',
  SH81:'wall',SH85:'tieConcrete',SH87:'tieSteel',SH91:'walerLength',SH95:'walerConcrete',SH97:'walerSteel'
};
const choices={SN23:'drilling:combined',SN25:'drilling:split',SN27:'drilling:split',SN29:'drilling:split',
  SH62:'shot:split',SH64:'shot:split',SH66:'shot:combined',SH81:'tie:combined',SH85:'tie:split',SH87:'tie:split',
  SH91:'waler:combined',SH95:'waler:split',SH97:'waler:split'};
const activities=[];
for(const item of templates){
  const key=item.itemNo.replace('-',''),source=map[key];
  if(!source)continue; // repeated diameter and strand rows are expanded by grouping
  const template=key.startsWith('SN')?'Nailing':['SH71','SH77'].includes(key)?'Anchor':'Shoring';
  const group=['SH25','SH27','SH29'].includes(key)?'pileDia':key==='SH71'?'strands':'';
  const spec=specs.find(s=>s.id===key.slice(0,2)+'-SP-'+item.specRow);
  activities.push({template,code:item.itemNo,source,group,choice:choices[key]||'',unit:item.unit,workType:item.workType,
    description:key==='SH71'?'Tie-back anchor installation':/^[abc]\)/.test(item.description)
      ?item.group.replace(/ - design set \d+$/,'')+' · '+item.description:item.description,
    specification:spec?.description||'',reference:item.sheet+'!B'+item.row,rate:'',active:true});
}
export const initialRules={
  parameters,inputs,formulas,activities,specifications:specs,
  templates:[{name:'Nailing',workType:'Soil Nailing',active:true},{name:'Shoring',workType:'Shoring',active:true}],
  ground:['S1 Soft soil','S2 Medium soil','S3 Dense soil','WR1 Highly weathered rock','WR2 Moderately weathered rock','R1 Slightly weathered rock','R2 Fresh/sound rock'].map(name=>({name,active:true})),
  supply:[], reviewers:[
    {stage:'Technical',role:'Technical Director'},{stage:'Commercial',role:'Estimator/QS'},{stage:'Management',role:'General Manager'}
  ]
};

