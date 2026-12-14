// Formula values carry length and mass powers. Evaluate in metres and kilograms.
const units = new Map(Object.entries({
  m:[1,1,0],ml:[1,1,0],cm:[.01,1,0],mm:[.001,1,0],m2:[1,2,0],'m²':[1,2,0],
  m3:[1,3,0],'m³':[1,3,0],kg:[1,0,1],'kg/m':[1,-1,1],'mm²·m/kg':[.000001,3,-1],
  '%':[.01,0,0],factor:[1,0,0],no:[1,0,0],'no.':[1,0,0],ls:[1,0,0],deg:[1,0,0]
}));
export function ensure(ok,message){if(!ok)throw Error(message);}
export function number(value,label,min=0,max=1e12){
  ensure((typeof value==='number'||typeof value==='string'&&value.trim())&&Number.isFinite(+value)&&+value>=min&&+value<=max,'Invalid or missing '+label);
  return +value;
}
export function quantity(value,unit){
  const def=units.get(String(unit).toLowerCase());
  ensure(def,'Unsupported unit '+unit);
  return [value*def[0],def[1],def[2]];
}
function compatible(a,b){
  ensure(a[1]===b[1]&&a[2]===b[2],'Incompatible units in calculation');
}
export function convert(q,unit){
  const u=quantity(1,unit);
  compatible(q,u);
  return q[0]/u[0];
}
export function rounded(n,d=0,mode='ROUND'){
  const scale=10**number(d,'rounding precision',0,10);
  const x=Math.abs(n)*scale;
  const eps=Number.EPSILON*x*2;
  return Math.sign(n)*(mode==='ROUNDUP'?Math.ceil(x-eps):mode==='ROUNDDOWN'?Math.floor(x+eps):Math.round(x+eps))/scale;
}
const operations=new Map([['=',1],['<>',1],['>',1],['<',1],['>=',1],['<=',1],['+',2],['-',2],['*',3],['/',3],['^',4]]);
const scalar=n=>[n,0,0];
function binary(op,a,b){
  const [x,l,m]=a,[y,k,h]=b;
  if(op==='*')return [x*y,l+k,m+h];
  if(op==='/'){ensure(y!==0,'Division by zero');return [x/y,l-k,m-h];}
  if(op==='^'){compatible(b,scalar(0));ensure(Number.isInteger(y)&&Math.abs(y)<=12,'Invalid exponent');return [x**y,l*y,m*y];}
  if(x!==0&&y!==0||op==='+'||op==='-')compatible(a,b);
  if(op==='+'||op==='-')return [op==='+'?x+y:x-y,l,m];
  return scalar(Number({'=':x===y,'<>':x!==y,'>':x>y,'<':x<y,'>=':x>=y,'<=':x<=y}[op]));
}
function call(name,args){
  if(name==='PI'&&!args.length)return scalar(Math.PI);
  ensure(args.length,'Missing function arguments');
  const first=args[0], values=args.map(x=>x[0]);
  if(['ROUND','ROUNDUP','ROUNDDOWN'].includes(name)&&args.length<=2){
    const digits=args[1]?convert(args[1],'factor'):0;
    ensure(Number.isInteger(digits),'Use integer precision');
    return [rounded(first[0],digits,name),first[1],first[2]];
  }
  if(name==='SQRT'&&args.length===1)return [Math.sqrt(first[0]),first[1]/2,first[2]/2];
  if(name==='AND'||name==='OR')return scalar(Number(name==='AND'?values.every(Boolean):values.some(Boolean)));
  for(const arg of args)compatible(first,arg);
  ensure(['MAX','MIN','SUM'].includes(name),'Unknown function or wrong arguments for '+name);
  return [name==='SUM'?values.reduce((x,y)=>x+y,0):name==='MIN'?Math.min(...values):Math.max(...values),first[1],first[2]];
}
// Parse once into closures. No JavaScript execution or property access is allowed.
export function compile(text){
  ensure(typeof text==='string'&&text.length<=1200,'Invalid formula length');
  const tokens=text.match(/\d+(?:\.\d+)?|\.\d+|[A-Za-z_]\w*|<=|>=|<>|\S/g)||[];
  let i=0;
  const take=s=>tokens[i]===s&&++i;
  function expr(level=0){
    const token=tokens[i++];
    ensure(token,'Missing operand');
    let fn;
    if(token==='('){fn=expr();ensure(take(')'),'Missing closing parenthesis');}
    else if(token==='-'){const arg=expr(4);fn=get=>binary('*',scalar(-1),arg(get));}
    else if(/^[.0-9]/.test(token))fn=()=>scalar(number(token,'constant'));
    else if(/^[A-Za-z_]/.test(token)){
      if(take('(')){
        const args=[];
        if(!take(')')){
          do{args.push(expr());}while(take(','));
          ensure(take(')'),'Missing closing parenthesis');
        }
        const name=token.toUpperCase();
        ensure(['IF','ROUND','ROUNDUP','ROUNDDOWN','MIN','MAX','SUM','SQRT','PI','AND','OR'].includes(name),'Unknown function '+name);
        if(name==='IF')ensure(args.length===3,'IF requires three arguments');
        fn=get=>name==='IF'?args[args[0](get)[0]?1:2](get):call(name,args.map(f=>f(get)));
      }else fn=get=>get(token);
    }else throw Error('Unexpected token '+token);
    while(operations.get(tokens[i])>=level){
      const op=tokens[i++],left=fn,right=expr(operations.get(op)+(op==='^'?0:1));
      fn=get=>binary(op,left(get),right(get));
    }
    return fn;
  }
  const parsed=expr();
  ensure(i===tokens.length,'Unexpected formula input');
  return get=>{
    const result=parsed(get);
    ensure(Number.isFinite(result[0]),'Non-finite result');
    return result;
  };
}
