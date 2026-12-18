import {inspect,examples,report} from './core.mjs';
import {$,el,readInteger,table,download} from './share.mjs';
let current;
function update() {
  try {
    current=inspect(Object.fromEntries(['hosts','links','users'].map(k=>[k,$(k).value])),readInteger('other'));
    $('error').textContent=''; $('export').disabled=false;
    $('tracked').textContent=current.tracked; $('total').textContent=current.total; $('issue-count').textContent=current.issues.length;
    $('status').textContent=current.ok ? 'The supplied inventories agree in this model.' : `${current.issues.length} issue(s) need attention.${current.syntaxErrors ? ' Counts exclude malformed rows.' : ''}`;
    $('issues').replaceChildren(...current.issues.map(i=>{const li=el('li');li.append(el('strong',`${i.table.toUpperCase()}${i.line ? ' · line '+i.line : ''} · ${i.code}`),el('span',i.message));return li;}));
    table($('link-view'),['Remote host','Link','Owner','State'],current.links.map(l=>[l.host,l.link,l.user,l.state]),'Parsed LINK records (valid rows only)');
  } catch(error) {
    current=null; $('error').textContent=error.message; $('status').textContent='Correct the input to inspect these inventories.';
    $('export').disabled=true; for(const id of ['tracked','total','issue-count'])$(id).textContent='—';
    $('issues').replaceChildren();$('link-view').replaceChildren();
  }
}
function loadExample(){for(const k of ['hosts','links','users'])$(k).value=examples[$('example').value][k];$('other').value='0';update();}
for(const id of ['hosts','links','users','other'])$(id).addEventListener('input',update);
$('load').addEventListener('click',loadExample);
$('export').addEventListener('click',()=>{if(current)download(report(current),'rfc-0009-table-audit.txt');});
loadExample();
