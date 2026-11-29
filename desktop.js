/* =========================================================================
   Prompt Engineer - desktop UI (index.html). The engine is in core.js.
   ========================================================================= */
/* ================= i18n ================= */
/* I18N + LANGS now live in the shared i18n.js file */

const $ = id => document.getElementById(id);
let LANG = 'ar';
const t = k => (I18N[LANG] && I18N[LANG][k] !== undefined ? I18N[LANG][k] : (I18N.en[k] !== undefined ? I18N.en[k] : (I18N.ar[k] || k)));
const L = () => (LANG === 'ar' ? 0 : 1);          // Arabic is index 0, every other language index 1
const tx = x => (Array.isArray(x) ? (x[L()] ?? x[0] ?? '') : x);
const pname = (p,i) => t('preset.'+i);

function applyI18n(){
  document.querySelectorAll('[data-i18n]').forEach(e=>{
  const txt=t(e.dataset.i18n);
  const ic=e.querySelector('svg');
  if(!ic){ e.textContent=txt; return; }
  /* the icon stays, only the words change */
  const frag=document.createDocumentFragment();
  frag.appendChild(ic);
  frag.appendChild(document.createTextNode(' '+txt));
  e.replaceChildren(frag);
});
  document.querySelectorAll('[data-i18n-label]').forEach(e=>{ e.setAttribute('label', t(e.dataset.i18nLabel)); });
  document.querySelectorAll('[data-i18n-ph]').forEach(e=>{ e.placeholder = t(e.dataset.i18nPh); });
  document.querySelectorAll('[data-i18n-title]').forEach(e=>{ e.title = t(e.dataset.i18nTitle); });
  document.documentElement.lang = LANG;
  const meta = LANGS.find(l=>l.code===LANG) || LANGS[0];
  document.documentElement.dir = meta.dir;
  document.documentElement.className = 'script-' + meta.script;
  document.title = L() === 1 ? 'Prompt Engineer — AI Prompt Builder' : 'مهندس البرومبت — Prompt Engineer';
}
/* the answer-language <select> must offer every shipped language, not just ar/en.
   Built from LANGS so it can never fall out of sync with the dictionary. */
function fillAnswerLangs(){
  const sel=$('lang'); if(!sel) return;
  const cur=sel.value;
  sel.innerHTML='';
  const add=(v,label)=>{ const o=document.createElement('option'); o.value=v; o.textContent=label; sel.appendChild(o); };
  add('same', t('opt.same'));
  (typeof LANGS!=='undefined'?LANGS:[]).forEach(l=>add(l.code,l.native));
  sel.value = Array.prototype.some.call(sel.options, o=>o.value===cur) ? cur : 'same';
}

function setLang(lg, silent){
  if(!I18N[lg]) lg = 'ar';
  LANG = lg;
  try{ localStorage.setItem('pe_lang', lg); }catch(e){}
  document.getElementById('langIcon').innerHTML = hi('globe-alt');
  document.getElementById('langName').textContent = (LANGS.find(l=>l.code===lg)||{}).native || lg;
  renderLangMenu();
  applyI18n();
  labelIconButtons();
  fillAnswerLangs();
  renderPresetCats(); renderPresets(); renderTaskTemplates(); render(); renderHistory(); renderAi();
  renderLibrary($('libList'), $('libSearch') && $('libSearch').value);
  renderOpenTools($('openTools'));
  if(typeof renderSkillCats==='function') renderSkillCats();
  if(typeof renderCommands==='function') renderCommands();
  if(typeof renderBests==='function') renderBests();
  if(typeof paintDuotone==='function') paintDuotone();
  if(typeof paintDuotone==='function') paintDuotone();
  if(qEl && qEl.value) filterUI(qEl.value);
  markActive();
  if(!silent) toast(t('msg.lang'));
}

let PRESET_CAT='all';
function renderPresetCats(){
  const box=$('presetCats');
  if(!box || !window.PE_SKILLS) return;
  const C=window.PE_SKILLS.cats;
  box.innerHTML='';
  const mk=(code,label)=>{
    const b=document.createElement('button');
    b.type='button'; b.className='sk-cat'+(PRESET_CAT===code?' active':'');
    b.innerHTML=hi(CAT_ICONS[code]||'sparkles')+'<span>'+label+'</span>';
    b.onclick=()=>{ PRESET_CAT=code; renderPresetCats(); renderPresets(); };
    box.appendChild(b);
  };
  mk('all', t('skills.all'));
  Object.keys(C).forEach(k=>mk(k, C[k].n[L()===1?1:0]));
}
function renderPresets(){
  const box=$('presets'); box.innerHTML='';
  let shown=0;
  PRESETS.forEach((p,i)=>{
    if(PRESET_CAT!=='all' && p.cat!==PRESET_CAT) return;
    shown++;
    const b=document.createElement('button');
    b.className='chip';
  b.innerHTML=di('preset.'+i)+'<span>'+pname(p,i)+'</span>'; b.dataset.i=i;
    b.onclick=()=>applyPreset(i);
    box.appendChild(b);
  });
  const cnt=$('presetCount');
  if(cnt) cnt.textContent = shown + ' / ' + PRESETS.length;
}
/* ===== Ready templates for the task and role fields — built from the presets ===== */
const TPL_FIELDS = {
  task:{field:'task', btn:'tplBtn', panel:'tplPanel', list:'tplList', cnt:'tplCnt', msg:'msg.tasktpl'},
  role:{field:'role', btn:'roleTplBtn', panel:'roleTplPanel', list:'roleTplList', cnt:'roleTplCnt', msg:'msg.roletpl'}
};
function tplValue(p,kind){ return kind==='task' ? p.set.task : p.set.role; }
function tplTitle(p,kind){ return kind==='task' ? tx(p.name) : tx(p.set.role); }
function renderTaskTemplates(){
  Object.keys(TPL_FIELDS).forEach(kind=>{
    const cfg=TPL_FIELDS[kind], box=$(cfg.list); if(!box) return;
    box.innerHTML='';
    PRESETS.forEach((p,i)=>{
      const txt=tplValue(p,kind); if(!txt) return;
      const b=document.createElement('button');
      b.type='button'; b.className='tpl-item'; b.dataset.i=i; b.dataset.kind=kind;
      b.innerHTML=di('preset.'+i)+'<b></b><span></span>';
      b.querySelector('b').textContent=tplTitle(p,kind);
      b.querySelector('span').textContent= kind==='task' ? tx(txt) : tx(p.name);
      b.onclick=()=>useTemplate(kind,i);
      box.appendChild(b);
    });
    const cnt=$(cfg.cnt); if(cnt) cnt.textContent=box.children.length;
  });
}
function useTemplate(kind,i){
  const cfg=TPL_FIELDS[kind];
  applyPreset(i);                              /* fills role, audience, tones, format, length, constraints… */
  const el=$(cfg.field);
  el.value=tx(tplValue(PRESETS[i],kind));
  el.dispatchEvent(new Event('input',{bubbles:true}));
  el.dispatchEvent(new Event('change',{bubbles:true}));
  document.querySelectorAll('.tpl-item[data-kind="'+kind+'"]')
          .forEach(x=>x.classList.toggle('active',Number(x.dataset.i)===i));
  toggleTemplatePanel(kind,false);
  el.focus();
  if(el.setSelectionRange) el.setSelectionRange(0,0);
  toast(t(cfg.msg)+(kind==='task' ? tx(PRESETS[i].name) : tx(PRESETS[i].set.role)));
}
function toggleTemplatePanel(kind,force){
  const cfg=TPL_FIELDS[kind], p=$(cfg.panel), b=$(cfg.btn); if(!p) return;
  const open = force===undefined ? p.hidden : !!force;
  p.hidden=!open;
  if(b) b.setAttribute('aria-expanded',String(open));
}
function toggleTaskPanel(force){ toggleTemplatePanel('task',force); }
function applyPreset(i){
  const s=PRESETS[i].set;
  document.querySelectorAll('#presets .chip').forEach((c,j)=>c.classList.toggle('active',j===i));
  /* the task field belongs to the ready-task picker, but a quick preset chip
     should fill it too so the whole builder is consistent */
  if(s.task!==undefined) $('task').value=tx(s.task);
  if(s.role!==undefined) $('role').value=tx(s.role);
  if(s.audience!==undefined) $('audience').value=tx(s.audience);
  if(s.tone!==undefined) setChips('toneChips',s.tone);
  if(s.fmt!==undefined) setChips('fmtChips',s.fmt);
  if(s.length!==undefined) $('length').value=s.length;
  if(s.constraints!==undefined) $('constraints').value=tx(s.constraints);
  if(s.avoid!==undefined) $('avoid').value=tx(s.avoid);
  /* clear every toggle first, then apply the ones this preset declares */
  Object.keys(FLAGS).forEach(k=>setFlag(k,false));
  if(s.flags) Object.keys(s.flags).forEach(k=>setFlag(k,s.flags[k]));
  /* القالب النصي يعيد الوضع إلى النص، وقالب الصور يفعّل وضع الصور */
  if(s.img===undefined) setFlag('img', false);
  else { setFlag('img',s.img); if(s.img) $('task').focus(); }
  render();
  toast(t('msg.preset')+tx(PRESETS[i].name));
}
function setChips(boxId,vals){
  document.querySelectorAll('#'+boxId+' input').forEach(inp=>{ inp.checked = vals.indexOf(inp.value)>=0; });
}
function getChips(boxId){
  return Array.prototype.map.call(document.querySelectorAll('#'+boxId+' input:checked'), i=>i.value);
}
/* see mobile/ui.js -- counts toggles only, derived from the markup */
const TECH_MAX = document.querySelectorAll('.tg[data-tg]:not([data-tg="img"]):not([data-tg="phased"])').length;

function setFlag(k,v){
  FLAGS[k]=v;
  document.querySelectorAll('.tg[data-tg="'+k+'"]').forEach(el=>el.classList.toggle('on',v));
  if(k==='few') $('fewBox').style.display = v?'block':'none';
  if(k==='img') $('imgBox').style.display = v?'block':'none';
}

/* ================= State ================= */
const FLAGS = {ask:false, cot:false, self:false, few:false, img:false, phased:false,
               direct:false, sources:false, alts:false, balanced:false, simple:false, plan:false};

document.querySelectorAll('.tg').forEach(el=>{
  el.addEventListener('click',()=>{ const k=el.dataset.tg; setFlag(k,!FLAGS[k]); render(); });
});
document.querySelectorAll('input,textarea,select').forEach(el=>{
  el.addEventListener('input',renderSoon); el.addEventListener('change',renderNow);
});

function readV(){
  return {
    task:$('task').value.trim(), role:$('role').value.trim(), context:$('context').value.trim(),
    audience:$('audience').value.trim(), constraints:$('constraints').value.trim(), avoid:$('avoid').value.trim(),
    length:$('length').value, lang:$('lang').value,
    tone:getChips('toneChips'), fmt:getChips('fmtChips'),
    in1:$('in1').value.trim(), out1:$('out1').value.trim(), in2:$('in2').value.trim(), out2:$('out2').value.trim()
  };
}

/* Reshape the finished prompt for the target model.
   Claude: wrap every section in an XML-ish tag, the shape it parses best.
   DeepSeek: ask for the reasoning explicitly before the answer.
   Llama: drop the quoted padding and the extra blank lines. */

let CURRENT='';
function render(){
  /* the [placeholders] stay in the fields — they are resolved when the prompt is built */
  const v=readV();
  CURRENT = substituteVars(FLAGS.img ? buildImage(v) : buildText(v));
  const empty = !v.task && !v.role && !v.context && !v.audience && !v.constraints && !v.avoid &&
                !v.tone.length && !v.fmt.length && !v.length && !FLAGS.few && !FLAGS.img;
  $('preview').textContent = empty ? t('preview.start') : CURRENT;
  /* an image prompt is always English (and carries --ar / --s flags), so it
     must never be laid out right-to-left */
  $('preview').style.direction = (FLAGS.img || L() === 1) ? 'ltr' : 'rtl';
  const words = CURRENT.split(/\s+/).filter(Boolean).length;
  const toks = tokenEstimate(CURRENT);
  const tokEl=$('msTok'); if(tokEl) tokEl.textContent = toks.toLocaleString('en-US');
  const costEl=$('msCost'); if(costEl){
    const c=costEstimate(toks);
    costEl.textContent = c.map(x=>x.label.split(' ')[0]+' $'+x.usd).join(' · ');
  }
  renderVarBar();
  if(typeof renderPhases==='function') renderPhases();
  if(typeof renderGaps==='function') renderGaps();
  if(typeof renderTokens==='function') renderTokens();
  if(typeof renderSuggestions==='function') renderSuggestions();
  if(typeof renderSkills==='function' && $('skillsPanel') && !$('skillsPanel').hidden){
    renderSkills();
    if(SK_TAB==='commands') renderCommands();
  }
  if(typeof fillModelSelect==='function') fillModelSelect();
  if(typeof modelTune==='function') modelTune();
  $('stWords').textContent = words;
  $('stChars').textContent = CURRENT.length;
  $('stSecs').textContent = (CURRENT.match(/^## /gm)||[]).length;
  const activeFlags = Object.keys(FLAGS).filter(k=>k!=='img' && k!=='phased' && FLAGS[k]).length;
  const tech = activeFlags;
  $('stTech').textContent = tech+' / '+TECH_MAX;
  $('modeTag').textContent = FLAGS.img ? t('mode.img') : t('mode.text');
  score(v);
  saveDraftSoon();
}

function score(v){
  const box=$('checks'); box.innerHTML='';
  let got=0,total=0;
  CHECKS.forEach(c=>{
    total+=c.w; const pass=c.ok(v); if(pass) got+=c.w;
    const d=document.createElement('div');
    d.className='chk'+(pass?' done':'');
    d.innerHTML='<span class="ic">'+hi(pass?'check-circle':'minus-circle')+'</span><div><div class="t">'+tx(c.t)+'</div>'+(pass?'':'<div class="d">'+tx(c.d)+'</div>')+'</div>';
    d.title = tx(c.d);
    d.onclick=()=>focusField(c.f);
    box.appendChild(d);
  });
  const p=Math.round(got/total*100);
  $('ring').style.setProperty('--p',p);
  $('score').textContent=p+'%';
  const col = p>=80?'var(--green)':p>=50?'var(--amber)':'var(--red)';
  $('ring').style.background='conic-gradient('+col+' '+p+'%, var(--track) 0)';
  $('scoreTip').innerHTML = p>=80 ? t('q.good') : (p>=50 ? t('q.mid') : t('q.low'));
  syncMini();
}
function focusField(f){
  const tgEl = document.querySelector('.tg[data-tg="'+f+'"]');
  if(tgEl){
    tgEl.scrollIntoView({behavior:'smooth',block:'center'});
    tgEl.style.boxShadow='0 0 0 3px rgba(108,140,255,.5)'; setTimeout(()=>tgEl.style.boxShadow='',1100); return;
  }
  let el=null;
  if(f==='fmtChips'||f==='toneChips') el=document.querySelector('#'+f+' input');
  else el=$(f);
  if(el){ el.scrollIntoView({behavior:'smooth',block:'center'}); el.focus({preventScroll:true});
    const box = el.closest('.fsec')||el.parentElement;
    box.style.boxShadow='0 0 0 3px rgba(108,140,255,.5)'; setTimeout(()=>box.style.boxShadow='',1200);
  }
}

let TARGET_MODEL='auto';
function fillModelSelect(){
  const sel=$('targetModel'); if(!sel) return;
  /* keep the user's choice: another handler may call render() before our own
     change listener runs, and rebuilding the options used to reset the select */
  const cur = sel.value || TARGET_MODEL;
  const keys = Object.keys(MODEL_TUNE);
  if(sel.options.length !== keys.length){
    sel.innerHTML='';
    keys.forEach(k=>{
      const o=document.createElement('option'); o.value=k;
      sel.appendChild(o);
    });
  }
  /* always refresh the labels -- they are localised and must follow the UI
     language, not the language that was active when the list was built */
  keys.forEach((k,i)=>{ if(sel.options[i]) sel.options[i].textContent = t('mdl.'+k); });
  if(MODEL_TUNE[cur]) sel.value=cur; else sel.value=TARGET_MODEL;
}
function modelTune(){
  const m=MODEL_TUNE[TARGET_MODEL]||MODEL_TUNE.auto;
  const ar=LANG==='ar';
  const noteEl=$('modelNote');
  if(noteEl) noteEl.textContent = t('mdl.note.'+TARGET_MODEL) || '';
  return m;
}

/* ================= Intent gap analyser ================= */
/* Looks for the requirements a strong prompt usually carries and
   reports the ones that are missing, each with a one-click fix. */
function renderGaps(){
  const box=$('gapList'); if(!box) return;
  const gaps=findGaps();
  const ar=LANG==='ar';
  box.innerHTML='';
  if(!gaps.length){
    box.innerHTML='<div class="gap-ok">'+hi('check-circle')+'<span>'+t('gap.none')+'</span></div>';
    return;
  }
  gaps.forEach(g=>{
    const row=document.createElement('div'); row.className='gap';
    const ic=document.createElement('span'); ic.className='gap-ic'; ic.innerHTML=hi('exclamation-triangle');
    const tx=document.createElement('span'); tx.className='gap-t';
    tx.textContent=(ar?g.ar:g.en);
    const btn=document.createElement('button'); btn.className='gap-fix'; btn.type='button';
    btn.innerHTML=hi('plus'); btn.append(' '+t('gap.add'));
    btn.onclick=()=>applyGapFix(g);
    row.appendChild(ic); row.appendChild(tx); row.appendChild(btn);
    box.appendChild(row);
  });
}
function applyGapFix(g){
  const ar=LANG==='ar';
  const FILL={
    lang:{field:'task', value: ar? 'using Python' : 'using Python'},
    audience:{field:'audience', value: ar? 'متخصصون في المجال، يقرؤون للقرار العملي' : 'Practitioners in the field, reading to make a decision'},
    length:{field:'length', value:'medium'},
    constraints:{field:'constraints', value: ar? 'التزم بمطلوب المهمة دون إضافة خارجها\nوضّح الخطوة التالية بعد كل نقطة'
                                          : 'Stay within the scope of the task and add nothing outside it\nState the next step after every point'},
    task:{field:'task', value:''},
    fmt:{field:'fmtChips', value:['md']},
    lang_out:{field:'lang', value:'en'}
  };
  const f=FILL[g.fix]; if(!f) return;
  if(f.field==='fmtChips'){ setChips('fmtChips', f.value); }
  else {
    const el=$(f.field); if(!el) return;
    if(el.tagName==='SELECT') el.value=f.value; else el.value=f.value;
  }
  render();
  toast(t('gap.fixed'));
}

/* When the user asks for N stages we always keep the shape
   research -> plan -> draft -> expand -> review -> final, truncated to N.
   One stage is simply the whole prompt unchanged. */
/* stages the user edited by hand, kept across re-renders */
const PHASE_EDITS = {};

function buildPhases(n){
  const v=readV();
  const plan=phasePlan(n);
  if(plan[0]==='all'){
    const ar1 = LANG==='ar';
    const one = {
      n:1,
      title: ar1?PHASES[2].ar.title:PHASES[2].en.title,
      goal:  ar1?'البرومبت كاملًا في رسالة واحدة':'The complete prompt in a single message',
      text: CURRENT || (ar1?'اكتب مهمتك أولًا.':'Write your task first.')
    };
    return [one];
  }
  const ctx=[];
  if(v.task) ctx.push('TASK: '+v.task);
  if(v.role) ctx.push('ROLE: '+v.role);
  if(v.audience) ctx.push('AUDIENCE: '+v.audience);
  if(v.context) ctx.push('CONTEXT: '+v.context);
  if(v.constraints) ctx.push('REQUIREMENTS:\n'+v.constraints);
  if(v.avoid) ctx.push('DO NOT:\n'+v.avoid);
  const head=ctx.join('\n\n');
  const out=[];
  plan.forEach((idx,k)=>{
    const p=PHASES[idx];
    const L = LANG==='ar' ? 0 : 1;
    const title=p.ar.title;
    const body=p.ar.body;
    const goal=p.ar.goal;
    void L; void title; void body; void goal;
    const isFirst=k===0, isLast=k===plan.length-1;
    const link = isFirst ? '' : '\n\nCONTINUE FROM THE PREVIOUS STAGE. Do not restart it.\n';
    const close = isLast ? '\n\nDeliver this stage only. The next stage continues from your output.' : '';
    out.push({
      n:k+1,
      title: isFirst ? p.ar.title : p.ar.title,
      goal: p.ar.goal,
      text: (isFirst? head+'\n\n' : '') + link + p.ar.body + close,
      en: { title: p.en.title, goal: p.en.goal, body: p.en.body }
    });
  });
  return out;
}
function renderPhases(){
  const list=$('phaseList'); if(!list) return;
  const bar=$('phaseBar');
  if(bar){ bar.hidden = !FLAGS.phased; if(!FLAGS.phased) delete bar.dataset.shown; }
  if(!FLAGS.phased){ list.innerHTML=''; return; }
  /* bring the stage options into view: the key lives far above the bar */
  if(bar && !bar.dataset.shown){
    bar.dataset.shown='1';
    try{ bar.scrollIntoView({behavior:'smooth', block:'center'}); }catch(e){}
  }
  const n=Number(($('phaseCountSel')||{}).value||1);
  const phases=buildPhases(n);
  list.innerHTML='';
  phases.forEach((ph,i)=>{
    const box=document.createElement('div'); box.className='phase';
    const h=document.createElement('div'); h.className='phase-h';
    h.innerHTML='<span class="phase-n">'+(i+1)+'</span><b></b><span class="phase-goal"></span>';
    h.querySelector('b').textContent=ph.title;
    h.querySelector('.phase-goal').textContent=ph.goal;
    /* the full stage text in a text box, under the copy button */
    const ta=document.createElement('textarea');
    ta.className='phase-txt'; ta.rows=6; ta.spellcheck=false;
    ta.value = (PHASE_EDITS[ph.n]!==undefined) ? PHASE_EDITS[ph.n] : ph.text;
    ta.addEventListener('input',()=>{ PHASE_EDITS[ph.n]=ta.value; });
    const b=document.createElement('button'); b.className='btn small ghost phase-cp'; b.type='button';
    b.innerHTML="<svg class=\"hi\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M8.25 7.5V6.10822C8.25 4.97324 9.09499 4.01015 10.2261 3.91627C10.5994 3.88529 10.9739 3.85858 11.3495 3.83619M15.75 18H18C19.2426 18 20.25 16.9926 20.25 15.75V6.10822C20.25 4.97324 19.405 4.01015 18.2739 3.91627C17.9006 3.88529 17.5261 3.85858 17.1505 3.83619M15.75 18.75V16.875C15.75 15.011 14.239 13.5 12.375 13.5H10.875C10.2537 13.5 9.75 12.9963 9.75 12.375V10.875C9.75 9.01104 8.23896 7.5 6.375 7.5H5.25M17.1505 3.83619C16.8672 2.91757 16.0116 2.25 15 2.25H13.5C12.4884 2.25 11.6328 2.91757 11.3495 3.83619M17.1505 3.83619C17.2152 4.04602 17.25 4.26894 17.25 4.5V5.25H11.25V4.5C11.25 4.26894 11.2848 4.04602 11.3495 3.83619M6.75 7.5H4.875C4.25368 7.5 3.75 8.00368 3.75 8.625V20.625C3.75 21.2463 4.25368 21.75 4.875 21.75H14.625C15.2463 21.75 15.75 21.2463 15.75 20.625V16.5C15.75 11.5294 11.7206 7.5 6.75 7.5Z\"/></svg> ' + t('ph.copy');"
    b.onclick=()=>copy(ta.value);
    box.appendChild(h); box.appendChild(b); box.appendChild(ta);
    list.appendChild(box);
  });
}

/* ================= Token & cost estimate ================= */
/* Rough but honest: ~4 chars per token for Latin, ~1.3 chars per token for
   CJK and Arabic. Shown as a range so nobody mistakes it for a bill. */

function renderSuggestions(){
  const box=$('sugList');
  if(!box) return;
  const pick = a => (typeof L === 'function') ? (L()===1 ? a[1] : a[0]) : tx(a);
  const list=buildSuggestions();
  box.innerHTML='';
  if(!list.length){
    const e=document.createElement('div');
    e.className='sug-empty';
    e.textContent=t('sug.empty');
    box.appendChild(e);
    return;
  }
  list.forEach(x=>{
    const el=document.createElement('div');
    el.className='sug-item sug-'+x.kind;
    const badge=document.createElement('span');
    badge.className='sug-badge';
    badge.textContent=t('sug.'+(x.kind==='cmd'?'cmd':x.kind));
    const body=document.createElement('div');
    body.className='sug-body';
    const title=document.createElement('div');
    title.className='sug-t';
    title.textContent=(typeof x.title==='string') ? x.title : pick(x.title);
    const text=document.createElement('div');
    text.className='sug-d';
    text.textContent=(typeof x.text==='string') ? x.text : pick(x.text);
    body.appendChild(title); body.appendChild(text);

    if(x.action==='skill'){
      /* copy it, or drop it straight into the prompt */
      const bCopy=document.createElement('button');
      bCopy.type='button'; bCopy.className='sug-btn';
      bCopy.textContent=t('sug.copy');
      bCopy.onclick=()=>{ copy(x.text); toast(t('msg.copy')); };
      const bAdd=document.createElement('button');
      bAdd.type='button'; bAdd.className='sug-btn primary';
      bAdd.textContent=t('sug.addto');
      bAdd.onclick=()=>{ addSkillToPrompt(x.id); renderSuggestions(); };
      const acts=document.createElement('div'); acts.className='sug-acts';
      acts.appendChild(bCopy); acts.appendChild(bAdd);
      body.appendChild(acts);
      el.appendChild(badge); el.appendChild(body);
    } else if(x.action==='cmd'){
      const C=window.PE_COMMANDS;
      const c=C.byId[x.id];
      const inv=C.invocation(c, CMD_TOOL, (typeof L==='function') ? (L()===1?1:0) : (LANG==='ar'?0:1));
      const bCopy=document.createElement('button');
      bCopy.type='button'; bCopy.className='sug-btn';
      bCopy.textContent=t('sug.copy');
      bCopy.onclick=()=>{ copy(inv + (($('task')&&$('task').value)||'')); toast(t('cmd.copied')); };
      const bAdd=document.createElement('button');
      bAdd.type='button'; bAdd.className='sug-btn primary';
      bAdd.textContent=t('sug.addto');
      bAdd.onclick=()=>{ addCommandToPrompt(x.id); renderSuggestions(); };
      const acts=document.createElement('div'); acts.className='sug-acts';
      acts.appendChild(bCopy); acts.appendChild(bAdd);
      body.appendChild(acts);
      el.appendChild(badge); el.appendChild(body);
    } else if(x.action==='fix'){
      const b=document.createElement('button');
      b.type='button'; b.className='sug-btn primary';
      b.textContent=t('sug.apply');
      b.onclick=()=>{ applyGap(x.fix); renderSuggestions(); };
      const acts=document.createElement('div'); acts.className='sug-acts';
      acts.appendChild(b);
      body.appendChild(acts);
      el.appendChild(badge); el.appendChild(body);
    } else {
      /* the tool: open it, then the free open-source alternatives */
      const a=document.createElement('a');
      a.className='sug-btn primary';
      a.href=x.link; a.target='_blank'; a.rel='noopener';
      a.textContent=t('sug.open');
      const acts=document.createElement('div'); acts.className='sug-acts';
      acts.appendChild(a);
      body.appendChild(acts);
      const open=document.createElement('div');
      open.className='sug-open';
      const oh=document.createElement('div');
      oh.className='sug-open-h';
      oh.textContent=t('sug.openmodels');
      open.appendChild(oh);
      const OPEN=(window.PE_BEST&&window.PE_BEST.open)||[];
      OPEN.forEach(m=>{
        const row=document.createElement('div');
        row.className='sug-open-row';
        const nm=document.createElement('b'); nm.textContent=m.n+' · '+m.o;
        const ds=document.createElement('span'); ds.textContent=pick(m.d);
        const links=document.createElement('span'); links.className='sug-open-links';
        const l1=document.createElement('a'); l1.href=m.u; l1.target='_blank'; l1.rel='noopener'; l1.textContent=t('sug.open');
        const l2=document.createElement('a'); l2.href=m.w; l2.target='_blank'; l2.rel='noopener'; l2.textContent=t('sug.download');
        links.appendChild(l1); links.appendChild(l2);
        row.appendChild(nm); row.appendChild(ds); row.appendChild(links);
        open.appendChild(row);
      });
      body.appendChild(open);
      el.appendChild(badge); el.appendChild(body);
    }
    box.appendChild(el);
  });
}
/* the skill instruction goes into the constraints, so it lands in the prompt */
function addSkillToPrompt(id){
  const s=window.PE_SKILLS && window.PE_SKILLS.byId[id];
  if(!s) return;
  const i=(typeof L==='function') ? (L()===1?1:0) : (LANG==='ar'?0:1);
  const el=$('constraints');
  if(el){
    const line=s.s[i];
    if(String(el.value).indexOf(line)<0)
      el.value=(el.value? String(el.value).replace(/\s+$/,'') + '\n' : '') + line;
    el.dispatchEvent(new Event('input',{bubbles:true}));
  }
  render();
}
/* the slash command goes in front of the task */
function addCommandToPrompt(id){
  const c=window.PE_COMMANDS && window.PE_COMMANDS.byId[id];
  if(!c) return;
  const el=$('task');
  if(el){
    if(String(el.value).indexOf(c.c)<0) el.value=c.c+' '+el.value;
    el.dispatchEvent(new Event('input',{bubbles:true}));
  }
  render();
}
/* the token banner under the generated prompt */
function renderTokens(){
  const v=readV();
  const input=[v.task,v.role,v.context,v.audience,v.constraints,v.avoid,v.in1,v.out1,v.in2,v.out2,v.imgTask,v.imgNeg].filter(Boolean).join(' ');
  const inTok=tokenEstimate(input);
  const promptTok=tokenEstimate(CURRENT);
  const outTok=Math.round(promptTok*1.8);
  const a=$('tokIn'), b=$('tokOut');
  if(a) a.textContent=inTok.toLocaleString('en-US');
  if(b) b.textContent=outTok.toLocaleString('en-US');
}
/* ================= Skills and commands ================= */
const ADDED_SKILLS = new Set();
let SKILL_CAT = 'all';
let CMD_TOOL = 'chatgpt';
let SK_TAB = 'skills';
function skillName(s){ return s.n[L()===1?1:0]; }
function renderSkills(){
  const list=$('skillsList'), added=$('skillsAdded');
  if(!list || !window.PE_SKILLS) return;
  const S=window.PE_SKILLS;
  const pick = a => (typeof L === 'function') ? (L()===1 ? a[1] : a[0]) : tx(a);
  const src=skillsSourceText();
  const found=S.find(src, 60);
  const score={}; found.forEach(f=>{ score[f.id]=f.score; });
  /* the skills that fit the prompt come first, the rest keeps its order */
  const ordered=S.list.slice().sort((a,b)=>{
    const ha=score[a.id]||0, hb=score[b.id]||0;
    return hb-ha;
  });
  const hits=Object.keys(score).length;
  list.innerHTML='';
  ordered.forEach(s=>{
    const on=ADDED_SKILLS.has(s.id);
    const hit=!!score[s.id];
    const row=document.createElement('div');
    row.className='skill'+(on?' on':'')+(hit?' hit':'');
    row.innerHTML='<div class="skill-t"><b></b><span></span></div><button class="skill-btn" type="button"></button>';
    row.querySelector('.skill-t b').textContent=pick(s.n);
    row.querySelector('.skill-t span').textContent=pick(s.s);
    if(hit){
      const star=document.createElement('em');
      star.className='skill-star';
      star.innerHTML=hi('star');
      row.querySelector('.skill-t').insertBefore(star, row.querySelector('.skill-t b'));
    }
    const b=row.querySelector('.skill-btn');
    b.textContent=on ? t('skills.remove') : t('skills.add');
    b.onclick=()=>toggleSkill(s.id);
    list.appendChild(row);
  });
  const cnt=$('skillsCount');
  if(cnt) cnt.textContent = S.list.length + ' · ' + hits + ' ' + t('skills.fit');
  added.innerHTML='';
  ADDED_SKILLS.forEach(id=>{
    const s=S.byId[id]; if(!s) return;
    const row=document.createElement('div');
    row.className='skill on';
    row.innerHTML='<div class="skill-t"><b></b><span></span></div><button class="skill-btn on" type="button"></button>';
    row.querySelector('.skill-t b').textContent=pick(s.n);
    row.querySelector('.skill-t span').textContent=pick(s.s);
    const b=row.querySelector('.skill-btn');
    b.textContent=t('skills.remove');
    b.onclick=()=>toggleSkill(id);
    added.appendChild(row);
  });
  const head=$('skillsAddedHead'); if(head) head.hidden = ADDED_SKILLS.size===0;
}
const CAT_ICONS={all:'squares-2x2',design:'paint-brush',writing:'pencil-square',marketing:'megaphone',media:'photo',planning:'chart-bar',productivity:'bolt'};

/* the duotone icons of SVG Repo for the chips, the presets and the templates */
function paintDuotone(){
  document.querySelectorAll('.chips label').forEach(lab=>{
    const sp=lab.querySelector('[data-i18n]'); if(!sp) return;
    const svg=di(sp.dataset.i18n); if(!svg) return;
    const old=lab.querySelector('svg'); if(old) old.remove();
    lab.insertAdjacentHTML('afterbegin', svg);
  });
}
function renderSkillCats(){
  const box=$('skillsCats');
  if(!box || !window.PE_SKILLS) return;
  const C=window.PE_SKILLS.cats;
  box.innerHTML='';
  const mk=(code,label)=>{
    const b=document.createElement('button');
    b.type='button'; b.className='sk-cat'+(SKILL_CAT===code?' active':'');
    b.innerHTML=hi(CAT_ICONS[code]||'sparkles')+'<span>'+label+'</span>';
    b.onclick=()=>{ SKILL_CAT=code; renderSkillCats(); renderSkills(); };
    box.appendChild(b);
  };
  mk('all', t('skills.all'));
  Object.keys(C).forEach(k=>mk(k, C[k].n[L()===1?1:0]));
}
function commandRow(c, big){
  const C=window.PE_COMMANDS;
  const row=document.createElement('div');
  row.className='skill cmd'+(big?' big':'');
  const inv=C.invocation(c, CMD_TOOL, L()===1?1:0);
  row.innerHTML='<div class="skill-t"><b></b><span></span><code></code></div><button class="skill-btn" type="button"></button>';
  row.querySelector('.skill-t b').textContent=c.c+' · '+c.n[L()===1?1:0];
  row.querySelector('.skill-t span').textContent=c.d[L()===1?1:0];
  row.querySelector('code').textContent=inv;
  const b=row.querySelector('.skill-btn');
  b.textContent=t('cmd.copy');
  b.onclick=()=>{
    const task=$('task')?$('task').value:'';
    copy(inv+task);
    toast(t('cmd.copied'));
  };
  return row;
}
function renderBests(){
  const box=$('bestList');
  if(!box || !window.PE_BEST) return;
  const B=window.PE_BEST;
  /* the desktop picks with L(), the mobile with tx() */
  const pick = a => (typeof L === 'function') ? (L()===1 ? a[1] : a[0]) : tx(a);
  box.innerHTML='';
  B.list.forEach(x=>{
    const el=document.createElement('div');
    el.className='best';
    const ic=document.createElement('span'); ic.className='best-ic'; ic.innerHTML=B.svg(x.ic);
    const body=document.createElement('div'); body.className='best-t';
    const title=document.createElement('div'); title.className='best-n';
    title.textContent = pick(x.n);
    const desc=document.createElement('div'); desc.className='best-d';
    desc.textContent = pick(x.d);
    const win=document.createElement('div'); win.className='best-w';
    const badge=document.createElement('span'); badge.className='best-badge';
    badge.textContent=t('best.winner');
    const model=document.createElement('b'); model.textContent=x.best;
    const org=document.createElement('i'); org.textContent=x.org;
    win.appendChild(badge); win.appendChild(model); win.appendChild(org);
    body.appendChild(title); body.appendChild(desc); body.appendChild(win);
    if(x.alt && x.alt.length){
      const alts=document.createElement('div'); alts.className='best-alt';
      alts.textContent = t('best.alt') + ': ' + pick(x.alt);
      body.appendChild(alts);
    }
    const link=document.createElement('a'); link.className='best-link';
    link.href=x.link; link.target='_blank'; link.rel='noopener';
    link.textContent=t('best.open');
    el.appendChild(ic); el.appendChild(body); el.appendChild(link);
    box.appendChild(el);
  });
  const upd=$('bestUpdated');
  if(upd) upd.textContent = t('best.updated') + ' ' + B.updated + ' · ' + B.source;
}
function renderCommands(){
  const box=$('cmdList');
  if(!box || !window.PE_COMMANDS) return;
  const C=window.PE_COMMANDS;
  const tb=$('cmdTools');
  tb.innerHTML='';
  Object.keys(C.tools).forEach(code=>{
    const b=document.createElement('button');
    b.type='button'; b.className='cmd-tool'+(CMD_TOOL===code?' active':'');
    b.textContent=C.tools[code].n[0];
    b.onclick=()=>{ CMD_TOOL=code; renderCommands(); };
    tb.appendChild(b);
  });
  const sug=$('cmdSuggest');
  sug.innerHTML='';
  const found=C.find(skillsSourceText(), 1);
  const head=$('cmdSuggestHead');
  if(found.length && C.byId[found[0].id]){
    head.hidden=false;
    sug.appendChild(commandRow(C.byId[found[0].id], true));
  } else head.hidden=true;
  box.innerHTML='';
  C.list.forEach(c=>box.appendChild(commandRow(c, false)));
}
function toggleSkill(id){
  if(ADDED_SKILLS.has(id)) ADDED_SKILLS.delete(id); else ADDED_SKILLS.add(id);
  renderSkills();
  render();
}
function openSkills(){
  const p=$('skillsPanel'); if(!p) return;
  p.hidden=false;
  $('btnSkills').setAttribute('aria-expanded','true');
  renderSkillCats();
  renderSkills();
  renderCommands();
  renderBests()
  paintDuotone();;
}
function closeSkills(){
  const p=$('skillsPanel'); if(!p) return;
  p.hidden=true;
  $('btnSkills').setAttribute('aria-expanded','false');
}

/* ================= Dynamic variables ================= */
/* [اسم_العميل] and [client_name] in any field become inputs that are
   substituted into the prompt at render time. */
/* the variables the user adds by hand — they stay in the bar even when the
   text no longer carries the placeholder */
let MANUAL_VARS=[];
try{ const m=JSON.parse(localStorage.getItem('pe_vars')||'[]'); if(Array.isArray(m)) MANUAL_VARS=m; }catch(e){}
function saveManualVars(){ try{ localStorage.setItem('pe_vars', JSON.stringify(MANUAL_VARS)); }catch(e){} }
function renderVarBar(){
  const bar=$('varBar'); if(!bar) return;
  const names=collectVars();
  const prev={};
  document.querySelectorAll('#varFields input').forEach(i=>prev[i.dataset.var]=i.value);
  /* the bar never goes away: the user adds a variable whenever the task needs one */
  bar.hidden=false;
  $('varCount').textContent = names.length;
  const box=$('varFields'); box.innerHTML='';
  names.forEach((name,idx)=>{
    const wrap=document.createElement('div'); wrap.className='varf';
    const inp=document.createElement('input'); inp.type='text'; inp.dataset.var=name;
    inp.id='varf'+idx; inp.placeholder=name; inp.value=prev[name]||'';
    inp.addEventListener('input',()=>render());
    const sp=document.createElement('label'); sp.className='varf-n'; sp.htmlFor=inp.id;
    sp.textContent='['+name+']';
    const del=document.createElement('button'); del.type='button'; del.className='varf-x';
    del.title=t('vars.remove'); del.setAttribute('aria-label',t('vars.remove'));
    del.innerHTML='<svg class="hi" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 18L18 6M6 6l12 12"/></svg>';
    del.onclick=()=>removeVar(name);
    wrap.appendChild(sp); wrap.appendChild(inp); wrap.appendChild(del);
    box.appendChild(wrap);
  });
}
function addVar(raw){
  const name=(raw||'').trim().replace(/^\[/,'').replace(/\]$/,'').trim();
  if(!name) return false;
  if(MANUAL_VARS.indexOf(name)<0){ MANUAL_VARS.push(name); saveManualVars(); }
  /* the new variable takes effect at once: it is placed in the task */
  const el=$('task');
  if(el && el.value.indexOf('['+name+']')<0){
    el.value = el.value ? el.value+' ['+name+']' : '['+name+']';
    el.dispatchEvent(new Event('input',{bubbles:true}));
  }
  render();
  return true;
}
function removeVar(name){
  MANUAL_VARS=MANUAL_VARS.filter(n=>n!==name);
  saveManualVars();
  /* the placeholder leaves the text as well */
  VAR_FIELDS.forEach(id=>{
    const el=$(id); if(!el) return;
    const v=el.value||'';
    if(v.indexOf('['+name+']')>=0){
      el.value=v.split('['+name+']').join('');
      el.dispatchEvent(new Event('input',{bubbles:true}));
    }
  });
  render();
}

/* ================= Actions ================= */
function toast(msg){
  const el=$('toast'); const tt=$('toastTxt');
  if(tt) tt.textContent=msg; else el.textContent=msg;
  el.classList.add('show');
  clearTimeout(el._h); el._h=setTimeout(()=>el.classList.remove('show'),2300);
}
function copy(text){
  if(navigator.clipboard && window.isSecureContext){
    navigator.clipboard.writeText(text).then(doneCopy,()=>fallbackCopy(text));
  } else fallbackCopy(text);
}
function fallbackCopy(text){
  const ta=document.createElement('textarea'); ta.value=text;
  ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta);
  ta.select(); try{document.execCommand('copy');}catch(e){}
  document.body.removeChild(ta); doneCopy();
}
function doneCopy(){ toast(t('msg.copy')); saveHistory(); }

function download(name,content){
  const blob=new Blob([content],{type:'text/plain;charset=utf-8'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  toast(t('msg.dl'));
}

$('btnCopy').onclick=()=>copy(CURRENT);
$('btnCopyTop').onclick=()=>copy(CURRENT);
const mSel=$('targetModel');
if(mSel){
  fillModelSelect();
  mSel.addEventListener('change',()=>{
    TARGET_MODEL = mSel.value;
    try{ localStorage.setItem('pe_model', TARGET_MODEL); }catch(e){}
    const note=$('modelNote');
    if(note){ note.textContent = t('mdl.note.'+TARGET_MODEL) || ''; }
    render();
  });
  try{ const saved=localStorage.getItem('pe_model'); if(saved && MODEL_TUNE[saved]) { TARGET_MODEL=saved; mSel.value=saved; } }catch(e){}
}
const phaseSel=$('phaseCountSel');
if(phaseSel){
  for(let i=1;i<=6;i++){ const o=document.createElement('option'); o.value=String(i); o.textContent=i; phaseSel.appendChild(o); }
  phaseSel.value='3';
  phaseSel.addEventListener('change',renderPhases);
}
const btnPhaseCopy=$('btnPhaseCopy');
if(btnPhaseCopy) btnPhaseCopy.onclick=()=>{
  const phases=buildPhases(Number(phaseSel.value));
  copy(phases.map(p=>'=== STAGE '+p.n+' / '+p.n+' ===\n'+p.text).join('\n\n'));
};
const btnVarsClear=$('btnVarsClear');
if(btnVarsClear) btnVarsClear.onclick=()=>{
  document.querySelectorAll('#varFields input').forEach(i=>i.value='');
  render();
};
const varAddEl=$('varAdd');
function commitVar(){
  const inp=$('varAdd'); if(!inp) return;
  if(addVar(inp.value)){ inp.value=''; toast(t('vars.added')); }
}
if(varAddEl){
  varAddEl.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); commitVar(); } });
}
const btnVarAddEl=$('btnVarAdd');
if(btnVarAddEl) btnVarAddEl.onclick=commitVar;
$('btnTxt').onclick=()=>download('prompt.txt',CURRENT);
$('btnMd').onclick=()=>download('prompt.md',CURRENT);

$('btnAuto').onclick=()=>{
  const v=readV();
  const _en = L() === 1;
  if(v.role.length<3) $('role').value = _en
    ? 'A highly skilled expert in the field of this task, precise, practical and organized'
    : 'خبير محترف متخصص في المجال المطابق للمهمة، دقيق، عملي، ومنظم';
  if(v.audience.length<3) $('audience').value = _en
    ? 'An interested reader looking for practical, direct content'
    : 'قارئ مهتم يريد محتوى عمليًا ومباشرًا';
  if(!v.tone.length) setChips('toneChips',['pro']);
  if(!v.fmt.length) setChips('fmtChips',['md']);
  if(!v.length) $('length').value='medium';
  if(v.constraints.length<5) $('constraints').value = _en
    ? 'Stick to the provided information, no guessing\nOrganize the answer with clear headings\nAdd practical examples where needed'
    : 'التزم بالمعلومات المتوفرة فقط دون إضافة تخمينات\nنظّم الإجابة بعناوين واضحة\nقدّم أمثلة عملية عند الحاجة';
  if(v.avoid.length<5) $('avoid').value = _en
    ? 'Do not repeat the same idea in different words\nNo generic filler sentences'
    : 'لا تكرر نفس الفكرة بصياغات مختلفة\nلا تستخدم جملًا عامّة بلا قيمة';
  setFlag('ask',true); setFlag('self',true);
  render(); toast(t('msg.auto'));
};
$('btnReset').onclick=()=>{
  if(!confirm(t('ask.reset'))) return;
  ['task','role','context','audience','constraints','avoid','in1','out1','in2','out2','imgNeg','imgTask','imgArCustom'].forEach(k=>{ const el=$(k); if(el) el.value=''; });
  $('length').value=''; fillAnswerLangs();
  setChips('toneChips',[]); setChips('fmtChips',[]);
  /* clear EVERY toggle, not just the first five */
  Object.keys(FLAGS).forEach(k=>setFlag(k,false));
  document.querySelectorAll('#presets .chip').forEach(c=>c.classList.remove('active'));
  render(); toast(t('msg.clear'));
};
$('btnClearHist').onclick=()=>{ try{localStorage.removeItem('pe_hist');}catch(e){} renderHistory(); };

/* ================= Themes ================= */
const THEME_META = {midnight:'#0b0f1a', light:'#eef1f8', oled:'#000000'};
function setTheme(name, fromSwitch){
  if(!THEME_META[name]) name='midnight';
  document.documentElement.setAttribute('data-theme', name);
  const m=document.querySelector('meta[name="theme-color"]'); if(m) m.content=THEME_META[name];
  document.querySelectorAll('#themes .tbtn').forEach(b=>b.classList.toggle('active', b.dataset.theme===name));
  const sw=$('btnThemeAnim');
  if(sw){
    const isDay=name==='light';
    sw.classList.toggle('active', name!=='oled');
    sw.setAttribute('aria-pressed', isDay?'false':'true');
  }
  if(!fromSwitch) syncThemeAnim();
  try{ localStorage.setItem('pe_theme', name); }catch(e){}
}
document.querySelectorAll('#themes .tbtn[data-theme]').forEach(b=>{
  b.addEventListener('click',()=>{ setTheme(b.dataset.theme); toast(t('msg.theme')); });
});

/* ---------------- the animated night / day switch ----------------
   The Lottie is a real switch: the handle slides to the left for the night
   theme and back to the right for the day theme.
   Frame 30  = the sun on the right, the day theme
   Frame 200 = the moon on the left, the night theme               */
const THEME_FRAMES = {day: 30, night: 115};
/* the handle slides from the right to the left between frames 30 and 115:
   playing only that part keeps the switch snappy */
const THEME_SPEED = 2.2;
let themeAnim=null;
let themeAnimBusy=false;
function themeIsDay(){ return document.documentElement.getAttribute('data-theme')==='light'; }
function initThemeAnim(){
  const box=$('themeAnim');
  if(!box || typeof lottie==='undefined' || !window.PE_ANIM || !window.PE_ANIM.darkmode) return;
  try{
    themeAnim=lottie.loadAnimation({
      container:box, renderer:'svg', loop:false, autoplay:false,
      animationData:window.PE_ANIM.darkmode
    });
    themeAnim.setSpeed(1);
    themeAnim.goToAndStop(themeIsDay()?THEME_FRAMES.day:THEME_FRAMES.night, true);
  }catch(e){ console.warn('the theme animation failed to load', e); }
}
function syncThemeAnim(){
  if(!themeAnim) return;
  try{ themeAnim.goToAndStop(themeIsDay()?THEME_FRAMES.day:THEME_FRAMES.night, true); }catch(e){}
}
function playThemeAnim(toDark, done){
  if(!themeAnim){ if(done) done(); return; }
  const from = toDark ? THEME_FRAMES.day : THEME_FRAMES.night;
  const to   = toDark ? THEME_FRAMES.night : THEME_FRAMES.day;
  let finished = false;
  const finish = ()=>{ if(finished) return; finished = true; if(done) done(); };
  const onComplete = ()=>{
    try{ themeAnim.removeEventListener('complete', onComplete); }catch(e){}
    finish();
  };
  try{
    themeAnim.setSpeed(THEME_SPEED);
    themeAnim.addEventListener('complete', onComplete);
    themeAnim.playSegments([from, to], true);
  }catch(e){ finish(); return; }
  /* the fallback: the length of the segment over the frame rate */
  const len = Math.abs(to - from);
  const dur = (len / (themeAnim.frameRate || 60)) * 1000 / THEME_SPEED + 450;
  setTimeout(finish, dur);
}
$('btnSkills').addEventListener('click',e=>{
  e.stopPropagation();
  const p=$('skillsPanel');
  if(p && !p.hidden) closeSkills(); else openSkills();
});
$('skillsClose').addEventListener('click',closeSkills);
document.querySelectorAll('#skillsPanel .sk-tab').forEach(b=>{
  b.addEventListener('click',()=>{
    SK_TAB=b.dataset.sktab;
    document.querySelectorAll('#skillsPanel .sk-tab').forEach(x=>x.classList.toggle('active', x===b));
    $('skSkills').hidden = SK_TAB!=='skills';
    $('skCommands').hidden = SK_TAB!=='commands';
    $('skBest').hidden = SK_TAB!=='best';
    if(SK_TAB==='commands') renderCommands();
    else if(SK_TAB==='best') renderBests();
    else renderSkills();
  });
});
document.addEventListener('click',e=>{
  const p=$('skillsPanel');
  if(p && !p.hidden && !p.contains(e.target) && !($('btnSkills')&&$('btnSkills').contains(e.target))) closeSkills();
});
$('btnThemeAnim').addEventListener('click',()=>{
  if(themeAnimBusy) return;
  const toDark = themeIsDay();
  themeAnimBusy = true;
  $('btnThemeAnim').disabled = true;
  playThemeAnim(toDark, ()=>{
    themeAnimBusy = false;
    $('btnThemeAnim').disabled = false;
    setTheme(toDark?'midnight':'light', true);
    toast(t('msg.theme'));
  });
});

/* ================= History ================= */
function saveHistory(){
  let h=[]; try{ h=JSON.parse(localStorage.getItem('pe_hist')||'[]'); }catch(e){}
  const v=readV();
  h.unshift({t:Date.now(), task:((v.task||t('msg.noTitle')).slice(0,80)), p:CURRENT});
  h=h.slice(0,8); try{ localStorage.setItem('pe_hist',JSON.stringify(h)); }catch(e){}
  renderHistory();
}
function renderHistory(){
  const box=$('hist'); box.innerHTML='';
  let h=[]; try{ h=JSON.parse(localStorage.getItem('pe_hist')||'[]'); }catch(e){}
  if(!h.length){ box.innerHTML='<div class="empty">'+t('h.empty')+'</div>'; return; }
  h.forEach((it,i)=>{
    const el=document.createElement('div'); el.className='hitem';
    const txt=document.createElement('div'); txt.className='ht'; txt.textContent=it.task;
    const hm=document.createElement('span'); hm.className='hm';
    hm.textContent=fmtDate(it.t);
    const b1=document.createElement('button'); b1.className='btn small'; b1.innerHTML="<svg class=\"hi\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M8.25 7.5V6.10822C8.25 4.97324 9.09499 4.01015 10.2261 3.91627C10.5994 3.88529 10.9739 3.85858 11.3495 3.83619M15.75 18H18C19.2426 18 20.25 16.9926 20.25 15.75V6.10822C20.25 4.97324 19.405 4.01015 18.2739 3.91627C17.9006 3.88529 17.5261 3.85858 17.1505 3.83619M15.75 18.75V16.875C15.75 15.011 14.239 13.5 12.375 13.5H10.875C10.2537 13.5 9.75 12.9963 9.75 12.375V10.875C9.75 9.01104 8.23896 7.5 6.375 7.5H5.25M17.1505 3.83619C16.8672 2.91757 16.0116 2.25 15 2.25H13.5C12.4884 2.25 11.6328 2.91757 11.3495 3.83619M17.1505 3.83619C17.2152 4.04602 17.25 4.26894 17.25 4.5V5.25H11.25V4.5C11.25 4.26894 11.2848 4.04602 11.3495 3.83619M6.75 7.5H4.875C4.25368 7.5 3.75 8.00368 3.75 8.625V20.625C3.75 21.2463 4.25368 21.75 4.875 21.75H14.625C15.2463 21.75 15.75 21.2463 15.75 20.625V16.5C15.75 11.5294 11.7206 7.5 6.75 7.5Z\"/></svg> " + (L()===1?'Copy':'نسخ');
    b1.onclick=()=>copy(it.p);
    const b2=document.createElement('button'); b2.className='btn small ghost'; b2.innerHTML=hi('x-mark'); b2.title=t('phd.title');
    b2.onclick=()=>{ h.splice(i,1); try{localStorage.setItem('pe_hist',JSON.stringify(h));}catch(e){} renderHistory(); };
    el.appendChild(txt); el.appendChild(hm); el.appendChild(b1); el.appendChild(b2); box.appendChild(el);
  });
}

function openLink(u){
  const a=document.createElement('a'); a.href=u; a.target='_blank'; a.rel='noopener';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
}
function renderAi(){
  const grid=$('aiGrid'); if(!grid) return;
  grid.innerHTML='';
  AI_TOOLS.forEach(tool=>{
    const card=document.createElement('div');
    card.className='ai-card';
    card.innerHTML =
      '<div class="ai-head">'+
        '<span class="ai-em">'+hi(tool.e)+'</span>'+
        '<div class="ai-txt"><div class="ai-name">'+tx(tool.n)+'</div>'+
        '<div class="ai-desc">'+tx(tool.d)+'</div>'+
        '<div class="ai-alt"><b>'+t('ai.alt')+'</b> '+tx(tool.an)+' — '+tx(tool.ad)+'</div></div>'+
        '<span class="ai-badge">'+t('ai.free')+'</span>'+
      '</div>'+
      '<div class="ai-links">'+
        '<a class="ai-btn main" target="_blank" rel="noopener" href="'+tool.u+'">'+hi('link')+'<span>'+t('ai.official')+'</span></a>'+
        '<a class="ai-btn alt" target="_blank" rel="noopener" href="'+tool.au+'">'+hi('lock-open')+'<span>'+t('ai.alt')+'</span></a>'+
      '</div>';
    card.addEventListener('click', e=>{
      if(e.target.closest('a')) return;      /* الزر يفتح رابطه فقط */
      /* the card opens the official tool; the open-source button opens its own.
         Opening both at once surprised users in Electron and was blocked
         outright by mobile browsers. */
      openLink(tool.u);
    });
    grid.appendChild(card);
  });
}

/* ================= Dashboard: قائمة جانبية + بحث فوري + إجراءات ================= */
const SIDE_ANCHORS=[
  {k:'side.presets', i:'rectangle-stack', c:'#16a34a', h:'#presets'},
  {k:'side.preview', i:'document-text', c:'#0891b2', h:'#preview'},
  {k:'side.quality', i:'chart-bar', c:'#d97706', h:'#ring'},
  {k:'side.tools',   i:'rocket-launch', c:'#e11d48', h:'#aiGrid'}
];
function buildSideMenu(){
  const nav=$('sideMenu'); if(!nav) return;
  nav.innerHTML='';
  document.querySelectorAll('section.fsec').forEach((sec,i)=>{
    if(!sec.id) sec.id='fsec-'+i;
    const lab=sec.querySelector('h3 [data-i18n]');
    const fi=sec.querySelector('.fi');
    const a=document.createElement('a');
    a.className='mi'; a.href='#'+sec.id; a.dataset.sec=i;
    a.innerHTML='<span class="mi-ic" style="--c:'+(fi?fi.style.getPropertyValue('--c'):'#6c8cff')+'">'+(fi?fi.innerHTML:'•')+'</span>'+
                '<span class="mi-t"'+(lab?' data-i18n="'+lab.dataset.i18n+'"':'')+'>'+(lab?lab.textContent:'')+'</span>'+
                '<span class="mi-n">'+(i+1)+'</span>';
    nav.appendChild(a);
  });
  SIDE_ANCHORS.forEach(x=>{
    const a=document.createElement('a');
    a.className='mi'; a.href=x.h; a.dataset.anchor='1';
    a.innerHTML='<span class="mi-ic" style="--c:'+x.c+'">'+hi(x.i)+'</span>'+
                '<span class="mi-t" data-i18n="'+x.k+'">'+t(x.k)+'</span>';
    nav.appendChild(a);
  });
}
function markActive(){
  const items=document.querySelectorAll('#sideMenu .mi[data-sec]');
  if(!items.length) return;
  let cur=-1;
  document.querySelectorAll('section.fsec').forEach((s,i)=>{ if(!s.hidden && s.getBoundingClientRect().top<220) cur=i; });
  items.forEach((it,i)=>it.classList.toggle('active', i===cur));
}
window.addEventListener('scroll',()=>{
  if(window.__mact) cancelAnimationFrame(window.__mact);
  window.__mact=requestAnimationFrame(markActive);
},{passive:true});

/* بحث فوري يفلتر الأقسام والقوالب والأدوات والقائمة */
function resText(n){
  if(n === 0) return t('side.res0');
  if(L() === 1) return n + ' ' + (n === 1 ? t('side.res1') : t('side.resMany'));
  if(n === 1) return t('side.res1');
  if(n === 2) return t('side.res2');
  if(n >= 3 && n <= 10) return n + ' ' + t('side.resFew');
  return n + ' ' + t('side.res11');
}
function filterUI(raw){
  const s=(raw||'').trim().toLowerCase();
  let hits=0;
  document.querySelectorAll('section.fsec').forEach(sec=>{
    const ok=!s || sec.textContent.toLowerCase().indexOf(s)>=0;
    sec.hidden=!ok; if(ok) hits++;
  });
  document.querySelectorAll('.divider').forEach(d=>{ d.hidden=!!s; });
  document.querySelectorAll('#presets .chip').forEach(c=>{ c.hidden=!!s && c.textContent.toLowerCase().indexOf(s)<0; });
  document.querySelectorAll('.ai-card').forEach(c=>{ c.hidden=!!s && c.textContent.toLowerCase().indexOf(s)<0; });
  document.querySelectorAll('#sideMenu .mi').forEach(m=>{ m.hidden=!!s && m.textContent.toLowerCase().indexOf(s)<0; });
  const badge=$('qRes');
  if(badge){ badge.hidden=!s; badge.textContent = s ? resText(hits) : ''; }
  markActive();
}
const qEl=$('qSearch');
if(qEl){
  qEl.addEventListener('input',()=>filterUI(qEl.value));
  qEl.addEventListener('keydown',e=>{
    if(e.key==='Escape'){ qEl.value=''; filterUI(''); }
    if(e.key==='Enter'){
      e.preventDefault();
      const first=document.querySelector('section.fsec:not([hidden])');
      if(first) first.scrollIntoView({behavior:'smooth',block:'start'});
      else toast(t('side.noresult'));
    }
  });
  $('qClear').onclick=()=>{ qEl.value=''; filterUI(''); qEl.focus(); };
}


/* إحصاءات القائمة الجانبية (تتحدّث مع كل تقييم) */
function syncMini(){
  if(!$('msScore')) return;
  $('msScore').textContent = $('score').textContent;
  $('msWords').textContent = $('stWords').textContent;
  $('msTech').textContent  = $('stTech').textContent;
  $('msSecsM').textContent = $('stSecs').textContent;
}

/* ================= Topbar: طيّ/توسيع عبر الشعار ================= */
function setTopbar(min){
  const tb=$('topbar'), main=$('tbMain'), lg=$('logoBtn');
  if(!tb||!main||!lg) return;
  const h = main.scrollHeight;                  /* ارتفاع المحتوى الحالي */
  clearTimeout(window.__tbT);
  lg.setAttribute('aria-expanded', String(!min));
  lg.dataset.i18nTitle = min ? 'tb.expand' : 'tb.collapse';
  lg.title = t(lg.dataset.i18nTitle);
  main.style.overflow = 'hidden';               /* يمنع تجاوز المحتوى أثناء الانتقال */
  if(min){
    main.style.maxHeight = h + 'px';
    void main.offsetHeight;                     /* reflow لتفعيل الانتقال */
    tb.classList.add('min');
    main.style.maxHeight = '0px';
    main.style.opacity = '0';
  }else{
    tb.classList.remove('min');
    main.style.maxHeight = h + 'px';
    main.style.opacity = '1';
    window.__tbT = setTimeout(()=>{
      if(!tb.classList.contains('min')){ main.style.maxHeight='none'; main.style.overflow=''; }
    }, 340);
  }
  try{ localStorage.setItem('pe_topbar', min ? 'min' : 'full'); }catch(e){}
}
function toggleTopbar(){ setTopbar(!$('topbar').classList.contains('min')); }
(function wireTopbar(){
  const lg=$('logoBtn');
  if(!lg) return;
  lg.addEventListener('click', toggleTopbar);
  lg.addEventListener('keydown', e=>{
    if(e.key==='Enter' || e.key===' ' || e.key==='Spacebar'){ e.preventDefault(); toggleTopbar(); }
  });
})();

/* ---------- language picker ---------- */
function availableLangs(){ return LANGS.filter(l=>I18N[l.code]); }
function renderLangMenu(){
  const menu=$('langMenu'); if(!menu) return;
  menu.innerHTML='';
  availableLangs().forEach(l=>{
    const b=document.createElement('button');
    b.type='button'; b.className='lang-item'; b.setAttribute('role','option');
    b.classList.toggle('active', l.code===LANG);
    b.innerHTML='<span class="li-ic"></span><span class="li-name"></span><span class="li-en"></span>';
    b.querySelector('.li-ic').innerHTML=hi('globe-alt');
    b.querySelector('.li-name').textContent=l.native;
    b.querySelector('.li-en').textContent=l.en;
    b.onclick=()=>{ setLang(l.code); toggleLangMenu(false); };
    menu.appendChild(b);
  });
}
function toggleLangMenu(force){
  const m=$('langMenu'), b=$('langBtn'); if(!m) return;
  const open = force===undefined ? m.hidden : !!force;
  m.hidden=!open;
  if(b) b.setAttribute('aria-expanded',String(open));
}
(function wireLangPicker(){
  const b=$('langBtn'); if(!b) return;
  b.addEventListener('click',e=>{ e.stopPropagation(); toggleLangMenu(); });
  document.addEventListener('click',e=>{ if(!$('langpick').contains(e.target)) toggleLangMenu(false); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape') toggleLangMenu(false); });
})();

/* أزرار القوالب الجاهزة داخل حقلي المهمة والدور */
(function wireTaskTemplates(){
  Object.keys(TPL_FIELDS).forEach(kind=>{
    const b=$(TPL_FIELDS[kind].btn); if(!b) return;
    b.addEventListener('click', ()=>toggleTemplatePanel(kind));
  });
})();

/* ================= Library, backup, open in tool, glass ================= */
function saveToLibrary(){
  const n=$('libName');
  if(libSave(n ? n.value : '')){ if(n) n.value=''; renderLibrary($('libList'), $('libSearch').value); }
}
$('btnLibSave').onclick=saveToLibrary;
$('btnLibAdd').onclick=saveToLibrary;
$('libName').addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); saveToLibrary(); } });
$('libSearch').addEventListener('input',()=>renderLibrary($('libList'), $('libSearch').value));
$('btnExport').onclick=exportData;
$('btnImport').onclick=()=>pickImport(()=>renderLibrary($('libList'), $('libSearch').value));
$('btnGlass').innerHTML=hi('swatch');
$('btnGlass').onclick=toggleGlass;

/* keyboard: Ctrl+Enter copies, Ctrl+S saves to the library, Ctrl+K searches */
document.addEventListener('keydown',e=>{
  if(!(e.ctrlKey||e.metaKey) || e.altKey) return;
  const k=e.key.toLowerCase();
  if(k==='enter'){ e.preventDefault(); renderSoon.flush(); copy(CURRENT); }
  else if(k==='s'){ e.preventDefault(); saveToLibrary(); }
  else if(k==='k'){ const q=$('qSearch'); if(q){ e.preventDefault(); q.focus(); q.select(); } }
});

/* ================= Undo / redo, preview size and full screen ================= */
$('btnUndo').onclick=undoForm;
$('btnRedo').onclick=redoForm;
$('btnFontDown').onclick=()=>stepPvFont(-1);
$('btnFontUp').onclick=()=>stepPvFont(1);
const pvCard=$('preview').closest('.card');
$('btnFull').onclick=()=>toggleFull(pvCard);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && pvCard.classList.contains('pv-full') && !document.querySelector('dialog[open]')) toggleFull(pvCard, false);
  /* Ctrl+Z / Ctrl+Y undo the whole form, except inside a field (its own undo wins there) */
  const inField=e.target.closest && e.target.closest('input,textarea,select,[contenteditable]');
  if(!(e.ctrlKey||e.metaKey) || e.altKey || inField) return;
  const k=e.key.toLowerCase();
  if(k==='z' && !e.shiftKey){ e.preventDefault(); undoForm(); }
  else if(k==='y' || (k==='z' && e.shiftKey)){ e.preventDefault(); redoForm(); }
});

/* ================= Init ================= */
(function init(){
  initGlass();
  initPvFont();
  paintIcons();
  let lg='ar'; try{ lg = localStorage.getItem('pe_lang') || 'ar'; }catch(e){}
  let th='midnight'; try{ th = localStorage.getItem('pe_theme') || 'midnight'; }catch(e){}
  let tb='full'; try{ tb = localStorage.getItem('pe_topbar') || 'full'; }catch(e){}
  buildSideMenu();
  setTheme(th);
  initThemeAnim();
  setLang(lg, true);
  setTheme(th);   /* the switch label follows the language */
  /* the focus mode was removed -- nobody stays trapped in it */
  document.body.classList.remove('focus');
  try{ localStorage.removeItem('pe_focus'); }catch(e){}
  if(tb==='min'){ const m=$('tbMain'); if(m){ m.style.maxHeight='0px'; m.style.opacity='0'; m.style.overflow='hidden'; }
    $('topbar').classList.add('min');
    const l=$('logoBtn'); if(l){ l.setAttribute('aria-expanded','false'); l.dataset.i18nTitle='tb.expand'; l.title=t('tb.expand'); }
  }
  $('preview').textContent = t('preview.start');
  render();
  markActive();
  restoreDraft();
  snapState();
})();
