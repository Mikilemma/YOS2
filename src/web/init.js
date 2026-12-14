// Resolve labels after each form render, including conditionally required rows.
function markRequiredFields(){
  const targets=new Set();
  for(const field of document.querySelectorAll('input:required,select:required,textarea:required,[aria-required="true"]')){
    if(field.matches(':disabled,[readonly],[type=hidden]')||field.closest('[hidden]'))continue;
    const cell=field.closest('td');
    const header=cell?.closest('table')?.tHead?.rows[0]?.cells[cell.cellIndex];
    const target=field.labels?.[0]||field.closest('.field')?.querySelector(':scope > label')||header||field;
    targets.add(target);
  }
  for(const mark of document.querySelectorAll('[data-required-mark]')){
    if(!targets.delete(mark.requiredTarget)||!mark.requiredTarget.isConnected)mark.remove();
  }
  for(const target of targets){
    const mark=document.createElement('span');
    mark.dataset.requiredMark='';
    mark.requiredTarget=target;
    mark.className='required-mark';
    mark.textContent='*';
    mark.title='Required';
    mark.setAttribute('aria-hidden','true');
    if(target.matches('input,select,textarea'))target.before(mark);
    else if(target.querySelector('input,select,textarea'))target.prepend(mark);
    else target.append(mark);
  }
}
new MutationObserver(markRequiredFields).observe(document.body,{
  subtree:true,childList:true,attributes:true,
  attributeFilter:['required','disabled','readonly','hidden','aria-required','type']
});
markRequiredFields();
bootstrap();
