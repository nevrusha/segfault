import {lessons,projects} from './course.mjs'
const $=s=>document.querySelector(s),main=$('main')
const saved=key=>localStorage.getItem('sf.'+key)
const save=(key,val)=>localStorage.setItem('sf.'+key,val)
const done=new Set(JSON.parse(saved('done')||'[]'))
const update=()=>$('#score').textContent=done.size*100+' XP'
const num=i=>String(i).padStart(2,'0')
function rows(list,type){
  return list.map((l,i)=>{
    const key=type+i,ok=done.has(key)
    return `<a class="row ${ok?'done':''}" href="#${key}"><span class="num">${ok?'✓':num(i)}</span><div><strong>${l.title}</strong><p>${l.subtitle}</p></div></a>`
  }).join('')
}
const quiz=[
 ['int x = 7;\nstd::cout << x / 2;', ['3.5','3','4'],1,'Оба числа целые. Дробная часть отбрасывается. Для 3.5 подойдёт x / 2.0.'],
 ['int x = 5;\nint& y = x;\n++y;\nstd::cout << x;', ['5','6','0'],1,'Ссылка y обозначает тот же объект, что и x.'],
 ['int x = 13;\nstd::cout << x % 5;', ['3','2','5'],0,'13 = 2 × 5 + 3. Оператор % возвращает остаток.'],
 ['int x = 2;\nint y = x++;\nstd::cout << y;', ['3','1','2'],2,'Постфиксный ++ отдаёт прежнее значение. Сейчас x уже равен 3.']
]
function question(i){
 const [code,options,correct,why]=quiz[i]
 $('#quiz').innerHTML=`<small class="label">Разминка　/　${num(i+1)}</small><h3>Что выведет код?</h3><pre>${paint(code)}</pre><div class="answers">${options.map(v=>'<button>'+v+'</button>').join('')}</div><div id="feedback" aria-live="polite"></div>`
 document.querySelectorAll('.answers button').forEach((b,n)=>b.onclick=()=>{
   $('#feedback').innerHTML=(correct===n?'Верно! ':'Ответ — '+options[correct]+'. ')+why+'<br><button style="margin-top:12px">Ещё вопрос →</button>'
   $('#feedback button').onclick=()=>question((i+1)%quiz.length)
 })
}
function home(){
 const n=lessons.findIndex((_,i)=>!done.has('l'+i))
 const current=n<0?'projects':saved('last')&&!done.has(saved('last'))?saved('last'):'l'+n
 main.innerHTML=`<div class="hero"><div class="label">// Интерактивный курс</div>
 <h1>C++ с нуля<span style="color:var(--orange)">.</span></h1>
 <p>Пиши код прямо в браузере. Разберись, как работает память, и собери свою первую игру.</p>
 <a class="btn primary" href="#${current}">${n<0?'К проектам':saved('last')?'Продолжить':'Начать курс'} <span>→</span></a>
 <canvas width="360" height="138" aria-label="Рыжий кот пишет код на крыше на закате"></canvas></div>
 <div class="grid"><section><div class="title"><h2>Программа курса</h2><small>17 уроков</small></div>${rows(lessons,'l')}</section>
 <aside><div id="quiz" class="panel"></div><div class="panel"><small class="label">Мой прогресс</small><h3>${done.size} из 23 задач</h3><progress max="23" value="${done.size}"></progress><a id="next" href="#progress">Посмотреть достижения →</a></div></aside></div>`
 skyline($('canvas'));question(0)
}
function memory(){
 let p=0,values=[10,7],heap=20
 function draw(){
 $('#mem').innerHTML=`<p>Нажми на объект, чтобы направить на него указатель p. Затем измени значение через *p. Адреса условные.</p>
 <div class="flex">${[...values,heap].map((v,i)=>`<button class="panel ${i===p?'chosen':''}" data-index="${i}" ${v===null?'disabled':''}><span>${['cash · стек','copy · стек','box · куча'][i]}<b>${v??'—'}</b><small>${['0x10','0x14','0x80'][i]}</small></span></button>`).join('')}</div>
 <pre>p → ${['0x10','0x14','0x80','nullptr'][p]}    ${p===3?'': '*p = '+[...values,heap][p]}</pre>
 <div class="flex"><button id="inc" ${p===3?'disabled':''}>++*p</button><button id="free">${heap===null?'Создать box':'Освободить box'}</button></div>
 <p>cash и copy живут до выхода из блока. Динамическим объектом box владеет unique_ptr. При освобождении мы сами обнуляем p, если он смотрел на box. Обычный указатель сам этого не сделает.</p>`
 document.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>{p=+b.dataset.index;draw()})
 $('#inc').onclick=()=>{if(p===2)heap++;else values[p]++;draw()}
 $('#free').onclick=()=>{heap=heap===null?20:null;if(p===2)p=3;draw()}
 }
 draw()
}
function paint(code){
 return code.replace(/\/\/[^\n]*|"[^"\n]*"|'[^'\n]*'|\b(?:int|double|void|char|if|while|auto|else|for|const|return|bool|struct|class|template|virtual|override|include|std|namespace|using|true|false)\b|\b\d+\b|\b\w+(?=\()|[&<>]/g,s=>{
  const text=s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  if(/^[&<>]$/.test(s))return text
  const cls=s.startsWith('//')?'comment':/^["'0-9]/.test(s)?'lit':/^(int|double|void|char|if|while|auto|else|for|const|return|bool|struct|class|template|virtual|override|include|std|namespace|using|true|false)$/.test(s)?'kw':'fn'
  return '<span class="'+cls+'">'+text+'</span>'
 })
}
let worker,timer,busy=false
function stop(){
 clearTimeout(timer);worker?.terminate();worker=null;busy=false
}
function editor(item,key,next){
 const task=!!item, base=item?.starter??'#include <iostream>\n\nint main() {\n    std::cout << "meow";\n}'
 $('#ide').innerHTML=`<div class="tools"><small>main.cpp　·　C++20</small><button id="undo">Сбросить</button><button id="download">Скачать</button></div>
 <div class="code"><pre aria-hidden="true" class="paint"></pre><textarea aria-label="Редактор C++" id="source" wrap="off" spellcheck="false" autocapitalize="off"></textarea></div><div id="suggest"></div>
 <label>Ввод · stdin<textarea id="stdin" rows="1" placeholder="Данные для std::cin"></textarea></label>
 <div class="flex"><button id="run" class="${task?'':'primary'}">▷ Запустить</button>${task?'<button class="primary" id="check">Проверить</button>':''}<button id="stop" hidden>Стоп</button></div>
 <pre id="out" role="status">Здесь появится результат.</pre><div class="help">Ctrl + Enter — запуск · Tab — дополнение слова<br>Первая загрузка Clang до 103 МБ. Код выполняется на устройстве. Без потоков, файлов и исключений C++.</div>
 ${task?`<a id="next" ${done.has(key)?'':'hidden'} href="#${next}">Дальше →</a>`:''}`
 const src=$('#source'),view=$('.paint'),input=$('#stdin'),out=$('#out'),suggest=$('#suggest')
 src.value=saved(key)??base;input.value=saved(key+'input')??item?.tests[0][0]??''
 input.oninput=()=>save(key+'input',input.value)
 const sync=()=>{view.scrollTop=src.scrollTop;view.scrollLeft=src.scrollLeft}
 src.onscroll=sync
 let completion=''
 function refresh(){
   view.innerHTML=paint(src.value)+'\n';sync()
   const word=src.value.slice(0,src.selectionStart).match(/[a-zA-Z_:]{2,}$/)?.[0]
   const option=word&&['std::cout','std::cin','std::string','std::vector','std::endl','std::sort','std::getline','std::make_unique','std::move','return','int','include','iostream','double','string','while','class','struct','const','template','vector','auto','bool','false','true','for'].find(s=>s.startsWith(word)&&s!==word)
   completion=option?option.slice(word.length):''
   suggest.textContent=option?'Tab → '+option:''
 }
 refresh()
 src.oninput=()=>{save(key,src.value);refresh()}
 src.onclick=refresh
 const insert=t=>{src.setRangeText(t,src.selectionStart,src.selectionEnd,'end');src.focus();src.oninput()}
 suggest.onmousedown=e=>{e.preventDefault();if(completion)insert(completion)}
 src.onkeydown=e=>{
   if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();refresh();insert(completion||'    ')}
   if(e.key==='Enter'&&e.ctrlKey){e.preventDefault();run(false)}
 }
 $('#undo').onclick=()=>{if(src.value===base||confirm('Вернуть исходный пример? Твои изменения в этом задании будут удалены.')){src.value=base;src.oninput()}}
 $('#download').onclick=()=>{const a=document.createElement('a');a.download='main.cpp';a.href=URL.createObjectURL(new Blob([src.value]));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
 const setBusy=v=>{busy=v;$('#stop').hidden=!v;$('#run').disabled=v;if(task)$('#check').disabled=v}
 function cancel(reason){stop();setBusy(false);out.textContent=reason}
 $('#stop').onclick=()=>cancel('Остановлено.')
 $('#run').onclick=()=>run(false)
 if(task)$('#check').onclick=()=>run(true)
 function run(check){
   if(busy)return
   const code=src.value
   out.textContent='Загружаю Clang и собираю программу…'
   if(!worker)worker=new Worker('./worker.mjs',{type:'module'})
   setBusy(true)
   timer=setTimeout(()=>cancel('Сборка заняла больше трёх минут. Проверь соединение.'),180000)
   worker.onerror=()=>cancel('Не удалось запустить Clang. Обнови страницу и проверь соединение.')
   worker.onmessage=({data:d})=>{
     if(d.mb)return out.textContent='Clang · '+d.mb+' МБ из 103 МБ…'
     if(d.running){clearTimeout(timer);timer=setTimeout(()=>cancel('Лимит в 3 секунды. Проверь условие выхода из цикла.'),3000);return}
     clearTimeout(timer);setBusy(false)
     if(d.error){out.textContent=d.error+(d.error.includes("expected ';'")?'\nПроверь точку с запятой в конце команды.':'');return}
     if(!check){out.textContent=d.log+(d.outputs[0]||'Программа завершилась без вывода.');return}
     const fail=item.tests.findIndex(([,v],i)=>d.outputs[i].trim()!==v)
     if(fail>=0){
       const [s,v]=item.tests[fail]
       out.textContent=`Тест ${fail+1} из ${item.tests.length} не прошёл.\nВвод: ${s||'—'}\nОжидалось: ${v||'пусто'}\nПолучилось: ${d.outputs[fail]||'пусто'}`
     }else{
       out.textContent='✓ Все тесты пройдены · '+item.tests.length+(done.has(key)?'':'　+100 XP')
       done.add(key);save('done',JSON.stringify([...done]));update();$('#next').hidden=false
     }
   }
   worker.postMessage({code,inputs:check?item.tests.map(t=>t[0]):[input.value]})
 }
}
function esc(text){return text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function bits(){
  let value=9
  function draw(){
    $('#bits').innerHTML=[8,4,2,1].map(mask=>'<button aria-pressed="'+!!(mask&value)+'" class="'+(mask&value?'primary':'')+'">'+mask+'</button>').join('')+'<code>'+value.toString(2).padStart(4,'0')+' = '+value+'</code>'
    document.querySelectorAll('#bits button').forEach(b=>b.onclick=()=>{value^=Number(b.textContent);draw()})
  }
  draw()
}
function route(){
 stop();update()
 const key=location.hash.slice(1)||'home',i=Number(key.slice(1)),project=key.startsWith('p')
 const list=project?projects:lessons,item=/^[pl]\d+$/.test(key)&&list[i]
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+(item?(project?'projects':'home'):key)))
 document.title='segfault · '+(item?.title||'C++ с нуля')
 if(item){
   if(!project)save('last',key)
   main.innerHTML=`<a class="label" href="#${project?'projects':'home'}">← ${project?'Проекты':'Программа'}　/　${num(i)}</a>
   <div class="lesson"><article><h1>${item.title}</h1><small>${item.subtitle}</small>
   <p>${esc(item.story)}</p>${key==='l0'?'<div class="flex" id="bits"></div>':''}<p>${esc(item.experiment)}</p>
   ${key==='l6'?'<div id="mem"></div>':''}
   ${key==='l15'?'<pre>cmake_minimum_required(VERSION 3.16)\nproject(station LANGUAGES CXX)\nadd_executable(station main.cpp)\ntarget_compile_features(station PRIVATE cxx_std_20)</pre>':''}
   <h2>Задание</h2><p>${esc(item.instruction)}</p>
   <pre>Ввод    ${esc(item.tests[0][0])||'—'}\nВывод   ${esc(item.tests[0][1])}</pre>
   <details><summary>Подсказка</summary>${esc(item.hint)}</details>
   <details><summary>Показать решение</summary><pre>${paint(item.solution)}</pre></details></article>
   <section class="panel editor" id="ide"></section></div>`
   if(key==='l0')bits()
   if(key==='l6')memory()
   editor(item,key,i+1<list.length?key[0]+(i+1):project?'progress':'projects')
 }else if(key==='lab'){
   main.innerHTML='<h1>Редактор C++</h1><section class="panel editor" id="ide"></section>';editor(null,key)
 }else if(key==='projects'){
   main.innerHTML='<h1>Мини-проекты</h1><div class="panel"><p>Сначала собери одну работающую механику и пройди тесты. Дальше скачай main.cpp и расширь проект по идеям из задания.</p></div><br>'+rows(projects,'p')
 }else if(key==='memory'){
   main.innerHTML='<h1>Указатель в действии</h1><div id="mem"></div><a href="#l6" class="btn primary">К уроку →</a>';memory()
 }else if(key==='progress'){
   const n=[...done].filter(k=>k[0]==='l').length
   main.innerHTML=`<h1>Уровень ${1+Math.floor(done.size/4)}</h1><div class="panel"><small>${done.size*100} XP</small><p>Уроки　${n} / 17　　　 Проекты　${done.size-n} / 6</p><progress value="${done.size}" max="23"></progress><p>Прогресс и код сохраняются в этом браузере.</p></div><br><h2>Достижения</h2><br>`+
   [['Первый запуск','Решить одну задачу',done.size],['Смотритель памяти','Пройти урок об указателях',done.has('l6')],['Механик','Собрать мини-проект',done.size>n],['Начальник станции','Пройти все уроки',n===17],['Последний поезд','Решить все задачи',done.size===23]].map(([name,sub,ok])=>`<div class="row ${ok?'done':''}"><div class="num">${ok?'✓':'·'}</div><div><strong>${name}</strong><p>${sub}</p></div></div>`).join('')
 }else home()
 window.scrollTo(0,0)
}
window.onhashchange=route
route()
