// Intérprete mínimo de los prototipos. NO llevar a la web: reescribir en TypeScript.

const h=React.createElement;class DCLogic extends React.Component{render(){return walk(document.getElementById('tpl').content,this.renderVals())}}
const get=(p,s)=>p.trim().split('.').reduce((o,k)=>o==null?o:o[k],s);
const val=(v,s)=>{const m=v.match(/^\{\{([^}]*)\}\}$/);return m?get(m[1],s):v.replace(/\{\{([^}]*)\}\}/g,(_,p)=>get(p,s))};
const sty=t=>{const o={};t.split(/;(?![^(]*\))/).forEach(d=>{const i=d.indexOf(':');if(i<0)return;const k=d.slice(0,i).trim();o[k.replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=d.slice(i+1).trim()});return o};
const EV={onclick:'onClick',onscroll:'onScroll',onpointermove:'onPointerMove',onpointerenter:'onPointerEnter',onpointerleave:'onPointerLeave',onfocus:'onFocus',class:'className',viewbox:'viewBox',preserveaspectratio:'preserveAspectRatio','stroke-width':'strokeWidth','vector-effect':'vectorEffect'};
function walk(n,s){return [...n.childNodes].map((c,i)=>{if(c.nodeType==3)return val(c.data,s)+'';if(c.nodeType!=1)return null;const t=c.tagName.toLowerCase();if(t=='helmet')return null;
if(t=='sc-for'){const as=c.getAttribute('as');return val(c.getAttribute('list'),s).map((x,j)=>h(React.Fragment,{key:i+'-'+j},...walk(c,{...s,[as]:x})))}
const p={key:i};for(const a of c.attributes){const v=val(a.value,s);p[EV[a.name]||a.name]=a.name=='style'?sty(v):v}const k=walk(c,s);return h(t,p,...k)})}
