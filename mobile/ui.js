/* =========================================================================
   Prompt Engineer — mobile UI (mobile/index.html). The prompt engine and its
   data are in core.js, shared with the desktop app, so both build the exact
   same prompt text.
   ========================================================================= */
const $ = id => document.getElementById(id);
let LANG = 'ar';
const t = k => (I18N[LANG] && I18N[LANG][k] !== undefined ? I18N[LANG][k] : (I18N.en[k] !== undefined ? I18N.en[k] : (I18N.ar[k] !== undefined ? I18N.ar[k] : k)));
/* Arabic is index 0, every other shipped language is index 1. The old
   check compared against 'en' only, so French, Spanish, Turkish ... fell back
   to Arabic. The ?? guard means a one-element array can never leak the word
   "undefined" into a field. */
const tx = x => (Array.isArray(x) ? (x[(LANG === 'ar' ? 0 : 1)] ?? x[0] ?? '') : x);
const pname = (p,i) => t('preset.'+i);

/* ================= i18n ================= */
/* I18N + LANGS come from the shared i18n.js file */
/* ================= State ================= */
const FLAGS = {ask:false, cot:false, self:false, few:false, img:false, phased:false,
               direct:false, sources:false, alts:false, balanced:false, simple:false, plan:false};
let CURRENT='', CURRENT_IMG='';

/* ================= Image style / size data (same values as desktop) ================= */
const IMG_STYLES = [
 {n:['تصوير','Photography'], i:[
  ['photorealistic, ultra detailed, 8k, sharp focus','واقعي فوتوغرافي','Photorealistic'],
  ['portrait photography, 85mm lens, f/1.8, bokeh background, soft natural light','بورتريه احترافي','Portrait'],
  ['product photography, studio lighting, soft shadows, seamless background, commercial','تصوير منتجات','Product shot'],
  ['cinematic shot, dramatic lighting, film still, anamorphic lens flare, color graded','لقطة سينمائية','Cinematic'],
  ['aerial drone photography, top-down view, golden hour, high detail','لقطة جوية درون','Aerial drone'],
  ['vintage 1970s film photo, kodak portra 400, film grain, warm tones','طابع فيلم قديم','Vintage film'],
  ['national geographic style wildlife photography, natural light, long lens','تصوير طبيعة وحياة برية','Wildlife'],
  ['street photography, candid moment, urban, natural light, 35mm','تصوير شارع واقعي','Street photo'],
  ['macro photography, extreme close-up, tiny details, shallow depth of field, dew drops','تصوير ماكرو (تقريب عالي)','Macro'],
  ['long exposure, silky water, light trails, night city, tripod, dreamy motion','تعريض طويل (مسارات ضوئية)','Long exposure'],
  ['black and white photography, high contrast monochrome, dramatic shadows, timeless','أبيض وأسود درامي','Black & white'],
  ['food photography, overhead flat lay, appetizing styling, natural window light','تصوير طعام شهي','Food photography'],
  ['underwater photography, caustic light, blue tones, wide angle, marine life','تصوير تحت الماء','Underwater']]},
 {n:['فنون','Fine art'], i:[
  ['oil painting, visible brush strokes, canvas texture, classical','لوحة زيتية','Oil painting'],
  ['watercolor painting, soft edges, paper texture, gentle washes','ألوان مائية','Watercolor'],
  ['ink drawing, cross-hatching, high contrast black and white, sketchbook','رسم بالحبر','Ink drawing'],
  ['epic fantasy art, concept art, artstation trending, highly detailed','فن فانتازي ملحمي','Fantasy art'],
  ['manga style, black and white, screentone, dynamic lines','مانغا أبيض وأسود','Manga'],
  ['impressionist painting, soft light, loose brushwork, pastel palette','انطباعية (Impressionism)','Impressionist'],
  ['surrealist painting, dreamlike scene, melting shapes, symbolic, Salvador Dali mood','سريالية حالمية (Surrealism)','Surrealist'],
  ['pop art, bold outlines, halftone dots, vivid primary colors, Andy Warhol style','فن البوب (Pop Art)','Pop art'],
  ['ukiyo-e japanese woodblock print, flat colors, flowing waves, elegant linework','الأوكييو-ي الياباني (Ukiyo-e)','Ukiyo-e'],
  ['charcoal drawing, soft shading, textured paper, expressive strokes','رسم بالفحم','Charcoal'],
  ['street graffiti, spray paint, vibrant mural, bold lettering, urban wall','جرافيتي جداري','Graffiti']]},
 {n:['رقمي وتصيير','Digital & 3D'], i:[
  ['digital illustration, vibrant colors, clean shapes, modern','رسم رقمي','Digital illustration'],
  ['3D render, octane render, cinematic lighting, physically based materials','ثلاثي الأبعاد (3D)','3D render'],
  ['anime style, clean line art, cel shading, studio quality','أنمي','Anime'],
  ['pixar style 3D character, expressive, soft global illumination','أسلوب بيكسار ثلاثي الأبعاد','Pixar style'],
  ['pixel art, 16-bit retro game style, vibrant palette, crisp pixels','بكسل آرت (8/16-bit)','Pixel art'],
  ['cyberpunk, neon lights, futuristic city, rain, night, high contrast','سايبربانك','Cyberpunk'],
  ['bauhaus, bold geometric shapes, flat vector poster, limited palette','بوسترات باوهاوس','Bauhaus'],
  ['isometric 3d render, clean design, soft ambient occlusion, pastel colors','ثلاثي الأبعاد أيزومتري','Isometric 3D'],
  ['minimalist, flat design, vector illustration, simple shapes','مينيمال فلات','Minimal flat'],
  ['low poly, faceted, geometric, soft gradients, modern','لو بولي (Low Poly)','Low poly'],
  ['claymation, stop motion, clay texture, playful, soft studio light','ستوب موشن طيني (Clay)','Claymation'],
  ['vaporwave, retro grid horizon, pastel pink and teal, 80s synthwave aesthetic','ريتروويڤ/بيبور (Vaporwave)','Vaporwave'],
  ['glitch art, chromatic aberration, datamosh, distorted pixels, digital error','جلتش آرت (Glitch)','Glitch art'],
  ['voxel art, blocky 3d cubes, minecraft-like, clean isometric pixels','فوكسل آرت (Voxel)','Voxel art'],
  ['layered papercraft, cut paper art, soft drop shadows, craft texture, pastel layers','فن الورق المقصوص (Papercraft)','Papercraft'],
  ['holographic iridescent gradients, chrome reflections, glossy futuristic surfaces','هولوغرامي/كروم','Holographic']]},
 {n:['رسوميات وتصميم','Graphics & design'], i:[
  ['minimal logo design, vector, symmetrical mark, clean geometry, white background','تصميم شعار (Logo)','Logo design'],
  ['clean infographic, flat icons, data visualization, organized layout, brand colors','إنفوجرافيك منظم','Infographic'],
  ['comic book panel, bold ink outlines, ben-day dots, dynamic action, vibrant colors','قصص مصورة (كوميكس)','Comic panel'],
  ['single line art, continuous line drawing, elegant minimal, negative space','رسم بخط واحد (Line Art)','Line art'],
  ['art deco, geometric ornaments, gold and black palette, luxurious symmetry','أرت ديكو (Art Deco)','Art deco'],
  ['retro travel poster, screen print texture, limited palette, bold typography shapes','بوستر سفر ريترو','Retro poster']]}
];
const IMG_SIZES = [
 {n:['أفقي','Landscape'], i:[
  ['21:9','21:9 — ألترا واسع سينمائي','21:9 — Ultra-wide cinematic'],
  ['16:9','16:9 — عريض (يوتيوب/شاشة)','16:9 — Widescreen'],
  ['16:10','16:10 — خلفية سطح مكتب','16:10 — Desktop wallpaper'],
  ['3:1','3:1 — بانر ويب عريض','3:1 — Wide web banner'],
  ['2:1','2:1 — بانوراما','2:1 — Panorama'],
  ['3:2','3:2 — صورة كلاسيكية','3:2 — Classic photo'],
  ['4:3','4:3 — شاشة كلاسيكية','4:3 — Classic screen'],
  ['5:4','5:4 — شبه مربع عريض','5:4 — Wide squarish'],
  ['2.4:1','2.4:1 — أنامورفيك سينمائي','2.4:1 — Anamorphic'],
  ['1.91:1','1.91:1 — صورة مشاركة رابط (OG)','1.91:1 — Link preview (OG)'],
  ['5:3','5:3 — عريض معتدل','5:3 — Moderate wide'],
  ['14:9','14:9 — عريض متعدد الشاشات','14:9 — Multi-screen wide'],
  ['17:9','17:9 — DCI سينمائي','17:9 — DCI cinematic']]},
 {n:['مربع وعمودي','Square & portrait'], i:[
  ['1:1','1:1 — مربع (إنستغرام)','1:1 — Square (Instagram)'],
  ['4:5','4:5 — بوست سوشيال ميديا','4:5 — Social post'],
  ['3:4','3:4 — بورتريه رأسي','3:4 — Portrait'],
  ['2:3','2:3 — بوستر رأسي','2:3 — Vertical poster'],
  ['9:16','9:16 — ستوري/ريلز/تيك توك','9:16 — Story / Reels / TikTok'],
  ['5:6','5:6 — بوست عمودي مضغوط','5:6 — Compact vertical'],
  ['7:10','7:10 — غلاف كتاب/مانغا','7:10 — Book / manga cover'],
  ['1:2','1:2 — عمودي طويل (إنفوجرافيك)','1:2 — Tall vertical']]},
 {n:['مقاسات بكسل','Exact pixels'], i:[
  ['1080x1080','1080×1080 — بوست مربع HD','1080×1080 — HD square'],
  ['1080x1350','1080×1350 — بوست 4:5 رأسي','1080×1350 — 4:5 portrait post'],
  ['1080x1920','1080×1920 — ستوري Full HD','1080×1920 — Full HD story'],
  ['1920x1080','1920×1080 — Full HD أفقي','1920×1080 — Full HD landscape'],
  ['3840x2160','3840×2160 — 4K Ultra HD','3840×2160 — 4K Ultra HD'],
  ['1200x630','1200×630 — صورة مشاركة رابط','1200×630 — Link preview'],
  ['2480x3508','2480×3508 — A4 للطباعة (300DPI)','2480×3508 — A4 print (300 DPI)']]}
];

function getChips(boxId){ return Array.prototype.map.call(document.querySelectorAll('#'+boxId+' input:checked'), i=>i.value); }
function setChips(boxId,vals){ document.querySelectorAll('#'+boxId+' input').forEach(inp=>{ inp.checked = vals.indexOf(inp.value)>=0; }); }
/* "Technique keys used": counts the toggles and nothing else, so the numerator
   can never exceed the denominator. Both numbers are derived from the markup. */
const TECH_MAX = document.querySelectorAll('.tg[data-tg]:not([data-tg="phased"]):not([data-tg="img"])').length;

function setFlag(k,v){
  FLAGS[k]=v;
  document.querySelectorAll('.tg[data-tg="'+k+'"]').forEach(el=>{el.classList.toggle('on',v);el.setAttribute('aria-checked',v?'true':'false');});
}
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

function render(){
  /* the [placeholders] are filled in before the prompt is assembled */
  /* the [placeholders] stay in the fields — they are resolved when the prompt is built */
  const v=readV();
  CURRENT = substituteVars(buildText(v));
  const empty = !v.task && !v.role && !v.context && !v.audience && !v.constraints && !v.avoid &&
                !v.tone.length && !v.fmt.length && !v.length && !FLAGS.few;
  $('preview').textContent = empty ? t('preview.start') : CURRENT;
  $('preview').style.direction = (v.lang==='en' ? 'ltr' : 'rtl');
  const words = CURRENT.split(/\s+/).filter(Boolean).length;
  $('stWords').textContent = words;
  $('stChars').textContent = CURRENT.length;
  $('stSecs').textContent = (CURRENT.match(/^## /gm)||[]).length;

  /* image prompt (always available on its tab) */
  CURRENT_IMG = substituteVars(buildImage(v));
  $('imgPrev').textContent = v.task ? CURRENT_IMG : t('img.start');
  $('imgPrev').style.direction = 'ltr';

  /* hero card */
  const activeFlags = Object.keys(FLAGS).filter(k=>k!=='img' && k!=='phased' && FLAGS[k]).length;
  const tech = activeFlags;
  $('heroWords').textContent = words;
  $('heroSecs').textContent = (CURRENT.match(/^## /gm)||[]).length;
  $('heroTech').textContent = tech+'/'+TECH_MAX;

  if(typeof renderGaps==='function') renderGaps();
  if(typeof renderTokens==='function') renderTokens();
  if(typeof renderVarBar==='function') renderVarBar();
  if(typeof renderSkills==='function' && $('m-skills') && $('m-skills').classList.contains('active')) renderSkills();
  if(typeof renderSuggestions==='function') renderSuggestions();
  if(typeof renderSkills==='function' && $('m-skills') && $('m-skills').classList.contains('active')){
    renderSkills();
    if(typeof renderCommands==='function') renderCommands();
  }
  if(typeof renderPhases==='function') renderPhases();
  if(typeof fillModelSelect==='function') fillModelSelect();
  if(typeof modelTune==='function') modelTune();
  updateDone(v);
  score(v);
  saveDraftSoon();
}
function updateDone(v){
  const set=(id,on)=>{ const el=$(id); if(el) el.classList.toggle('on',!!on); };
  set('d-task', v.task.length>0);
  set('d-role', v.role.length>3);
  set('d-context', v.context.length>5);
  set('d-audience', v.audience.length>3);
  set('d-style', v.tone.length>0 || v.fmt.length>0 || v.length!=='');
  set('d-constraints', v.constraints.length>5 || v.avoid.length>5);
  set('d-toggles', Object.keys(FLAGS).filter(k=>k!=='img' && k!=='few' && FLAGS[k]).length>0);
  set('d-examples', FLAGS.few && !!(v.in1||v.out1));
  const filled = [v.task.length>0, v.role.length>0, v.context.length>0, v.audience.length>0,
                  v.tone.length>0, v.fmt.length>0, v.constraints.length>0, v.avoid.length>0]
                 .filter(Boolean).length;
  $('fillCount').textContent = filled+'/8';
}

function score(v){
  const box=$('checks'); box.innerHTML='';
  let got=0,total=0;
  CHECKS.forEach(c=>{
    total+=c.w; const pass=c.ok(v); if(pass) got+=c.w;
    const d=document.createElement('div');
    d.className='chk'+(pass?' done':'');
    d.innerHTML='<span class="ic">'+hi(pass?'check-circle':'minus-circle')+'</span><div><div class="t">'+tx(c.t)+'</div>'+(pass?'':'<div class="d">'+tx(c.d)+'</div>')+'</div>';
    d.onclick=()=>focusField(c.f);
    box.appendChild(d);
  });
  const p=Math.round(got/total*100);
  const col = p>=80?'#16a34a':p>=50?'#f59e0b':'#f4566f';
  $('ring').style.background='conic-gradient('+col+' '+p+'%, #edf0fa 0)';
  $('score').textContent=p+'%';
  $('heroScore').textContent=p+'%';
  $('heroBar').style.width=p+'%';
  $('scoreTip').innerHTML = p>=80 ? t('q.good') : (p>=50 ? t('q.mid') : t('q.low'));
}
function focusField(f){
  const tgEl = document.querySelector('.tg[data-tg="'+f+'"]');
  if(tgEl){ jumpTo(tgEl); return; }
  let el=null;
  if(f==='fmtChips'||f==='toneChips') el=document.querySelector('#'+f+' input');
  else el=$(f);
  if(el) jumpTo(el);
}
function jumpTo(el){
  goTab('m-home');
  const card = el.closest('.scard');
  if(card) card.classList.add('open');
  requestAnimationFrame(()=>{
    el.scrollIntoView({behavior:'smooth', block:'center'});
    const target = card || el;
    target.style.transition='box-shadow .3s';
    target.style.boxShadow='0 0 0 3px rgba(61,99,245,.45)';
    setTimeout(()=>{ target.style.boxShadow=''; }, 1100);
  });
}

/* ================= UI helpers ================= */
function toast(msg){
  const el=$('toast'); const tt=$('toastTxt');
  if(tt) tt.textContent=msg; else el.textContent=msg;
  el.classList.add('show');
  clearTimeout(window.__tt); window.__tt=setTimeout(()=>el.classList.remove('show'), 2200);
}
function copy(text){
  const done=()=>{ toast(t('msg.copy')); saveHistory(); };
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done).catch(()=>fallbackCopy(text,done));
  } else fallbackCopy(text,done);
}
function fallbackCopy(text,cb){
  const ta=document.createElement('textarea'); ta.value=text;
  ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta);
  ta.select(); try{ document.execCommand('copy'); }catch(e){}
  document.body.removeChild(ta); cb();
}
function download(name,content){
  const blob=new Blob([content],{type:'text/plain;charset=utf-8'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  toast(t('msg.dl'));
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
    keys.forEach(k=>{ const o=document.createElement('option'); o.value=k; sel.appendChild(o); });
  }
  /* always refresh the labels -- they are localised and must follow the UI language */
  keys.forEach((k,idx)=>{ if(sel.options[idx]) sel.options[idx].textContent = t('mdl.'+k); });
  if(MODEL_TUNE[cur]) sel.value=cur; else sel.value=TARGET_MODEL;
}
function modelTune(){
  const m=MODEL_TUNE[TARGET_MODEL]||MODEL_TUNE.auto;
  const note=$('modelNote');
  if(note) note.textContent = t('mdl.note.'+TARGET_MODEL) || '';
  return m;
}

/* ================= Intent gap analyser ================= */
/* Looks for the requirements a strong prompt usually carries and reports
   the ones that are missing, each with a one-click fix. */
function renderGaps(){
  const box=$('gapList'); if(!box) return;
  const gaps=findGaps();
  const ar=LANG==='ar';
  box.innerHTML='';
  if(!gaps.length){
    box.innerHTML='<div class="gap-ok">'+t('gap.none')+'</div>';
    return;
  }
  gaps.forEach(g=>{
    const row=document.createElement('div'); row.className='gap';
    const ic=document.createElement('span'); ic.className='gap-ic'; ic.innerHTML=hi('exclamation-triangle');
    const tx=document.createElement('span'); tx.className='gap-t'; tx.textContent=(ar?g.ar:g.en);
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
    lang:{field:'task', value:'using Python'},
    audience:{field:'audience', value: ar?'متخصصون في المجال، يقرؤون للقرار العملي':'Practitioners in the field, reading to make a decision'},
    length:{field:'length', value:'medium'},
    constraints:{field:'constraints', value: ar?'التزم بمطلوب المهمة دون إضافة خارجها\nوضّح الخطوة التالية بعد كل نقطة':'Stay within the scope of the task and add nothing outside it\nState the next step after every point'},
    task:{field:'task', value:''},
    fmt:{field:'fmtChips', value:['md']},
    lang_out:{field:'lang', value:'en'}
  };
  const f=FILL[g.fix]; if(!f) return;
  if(f.field==='fmtChips'){ setChips('fmtChips', f.value); }
  else { const el=$(f.field); if(el) el.value=f.value; }
  render();
  toast(t('gap.fixed'));
}

/* stages the user edited by hand, kept across re-renders */
const PHASE_EDITS = {};

function buildPhases(n){
  const v=readV();
  const plan=phasePlan(n);
  if(plan[0]==='all'){
    const ar1 = LANG==='ar';
    return [{ n:1,
      title: ar1?PHASES[2].ar.title:PHASES[2].en.title,
      goal:  ar1?'البرومبت كاملًا في رسالة واحدة':'The complete prompt in a single message',
      text: CURRENT || (ar1?'اكتب مهمتك أولًا.':'Write your task first.') }];
  }
  const ctx=[];
  if(v.task) ctx.push('TASK: '+v.task);
  if(v.role) ctx.push('ROLE: '+v.role);
  if(v.audience) ctx.push('AUDIENCE: '+v.audience);
  if(v.context) ctx.push('CONTEXT: '+v.context);
  if(v.constraints) ctx.push('REQUIREMENTS:\n'+v.constraints);
  if(v.avoid) ctx.push('DO NOT:\n'+v.avoid);
  const head=ctx.join('\n\n');
  const ar = LANG==='ar';
  return plan.map((idx,k)=>{
    const p=PHASES[idx];
    const isFirst=k===0, isLast=k===plan.length-1;
    const link=isFirst?'':'\n\nCONTINUE FROM THE PREVIOUS STAGE. Do not restart it.\n';
    const close=isLast?'\n\nDeliver this stage only. The next stage continues from your output.':'';
    return { n:k+1,
      title: ar?p.ar.title:p.en.title,
      goal: ar?p.ar.goal:p.en.goal,
      text: (isFirst?head+'\n\n':'')+link+(ar?p.ar.body:p.en.body)+close };
  });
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

/* ================= Themes ================= */
const MOBILE_THEMES = [
  {code:'light', label:'فاتح',  icon:'sun', bg:'#EFF1F9'},
  {code:'dark',  label:'داكن',  icon:'moon', bg:'#0b0f1a'},
];
function setTheme(code, fromSwitch){
  if(!MOBILE_THEMES.some(x=>x.code===code)) code='light';
  document.documentElement.setAttribute('data-theme', code);
  const m=document.querySelector('meta[name="theme-color"]');
  const th=MOBILE_THEMES.find(x=>x.code===code);
  if(m && th) m.content=th.bg;
  document.querySelectorAll('#themeRow button[data-theme]').forEach(b=>{
    const on=b.dataset.theme===code;
    b.classList.toggle('active', on);
    b.setAttribute('aria-checked', on?'true':'false');
  });
  const sw=document.getElementById('btnThemeAnim');
  if(sw){
    const isDay=code==='light';
    sw.classList.toggle('active', code!=='oled');
    sw.setAttribute('aria-checked', code!=='oled'?'true':'false');
    sw.setAttribute('aria-pressed', isDay?'false':'true');
  }
  if(!fromSwitch) syncThemeAnim();
  try{ localStorage.setItem('pe_theme', code); }catch(e){}
}
function renderThemeRow(){
  const box=$('themeRow'); if(!box) return;
  box.innerHTML='';

  /* the animated night / day switch */
  const sw=document.createElement('button');
  sw.type='button'; sw.className='theme-btn theme-anim-btn'; sw.id='btnThemeAnim';
  sw.setAttribute('role','radio'); sw.setAttribute('aria-checked','false');
  sw.innerHTML='<span class="th-ic th-anim"><span class="theme-anim" id="themeAnim"></span></span>';
  sw.addEventListener('click',()=>toggleDayNight());
  box.appendChild(sw);

}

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
  const box=document.getElementById('themeAnim');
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
function toggleDayNight(){
  if(themeAnimBusy) return;
  const toDark = themeIsDay();
  themeAnimBusy = true;
  const sw=document.getElementById('btnThemeAnim'); if(sw) sw.disabled=true;
  playThemeAnim(toDark, ()=>{
    themeAnimBusy = false;
    if(sw) sw.disabled=false;
    setTheme(toDark?'dark':'light', true);
  });
}

/* ---------------- the paper plane above the progress bar ---------------- */
function placeHeroAnim(){
  const box=document.getElementById('heroAnim');
  const hero=document.querySelector('.hero'), bar=document.querySelector('.h-bar');
  if(!box || !hero || !bar) return;
  const hb=hero.getBoundingClientRect(), bb=bar.getBoundingClientRect();
  /* the bottom of the plane sits just above the line of the progress bar */
  box.style.bottom = Math.round(hb.bottom - bb.top + 8) + 'px';
}
function initHeroAnim(){
  const box=document.getElementById('heroAnim');
  if(!box || typeof lottie==='undefined' || !window.PE_ANIM || !window.PE_ANIM.paperplane) return;
  try{
    lottie.loadAnimation({
      container:box, renderer:'svg', loop:true, autoplay:true,
      animationData:window.PE_ANIM.paperplane
    });
  }catch(e){ console.warn('the hero animation failed to load', e); }
  placeHeroAnim();
  window.addEventListener('resize', placeHeroAnim);
  window.addEventListener('orientationchange', placeHeroAnim);
}

/* ================= Tabs / drawer / accordion ================= */
function goTab(id){
  document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('active', p.id===id));
  document.querySelectorAll('#bnav button').forEach(b=>b.classList.toggle('active', b.dataset.tab===id));
  if(id==='m-history' && typeof renderHistory==='function') renderHistory();
  if(id==='m-presets' && typeof renderPresets==='function') renderPresets();
  if(id==='m-skills' && typeof renderSkills==='function') renderSkills();
  if(id==='m-tools' && typeof renderBests==='function') renderBests();
  if(id==='m-tools' && typeof renderAi==='function') renderAi();
  window.scrollTo({top:0, behavior:'smooth'});
}
function closeDrawer(){ $('drawer').classList.remove('open'); $('scrim').classList.remove('open'); $('drawer').setAttribute('hidden',''); $('btnMenu').setAttribute('aria-expanded','false'); }
function openDrawer(){ $('drawer').classList.add('open'); $('scrim').classList.add('open'); $('drawer').removeAttribute('hidden'); $('btnMenu').setAttribute('aria-expanded','true'); }

/* ================= The prompt history ================= */
function readHistory(){
  try{ return JSON.parse(localStorage.getItem('pe_hist')||'[]'); }catch(e){ return []; }
}
function saveHistory(){
  const v=readV();
  const list=readHistory();
  const title=(v.task||t('msg.noTitle')).slice(0,80);
  if(!CURRENT) return;
  list.unshift({ t:Date.now(), task:title, p:CURRENT });
  try{ localStorage.setItem('pe_hist', JSON.stringify(list.slice(0,60))); }catch(e){}
}
function clearHistory(){
  try{ localStorage.removeItem('pe_hist'); }catch(e){}
  renderHistory();
}
function renderHistory(){
  const box=$('histList');
  if(!box) return;
  const all=readHistory();
  const q=($('histSearch')?$('histSearch').value:'').trim().toLowerCase();
  const list = q ? all.filter(it=>((it.task||'')+' '+(it.p||'')).toLowerCase().includes(q)) : all;
  box.innerHTML='';
  if(!all.length){
    box.innerHTML='<div class="empty">'+t('h.empty')+'</div>';
    return;
  }
  if(!list.length){
    box.innerHTML='<div class="empty">'+t('h.none')+'</div>';
    return;
  }
  list.forEach(it=>{
    const el=document.createElement('div'); el.className='hitem';
    const head=document.createElement('div'); head.className='hhead';
    const txt=document.createElement('div'); txt.className='ht'; txt.textContent=it.task||t('msg.noTitle');
    const hm=document.createElement('span'); hm.className='hm';
    hm.textContent=fmtDate(it.t);
    head.appendChild(txt); head.appendChild(hm);
    const body=document.createElement('div'); body.className='hbody'; body.textContent=it.p||'';
    const acts=document.createElement('div'); acts.className='hacts';
    const bView=document.createElement('button'); bView.className='btn small ghost'; bView.textContent=t('h.view');
    bView.onclick=()=>{ body.classList.toggle('open'); };
    const bCopy=document.createElement('button'); bCopy.className='btn small primary'; bCopy.textContent=t('h.copy');
    bCopy.onclick=()=>copy(it.p);
    const bDel=document.createElement('button'); bDel.className='btn small ghost'; bDel.textContent=t('h.delete');
    bDel.onclick=()=>{
      const keep=readHistory().filter(x=>x.t!==it.t);
      try{ localStorage.setItem('pe_hist', JSON.stringify(keep)); }catch(e){}
      renderHistory();
    };
    acts.appendChild(bView); acts.appendChild(bCopy); acts.appendChild(bDel);
    el.appendChild(head); el.appendChild(body); el.appendChild(acts);
    box.appendChild(el);
  });
}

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
  Object.keys(C).forEach(k=>mk(k, tx(C[k].n)));
}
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
function toggleSkill(id){
  if(ADDED_SKILLS.has(id)) ADDED_SKILLS.delete(id); else ADDED_SKILLS.add(id);
  renderSkills();
  render();
}
function commandRow(c, big){
  const C=window.PE_COMMANDS;
  const row=document.createElement('div');
  row.className='skill cmd'+(big?' big':'');
  const inv=C.invocation(c, CMD_TOOL, LANG==='ar'?0:1);
  row.innerHTML='<div class="skill-t"><b></b><span></span><code></code></div><button class="skill-btn" type="button"></button>';
  row.querySelector('.skill-t b').textContent=c.c+' · '+tx(c.n);
  row.querySelector('.skill-t span').textContent=tx(c.d);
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
function initSkills(){
  renderSkillCats();
  if(typeof paintDuotone==='function') paintDuotone();
  if(typeof paintDuotone==='function') paintDuotone();
  renderSkills();
  renderCommands();
  paintDuotone();
  document.querySelectorAll('.skills-tabs .sk-tab').forEach(b=>{
    if(b.dataset.bound) return;
    b.dataset.bound='1';
    b.addEventListener('click',()=>{
      const key=b.dataset.subtab;
      const group=b.closest('.skills-tabs');
      const scope=group ? group.parentElement : document;
      group.querySelectorAll('.sk-tab').forEach(x=>x.classList.toggle('active', x===b));
      scope.querySelectorAll('[data-subpanel]').forEach(p=>{ p.hidden = p.dataset.subpanel!==key; });
      if(key==='commands') renderCommands();
      else if(key==='best') renderBests();
      else if(key==='ai') renderAi();
      else renderSkills();
    });
  });
}

/* ================= Presets ================= */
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
  Object.keys(C).forEach(k=>mk(k, tx(C[k].n)));
}
function renderPresets(){
  const box=$('presets'); box.innerHTML='';
  PRESETS.forEach((p,i)=>{
    if(PRESET_CAT!=='all' && p.cat!==PRESET_CAT) return;
    const b=document.createElement('button');
    b.className='pcard'; b.type='button'; b.dataset.i=i;
    b.innerHTML=di('preset.'+i)+'<b></b>'; b.querySelector('b').textContent=pname(p,i);
    b.onclick=()=>applyPreset(i);
    box.appendChild(b);
  });
}
function applyPreset(i){
  const s = PRESETS[i].set;
  if(s.task !== undefined) {
    $('task').value = tx(s.task);
    $('imgTask').value = $('task').value;
  }
  if(s.role !== undefined) $('role').value = tx(s.role);
  if(s.audience !== undefined) $('audience').value = tx(s.audience);
  if(s.tone !== undefined) setChips('toneChips', s.tone);
  if(s.fmt !== undefined) setChips('fmtChips', s.fmt);
  if(s.length !== undefined) $('length').value = s.length;
  if(s.constraints !== undefined) $('constraints').value = tx(s.constraints);
  if(s.avoid !== undefined) $('avoid').value = tx(s.avoid);

  /* reset every toggle first, then apply the ones this preset declares --
     otherwise a key switched on by the previous preset stayed on */
  Object.keys(FLAGS).forEach(k => setFlag(k, false));
  if(s.flags) Object.keys(s.flags).forEach(k => setFlag(k, !!s.flags[k]));

  render();
  toast(t('msg.preset') + tx(PRESETS[i].name));
  goTab(s.img ? 'm-image' : 'm-home');
}

/* ================= Ready templates for task & role (built from the presets) ================= */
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
      b.className='tpl-item'; b.type='button'; b.dataset.i=i; b.dataset.kind=kind;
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
  applyPreset(i);                        /* fills role, audience, tones, format, length, constraints… */
  const el=$(cfg.field);
  el.value=tx(tplValue(PRESETS[i],kind));
  el.dispatchEvent(new Event('input',{bubbles:true}));
  el.dispatchEvent(new Event('change',{bubbles:true}));
  document.querySelectorAll('.tpl-item[data-kind="'+kind+'"]')
          .forEach(x=>x.classList.toggle('active',Number(x.dataset.i)===i));
  toggleTemplatePanel(kind,false);
  toast(t(cfg.msg)+(kind==='task' ? tx(PRESETS[i].name) : tx(PRESETS[i].set.role)));
}
function toggleTemplatePanel(kind,force){
  const cfg=TPL_FIELDS[kind], p=$(cfg.panel), b=$(cfg.btn); if(!p) return;
  const open = force===undefined ? p.hidden : !!force;
  p.hidden=!open;
  if(b) b.setAttribute('aria-expanded',String(open));
}
function toggleTaskPanel(force){ toggleTemplatePanel('task',force); }

/* ================= AI tools ================= */
function renderAi(){
  const grid=$('aiGrid'); grid.innerHTML='';
  AI_TOOLS.forEach(tool=>{
    const card=document.createElement('div');
    card.className='ai-card';
    const off=tx(tool.n), oss=tx(tool.an);
    card.innerHTML =
      '<div class="ai-top"><span class="ai-ic">'+hi(tool.e)+'</span><b>'+off+'</b></div>'+
      '<div class="ai-d">'+tx(tool.d)+'</div>'+
      '<div class="ai-links">'+
        '<a class="off" href="'+tool.u+'" target="_blank" rel="noopener">'+hi('link')+'<span>'+t('ai.official')+'</span></a>'+
        '<a class="oss" href="'+tool.au+'" target="_blank" rel="noopener">'+hi('lock-open')+'<span>'+t('ai.alt')+'</span></a>'+
        '<button class="both" type="button">'+t('ai.both')+'</button>'+
      '</div>';
    /* Open the first tab inside the click gesture, then steer that same tab to
       the second URL. Calling window.open() from inside setTimeout() loses the
       user-activation and mobile browsers block it outright. */
    const openBoth = () => {
      const w = window.open(tool.u, '_blank');
      if (w) setTimeout(() => { try { w.location.href = tool.au; } catch(_) {} }, 350);
    };
    card.querySelector('.both').onclick = openBoth;
    card.querySelector('.oss').title = tool.ad || '';
    card.style.cursor='pointer';
    card.onclick=(e)=>{ if(e.target.closest('a')||e.target.closest('button')) return; openBoth(); };
    grid.appendChild(card);
  });
}

/* ================= Image selects ================= */
function buildImgSelects(){
  const st=$('imgStyle'), ar=$('imgAr');
  const prevStyle=st.value, prevAr=ar.value;
  st.innerHTML=''; ar.innerHTML='';
  IMG_STYLES.forEach(g=>{
    const og=document.createElement('optgroup'); og.label=tx(g.n);
    g.i.forEach(it=>{ const o=document.createElement('option'); o.value=it[0]; o.textContent=tx(it.slice(1)); og.appendChild(o); });
    st.appendChild(og);
  });
  IMG_SIZES.forEach(g=>{
    const og=document.createElement('optgroup'); og.label=tx(g.n);
    g.i.forEach(it=>{ const o=document.createElement('option'); o.value=it[0]; o.textContent=tx(it.slice(1)); og.appendChild(o); });
    ar.appendChild(og);
  });
  if(prevStyle) st.value=prevStyle;
  if(prevAr) ar.value=prevAr;
}

/* ================= i18n ================= */
function renderLangList(){
  const box=$('langList'); if(!box) return;
  box.innerHTML='';
  LANGS.filter(l=>I18N[l.code]).forEach(l=>{
    const b=document.createElement('button');
    b.type='button'; b.dataset.lang=l.code;
    b.className=l.code===LANG?'active':'';
    b.innerHTML='<span class="li-ic"></span><span class="li-name"></span><span class="li-en"></span>';
    b.querySelector('.li-ic').innerHTML=hi('globe-alt');
    b.querySelector('.li-name').textContent=l.native;
    b.querySelector('.li-en').textContent=l.en;
    b.onclick=()=>{ setLang(l.code); closeDrawer(); };
    box.appendChild(b);
  });
}
function applyI18n(){
  document.querySelectorAll('[data-i18n]').forEach(e=>{
    const txt=t(e.dataset.i18n);
    const ic=e.querySelector('svg');
    if(!ic){ e.textContent=txt; return; }
    const frag=document.createDocumentFragment();
    frag.appendChild(ic);
    frag.appendChild(document.createTextNode(' '+txt));
    e.replaceChildren(frag);
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(e=>{ e.placeholder=t(e.dataset.i18nPh); });
  const meta=LANGS.find(l=>l.code===LANG)||LANGS[0];
  document.documentElement.lang=LANG;
  document.documentElement.dir=meta.dir;
  document.documentElement.className='script-'+meta.script;
  document.title = LANG==='en'
    ? 'Prompt Engineer — Mobile'
    : 'مهندس البرومبت — واجهة الهاتف';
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
  if(!I18N[lg]) lg='ar';
  LANG=lg;
  try{ localStorage.setItem('pe_lang', lg); }catch(e){}
  document.querySelectorAll('#langList button').forEach(b=>b.classList.toggle('active', b.dataset.lang===lg));
  applyI18n();
  labelIconButtons();
  buildImgSelects();
  renderLangList(); renderPresetCats(); renderPresets(); renderTaskTemplates(); renderAi(); render();
  if(typeof renderSkillCats==='function') renderSkillCats();
  if(typeof renderCommands==='function') renderCommands();
  if(typeof renderBests==='function') renderBests();
  fillAnswerLangs();
  renderLibrary($('libList'), $('libSearch') && $('libSearch').value);
  renderOpenTools($('openTools'));
  if(!silent) toast(t('msg.lang'));
}

/* ================= Actions ================= */
function wire(){
  const tplBtn=$('tplBtn');
  if(tplBtn) tplBtn.addEventListener('click',()=>toggleTaskPanel());
  const roleBtn=$('roleTplBtn');
  if(roleBtn) roleBtn.addEventListener('click',()=>toggleTemplatePanel('role'));
  document.querySelectorAll('.tg').forEach(el=>{
    el.addEventListener('click',()=>{ const k=el.dataset.tg; setFlag(k,!FLAGS[k]); render(); });
  });
  document.querySelectorAll('.panel input,.panel textarea,.panel select').forEach(el=>{
    el.addEventListener('input',renderSoon); el.addEventListener('change',renderNow);
  });
  /* scene sync between Build tab and Image tab */
  $('task').addEventListener('input',()=>{ $('imgTask').value=$('task').value; });
  $('imgTask').addEventListener('input',()=>{ $('task').value=$('imgTask').value; });

  /* accordion */
  document.querySelectorAll('.scard .s-head').forEach(h=>{
    const card=h.parentElement;
    /* give the panel an id so aria-controls points at something real */
    const body=card.querySelector('.s-body');
    const id='card-body-'+(card.dataset.card||Math.random().toString(36).slice(2,8));
    if(body && !body.id){ body.id=id; h.setAttribute('aria-controls',id); }
    const open=card.classList.contains('open');
    h.setAttribute('aria-expanded', open?'true':'false');
    if(body && open) body.removeAttribute('hidden');
    h.addEventListener('click',()=>{
      const isOpen=card.classList.toggle('open');
      h.setAttribute('aria-expanded', isOpen?'true':'false');
      const b=card.querySelector('.s-body');
      if(b){ if(isOpen) b.removeAttribute('hidden'); else b.setAttribute('hidden',''); }
    });
  });

  /* the variable bar: add and remove */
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

  /* bottom nav */
  document.querySelectorAll('#bnav button').forEach(b=>{
    b.addEventListener('click',()=>goTab(b.dataset.tab));
  });

  /* drawer */
  $('btnMenu').addEventListener('click',openDrawer);
  $('scrim').addEventListener('click',closeDrawer);

  /* quick actions */
  $('qAuto').onclick=()=>{
    const v=readV();
    if(v.role.length<3) $('role').value = LANG==='en'
      ? 'A highly skilled expert in the field of this task, precise, practical and organized'
      : 'خبير محترف متخصص في المجال المطابق للمهمة، دقيق، عملي، ومنظم';
    if(v.audience.length<3) $('audience').value = LANG==='en'
      ? 'An interested reader looking for practical, direct content'
      : 'قارئ مهتم يريد محتوى عمليًا ومباشرًا';
    if(!v.tone.length) setChips('toneChips',['pro']);
    if(!v.fmt.length) setChips('fmtChips',['md']);
    if(!v.length) $('length').value='medium';
    if(v.constraints.length<5) $('constraints').value = LANG==='en'
      ? 'Stick to the provided information, no guessing\nOrganize the answer with clear headings\nAdd practical examples where needed'
      : 'التزم بالمعلومات المتوفرة فقط دون إضافة تخمينات\nنظّم الإجابة بعناوين واضحة\nقدّم أمثلة عملية عند الحاجة';
    if(v.avoid.length<5) $('avoid').value = LANG==='en'
      ? 'Do not repeat the same idea in different words\nNo generic filler sentences'
      : 'لا تكرر نفس الفكرة بصياغات مختلفة\nلا تستخدم جملًا عامّة بلا قيمة';
    setFlag('ask',true); setFlag('self',true);
    render(); toast(t('msg.auto'));
  };
  $('qCopy').onclick=()=>copy(CURRENT);
  $('btnCopy').onclick=()=>copy(CURRENT);
  $('qDl').onclick=()=>download('prompt.txt',CURRENT);
  $('btnTxt').onclick=()=>download('prompt.txt',CURRENT);
  $('btnImgCopy').onclick=()=>copy(CURRENT_IMG);
  $('btnImgTxt').onclick=()=>download('image-prompt.txt',CURRENT_IMG);
  const vc=$('btnVarsClear');
  if(vc) vc.onclick=()=>{ document.querySelectorAll('#varFields input').forEach(i=>i.value=''); render(); };
  const hs=$('histSearch');
  if(hs) hs.addEventListener('input',renderHistory);
  const hc=$('btnHistClear');
  if(hc) hc.onclick=clearHistory;
  $('qReset').onclick=()=>{
    if(!confirm(t('ask.reset'))) return;
    ['task','role','context','audience','constraints','avoid','in1','out1','in2','out2','imgNeg','imgArCustom'].forEach(k=>$(k).value='');
    $('imgTask').value='';
    $('length').value=''; fillAnswerLangs();
    setChips('toneChips',[]); setChips('fmtChips',[]);
    ['ask','cot','self','few','img','direct','sources','alts','balanced','simple','plan'].forEach(k=>setFlag(k,false));
    render(); toast(t('msg.clear'));
  };
}

/* ================= Library, backup, open in tool, glass ================= */
function saveToLibrary(){
  const n=$('libName');
  if(libSave(n ? n.value : '')){ if(n) n.value=''; renderLibrary($('libList'), $('libSearch').value); }
}
function wireLibrary(){
  $('btnLibSave').onclick=saveToLibrary;
  $('btnLibAdd').onclick=saveToLibrary;
  $('libName').addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); saveToLibrary(); } });
  $('libSearch').addEventListener('input',()=>renderLibrary($('libList'), $('libSearch').value));
  $('btnExport').onclick=exportData;
  $('btnImport').onclick=()=>pickImport(()=>renderLibrary($('libList'), $('libSearch').value));
  $('glassIc').innerHTML=hi('swatch');
  $('btnGlass').onclick=toggleGlass;
}

/* ================= Init ================= */
(function init(){
  initGlass();
  initPvFont();
  let lg='ar'; try{ lg=localStorage.getItem('pe_lang')||'ar'; }catch(e){}
  wire();
  wireLibrary();
  renderThemeRow();
  renderPresetCats();
  initSkills();
  renderBests();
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
    try{ const saved=localStorage.getItem('pe_model'); if(saved && MODEL_TUNE[saved]){ TARGET_MODEL=saved; mSel.value=saved; } }catch(e){}
  }
  const psel=$('phaseCountSel');
  if(psel){ for(let i=1;i<=6;i++){ const o=document.createElement('option'); o.value=String(i); o.textContent=String(i); psel.appendChild(o); }
    psel.value='3'; psel.addEventListener('change',renderPhases); }
  const pcopy=$('btnPhaseCopy');
  if(pcopy) pcopy.onclick=()=>{
    const phases=buildPhases(Number(psel.value));
    copy(phases.map(p=>'=== STAGE '+p.n+' ===\n'+p.text).join('\n\n'));
  };
  let th='light'; try{ th=localStorage.getItem('pe_theme')||'light'; }catch(e){}
  setTheme(th);
  initThemeAnim();
  initHeroAnim();
  setLang(lg, true);
  setTheme(th);   /* the switch label follows the language */
  goTab('m-home');
  restoreDraft();
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('sw.js').catch(()=>{});
  }
})();
