function quotationRows(q,o){
  const c=o.calculation;
  const lines=c.boq.filter(x=>x.include);
  const rows=[['YAFRA','BILL OF QUANTITIES',qRev(q),q.status],['Project',q.name,'Client',q.client],['Option',o.name,'Date',q.issued||q.created],
    ['Item No.','Description','Unit','Quantity','Unit price (ETB)','Total price (ETB)']];
  if(c.heading?.description)rows.push(['SH-17',c.heading.description]);
  const headings=new Set();
  for(const type of new Set(lines.map(b=>b.workType))){
    const group=lines.filter(b=>b.workType===type);
    rows.push(['',type]);
    for(const b of group){
      if(b.shared&&b.specification&&!headings.has(b.activity)){
        rows.push([b.activity,b.specification]);headings.add(b.activity);
      }
      rows.push([b.code,b.description,b.unit,b.rateOnly?'RATE ONLY':b.quantity,b.rate,b.amount]);
    }
    rows.push(['','Subtotal · '+type,'','','',+group.reduce((n,b)=>n+b.amount,0).toFixed(c.settings.moneyDigits)]);
  }
  rows.push(['','Subtotal','','','',c.subtotal],['','Discount','','','',c.discount],['','Total excluding VAT','','','',c.net],
    ['','VAT '+c.settings.vat+'%','','','',c.tax],['','GRAND TOTAL','','','',c.gross],[],['','SUPPLY MATRIX']);
  if(c.marks?.length){
    rows.push(['Row','Description','Client / main contractor','YAFRA','External party']);
    for(const x of c.marks)rows.push([x.book+' D'+x.row,x.name.slice(x.name.indexOf(' · ')+3),x.external,x.internal,x.external?x.party:'']);
  }
  for(const x of o.supply)rows.push(['',x.name,x.party]);
  rows.push([],['','SPECIFICATIONS']);
  if(c.heading?.description)rows.push(['SH-17',c.heading.description,c.heading.source]);
  for(const b of lines)if(b.specification)rows.push([b.code,b.specification,b.specificationSource||'']);
  return rows;
}
function quotationSheet(q,o){
  const rows=quotationRows(q,o);
  return '<article class="q-print"><img width="116" src="/src/web/assets/yafra-logo.jpg" alt="YAFRA"><h2>Bill of quantities · '+esc(q.status)+'</h2>'+
    '<p>'+esc(qRev(q))+' · '+esc(q.issued||q.created)+' · '+esc(q.name)+' · '+esc(q.client)+' · '+esc(o.name)+'</p>'+
    qTable(rows[3],rows.slice(4).map(row=>row.map((v,i)=>typeof v==='number'&&i>3?qMoney(v,o.calculation.settings.moneyDigits):esc(v))))+'</article>';
}
function quotationDocument(q,o){
  if(!o.calculation||o.calculation.issues.length)return qWarning('Complete quantities, rates and reasons, then calculate to prepare the offer.');
  return qCard('Offer preview',qButtons(qButton('Excel','excel'),qButton('Print / save PDF','print'))+quotationSheet(q,o));
}
function exportQuotation(q,o,format){
  if(format==='excel')return saveXlsx(qRev(q).replace('/','-')+' '+o.name+'.xlsx',quotationRows(q,o),'YAFRA BOQ');
  const w=window.open('','_blank');
  if(!w)return toast('Allow the print window to save a PDF.');
  w.addEventListener('load',()=>w.print(),{once:true});
  w.document.write('<!doctype html><html><head><title>'+esc(qRev(q))+'</title><link rel="stylesheet" href="/src/web/quotations.css"></head><body>'+quotationSheet(q,o)+'</body></html>');
  w.document.close();

}
function quoteWaterfall(c){
  if(c.cost==null||c.issues.length)return '<p>Cost-based pricing is required for a complete cost bridge.</p>';
  const steps=[['Resource cost',0,c.cost]];
  let running=c.cost;
  for(const parameter of ['overhead','risk','contingency','markup']){
    const next=running*(1+c.settings[parameter]/100);
    steps.push([parameter,running,next]);running=next;
  }
  steps.push(['Unit rounding',running,c.subtotal],['Discount',c.subtotal,c.net],['Net price',0,c.net],['VAT',c.net,c.gross],['Gross',0,c.gross]);
  const peak=Math.max(1,...steps.map(x=>x[2]));
  return steps.map(([label,a,b])=>'<div class="mg-bar"><div><span>'+label+'</span><b>'+qMoney(b-a,c.settings.moneyDigits)+'</b></div>'+
    '<div class="mg-track"><div style="margin-left:'+100*Math.min(a,b)/peak+'%;width:'+100*Math.abs(b-a)/peak+'%;background:'+(a>b?'#b54c3f':'#22766f')+'"></div></div></div>').join('');
}
function quotationAnalytics(root,store,inPortfolio=true){
  const offers=store.quotes.filter(q=>q.status!=='Superseded');
  const won=offers.filter(q=>['Accepted','Converted'].includes(q.status));
  const total=items=>items.reduce((n,q)=>n+(q.options[q.selected].calculation?.gross||0),0);
  const pipeline=offers.filter(q=>['Approved','Issued'].includes(q.status));
  const groups=[['Draft','Returned'],['Review'],['Approved'],['Issued'],['Accepted','Converted'],['Rejected']];
  const slices=groups.map(g=>[g.join(' / '),offers.filter(q=>g.includes(q.status)).length]);
  const values=new Map(),monthly=new Map(),contracts=new Map(),variances=[],profit=[],resources=[],usage=[],production=[],bridges=[];
  const qty=n=>n==null?'—':qMoney(n,3);
  for(const q of offers){
    const option=q.options[q.selected],c=option.calculation;
    if(!c||c.issues.length)continue;
    const month=q.created.slice(0,7);
    monthly.set(month,(monthly.get(month)||0)+c.gross);
    const p=projectById(q.project),entry=store.contracts.find(x=>x.quote===q.id);
    const actual=p?financialPeriodSummary(p.commencementDate,today,p.id):null;
    profit.push([esc(q.name),qMoney(c.gross),qMoney(entry?.gross),qMoney(c.profit),c.net&&c.profit!=null?qMoney(c.profit/c.net*100)+'%':'—',qMoney(actual?.grossProfit)]);
    if(entry){
      const signedMonth=entry.at.slice(0,7);
      contracts.set(signedMonth,(contracts.get(signedMonth)||0)+entry.gross);
    }
    if(c.cost!=null)bridges.push('<details class="q-detail"><summary>'+esc(q.name+' · '+option.name)+'</summary>'+quoteWaterfall(c)+'</details>');
    const metrics=p?projectMetrics(p):null;
    const materialPlan=new Map(),equipmentPlan=new Map();
    for(const line of c.boq.filter(b=>b.include)){
      values.set(line.workType,(values.get(line.workType)||0)+line.amount);
      const signed=entry?.lines.find(x=>x.itemNo===line.code),item=metrics?.lines.find(x=>x.line.id===signed?.id);
      const executed=item?.executed,contract=signed?.contractQuantity;
      if(p&&option.lines[line.code]?.mode==='Cost'){
        for(const r of option.lines[line.code].resources||[]){
          const units=r.basis==='Productivity'?1/r.usage:Number(r.usage);
          if(r.materialKey){
            const amount=units*line.quantity*(1+r.waste/100);
            materialPlan.set(r.materialKey,(materialPlan.get(r.materialKey)||0)+amount);
          }
          if(r.history)equipmentPlan.set(r.catalogId+'·'+r.history.metric+'·'+r.history.unit,r);
        }
      }
      const bars=[line.design,line.quantity,contract,executed];
      const max=Math.max(1,...bars.map(n=>n||0));
      variances.push([esc(q.name+' · '+line.code),esc(line.unit),...bars.map((n,i)=>n==null?'—':
        '<div class="q-qty" style="--w:'+100*n/max+'%;--c:'+managementPalette[i]+'">'+qty(n)+'</div>'),
        line.design==null?'—':qty(line.quantity-line.design),signed?qty(contract-line.quantity):'—',item?qty(executed-contract):'—',item?qMoney((executed-contract)*signed.contractRate):'—']);
      if(item&&['m³','m3','kg'].includes(line.unit.toLowerCase()))resources.push([esc(q.name),esc(line.description),esc(line.unit),qty(contract),qty(executed),qty(executed-contract)]);
    }
    if(p){
      const ledger=materialLedgerRows(p.id);
      for(const key of new Set([...materialPlan.keys(),...ledger.map(x=>x.materialKey)])){
        const planned=materialPlan.get(key);
        const used=ledger.filter(x=>x.materialKey===key).reduce((n,x)=>n+Number(x.consumed||0)+Number(x.wastage||0),0);
        const m=materialByKey(key);
        usage.push([esc(p.name),esc(m?.name||key),esc(m?.unit),qty(planned),qty(used),planned==null?'—':qty(used-planned)]);
      }
      for(const r of equipmentPlan.values()){
        const logs=data.mechanicalLogs.filter(x=>x.projectId===p.id&&x.checked&&!x.legacyImported&&equipmentById(x.equipmentId)?.equipmentTypeId===r.catalogId&&
          x.productionMetricSnapshot===r.history.metric&&x.productionUnitSnapshot===r.history.unit&&x.operating>0);
        const hours=logs.reduce((n,x)=>n+Number(x.operating),0);
        const actualRate=hours?logs.reduce((n,x)=>n+Number(x.production),0)/hours:null;
        production.push([esc(p.name),esc(r.name),esc(r.history.unit+'/h'),qty(r.usage),qty(actualRate),actualRate==null?'—':qty(actualRate-r.usage)]);
      }
    }
  }
  const trend=[...new Set([...monthly.keys(),...contracts.keys()])].sort().map(k=>[k,monthly.get(k)||0,contracts.get(k)||0]);
  const peak=Math.max(1,...monthly.values(),...contracts.values());
  const coords=col=>trend.map((row,i)=>[20+560*i/Math.max(1,trend.length-1),135-120*row[col]/peak]);
  const points=coords(1);
  const chart=trend.length?'<svg viewBox="0 0 600 150" role="img" aria-label="Monthly offer totals"><polyline fill="none" stroke="#22766f" stroke-width="3" points="'+points.join(' ')+'"/><polyline fill="none" stroke="#9bb932" stroke-width="3" points="'+coords(2).join(' ')+'"/>'+points.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="5" fill="#779d19"><title>'+trend[i][0]+' · '+qMoney(trend[i][1])+'</title></circle>').join('')+'</svg>':'';
  root.innerHTML=(inPortfolio?qButtons(qButton('Portfolio','back')):'')+qCard('Quotation pipeline · latest revisions',
    '<div class="stat-strip">'+[['Quotations',offers.length],['Accepted or converted',won.length],['Acceptance rate',offers.length?qMoney(100*won.length/offers.length)+'%':'—'],['Approved or issued ETB',qMoney(total(pipeline))],['Won ETB',qMoney(total(won))],['Rejected',slices.at(-1)[1]]].map(([k,v])=>'<div class="stat-box"><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div>')+
    '<div class="mg-grid">'+managementDonut('Quotation status',slices,offers.length+' offers','No offers')+
      qCard('Monthly offer value · ETB','<p class="card-sub">Teal · offers by revision month. Green · signed BOQ totals by conversion month.</p>'+chart+qTable(['Month','Offers','Converted'],trend.map(([k,v,a])=>[k,qMoney(v),qMoney(a)])))+'</div>'+
    qCard('Value by work type · before discounts',qTable(['Work type','ETB'],[...values].map(([k,v])=>[esc(k),qMoney(v)])))+
    qCard('Resource cost to selling price · ETB',bridges.join('')||'<p>Requires full cost-based pricing.</p>')+
    qCard('Commercial comparison · ETB',qTable(['Project','Offered gross','Signed BOQ gross','Estimated profit','Margin','Profit to date'],profit))+
    qCard('Quantity and financial variance',qTable(['Project / item','Unit','Design','Offer','Signed','Executed','Offer − design','Signed − offer','Actual − signed','Value Δ ETB'],variances))+
    qCard('Consumption including waste · matched materials',qTable(['Project','Material','Unit','Estimated','Used','Variance'],usage))+
    qCard('Productivity · checked equipment records',qTable(['Project','Equipment','Unit','Estimated','Actual','Variance'],production))+
    qCard('Weight and volume · executed BOQ quantities',qTable(['Project','Activity','Unit','Signed','Executed','Variance'],resources));
}
