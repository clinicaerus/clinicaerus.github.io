(function(){
var K='aidia-curso1-m1',S={t:{},d:{},q:null};
try{S=Object.assign(S,JSON.parse(localStorage.getItem(K)||'{}'));}catch(e){}
function save(){try{localStorage.setItem(K,JSON.stringify(S));}catch(e){}}
var checks=[].slice.call(document.querySelectorAll('[data-done]'));
function paint(){var n=0;checks.forEach(function(c){var k=c.dataset.done,on=!!S.d[k];c.checked=on;if(on)n++;
var a=document.querySelector('.toc a[href="#'+k+'"]');if(a)a.classList.toggle('done',on);});
document.getElementById('pt').textContent=n+' de '+checks.length+' lecciones';
document.getElementById('pb').style.width=(100*n/checks.length)+'%';}
checks.forEach(function(c){c.addEventListener('change',function(){S.d[c.dataset.done]=c.checked;save();paint();});});
var areas=[].slice.call(document.querySelectorAll('textarea'));
areas.forEach(function(t){t.value=S.t[t.id]||'';t.addEventListener('input',function(){S.t[t.id]=t.value;save();});});
var f=document.getElementById('quiz'),out=document.getElementById('score');
f.addEventListener('submit',function(e){e.preventDefault();var ok=0,miss=0,sets=[].slice.call(f.querySelectorAll('fieldset'));
sets.forEach(function(s){var c=s.querySelector('input:checked');if(!c)miss++;});
if(miss){out.textContent=miss===1?'Te falta 1 pregunta por responder.':'Te faltan '+miss+' preguntas por responder.';return;}
sets.forEach(function(s){var c=s.querySelector('input:checked'),g=c.value===s.dataset.k,p=s.querySelector('.fb');if(g)ok++;
p.hidden=false;p.className='fb '+(g?'ok':'no');p.textContent=(g?'Correcto. ':'Revísala. ')+s.dataset.x;});
S.q=ok;save();out.textContent='Has acertado '+ok+' de '+sets.length+'. '+(ok>=7?'Has alcanzado el nivel orientativo del módulo.':'El nivel orientativo son 7 aciertos: repasa las lecciones señaladas y vuelve a intentarlo.');});
f.addEventListener('reset',function(){f.querySelectorAll('.fb').forEach(function(p){p.hidden=true;});out.textContent='';});
if(S.q!==null)out.textContent='Tu último resultado: '+S.q+' de '+f.querySelectorAll('fieldset').length+'.';
document.getElementById('dl').addEventListener('click',function(){var s='Curso I · Módulo 1 · Mi cuaderno\n\n';
areas.forEach(function(t){var l=document.querySelector('label[for="'+t.id+'"]');s+=l.textContent+'\n'+(t.value||'(sin responder)')+'\n\n';});
var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+s],{type:'text/plain;charset=utf-8'}));a.download='cuaderno-curso1-modulo1.txt';a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},1000);});
document.getElementById('wipe').addEventListener('click',function(){var b=this;if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Pulsa otra vez para borrar todo';return;}
S={t:{},d:{},q:null};save();areas.forEach(function(t){t.value='';});f.reset();paint();b.dataset.sure='';b.textContent='Borrar mis respuestas';});
paint();})();
