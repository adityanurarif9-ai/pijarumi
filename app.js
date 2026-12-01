const lessons = [
  {title:'Hello, dunia!',subtitle:'Sapaan sehari-hari',icon:'✦',questions:[
    {word:'Hello',meaning:'Halo',options:['Terima kasih','Halo','Selamat malam','Maaf']},
    {word:'Good morning',meaning:'Selamat pagi',options:['Selamat pagi','Selamat malam','Sampai jumpa','Selamat siang']},
    {word:'Thank you',meaning:'Terima kasih',options:['Permisi','Apa kabar?','Terima kasih','Halo']},
    {word:'Goodbye',meaning:'Sampai jumpa',options:['Selamat datang','Selamat pagi','Terima kasih','Sampai jumpa']},
    {word:'How are you?',meaning:'Apa kabar?',options:['Siapa namamu?','Apa kabar?','Dari mana kamu?','Berapa umurmu?']}]},
  {title:'Kenalan, yuk!',subtitle:'Tentang aku dan kamu',icon:'☺',questions:[
    {word:'My name is Lumi',meaning:'Namaku Lumi',options:['Aku suka Lumi','Namaku Lumi','Ini Lumi','Halo Lumi']},
    {word:'I am a student',meaning:'Aku seorang pelajar',options:['Aku seorang guru','Aku seorang teman','Aku seorang pelajar','Aku di sekolah']},
    {word:'Nice to meet you',meaning:'Senang bertemu denganmu',options:['Sampai jumpa besok','Senang bertemu denganmu','Selamat malam','Terima kasih banyak']},
    {word:'Friend',meaning:'Teman',options:['Keluarga','Guru','Teman','Pelajar']},
    {word:'Where are you from?',meaning:'Dari mana asalmu?',options:['Siapa namamu?','Apa kabar?','Dari mana asalmu?','Di mana bukumu?']}]},
  {title:'Warna di sekitarmu',subtitle:'Dunia penuh warna',icon:'✿',questions:[
    {word:'Purple',meaning:'Ungu',options:['Merah','Ungu','Kuning','Biru']},
    {word:'Green',meaning:'Hijau',options:['Hijau','Ungu','Putih','Merah']},
    {word:'Blue',meaning:'Biru',options:['Hitam','Cokelat','Biru','Kuning']},
    {word:'Yellow',meaning:'Kuning',options:['Merah','Kuning','Hijau','Ungu']},
    {word:'The sky is blue',meaning:'Langit berwarna biru',options:['Laut berwarna hijau','Langit berwarna ungu','Langit berwarna biru','Langit berwarna merah']}]},
  {title:'Satu, dua, three!',subtitle:'Angka dan hitungan',icon:'3',questions:[
    {word:'Three',meaning:'Tiga',options:['Dua','Empat','Tiga','Satu']},
    {word:'Seven',meaning:'Tujuh',options:['Enam','Tujuh','Delapan','Sembilan']},
    {word:'Ten',meaning:'Sepuluh',options:['Sepuluh','Dua','Lima','Sembilan']},
    {word:'I have two books',meaning:'Aku punya dua buku',options:['Aku punya tiga buku','Aku membaca buku','Aku punya dua buku','Aku punya dua pena']},
    {word:'Five',meaning:'Lima',options:['Empat','Enam','Tiga','Lima']}]},
  {title:'Enaknya belajar!',subtitle:'Makanan dan minuman',icon:'♧',questions:[
    {word:'Water',meaning:'Air',options:['Susu','Air','Teh','Kopi']},
    {word:'Apple',meaning:'Apel',options:['Jeruk','Pisang','Apel','Mangga']},
    {word:'Bread',meaning:'Roti',options:['Nasi','Telur','Roti','Keju']},
    {word:'I like rice',meaning:'Aku suka nasi',options:['Aku makan roti','Aku suka nasi','Aku minum air','Aku suka apel']},
    {word:'Milk',meaning:'Susu',options:['Air','Kopi','Jus','Susu']}]}
];
const $ = selector => document.querySelector(selector);
const todayKey = () => {const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
let progressAccount='guest';
let ledger=PijarumiProgress.load(progressAccount);
let state=PijarumiProgress.summary(ledger);
let quiz=null, toastTimer;
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),3500);}
function persist(){try{PijarumiProgress.save(progressAccount,ledger);}catch{toast('Progres belum bisa disimpan. Izinkan penyimpanan browser, ya.');}window.dispatchEvent(new CustomEvent('pijarumi:progress'));}
function streak(){let count=0;const d=new Date();if(!state.days[todayKey()])d.setDate(d.getDate()-1);for(let i=0;i<36600;i++){const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;if(!state.days[key])break;count++;d.setDate(d.getDate()-1);}return count;}
function isUnlocked(i){return i===0||state.completed.includes(i-1);}
function render(){
  $('#xp-count').textContent=state.xp;$('#streak-count').textContent=streak();
  const daily=Number(state.days[todayKey()])||0;
  $('#daily-xp').innerHTML=`${daily}<span>/ 30</span>`;
  $('#goal-circle').style.background=`conic-gradient(#a3ce67 ${Math.min(daily/30,1)*360}deg, #f0ebf7 0deg)`;
  $('#goal-message').textContent=daily>=30?'Pijarmu menyala hari ini!':'Sedikit, tapi konsisten.';
  $('#unit-progress').textContent=`${state.completed.length} / ${lessons.length}`;
  $('#continue-button').innerHTML=state.completed.length===lessons.length?'Latihan lagi':state.completed.length?'Lanjut belajar':'Mulai belajar';
  $('#lesson-path').innerHTML=lessons.map((l,i)=>{const done=state.completed.includes(i),unlocked=isUnlocked(i);return `<div class="lesson-row ${unlocked?'':'is-locked'}"><button class="lesson-node ${done?'completed':!unlocked?'locked':''}" data-lesson="${i}" aria-label="${l.title}${done?', sudah selesai':!unlocked?', terkunci':''}" aria-disabled="${!unlocked}">${done?'✓':unlocked?`<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-${['chat','person','learn','level','book'][i]}"/></svg>`:'▣'}</button><div class="lesson-label"><strong>${l.title}</strong><small class="${unlocked&&!done?'start-tag':''}">${done?'SELESAI • LATIHAN LAGI':unlocked?'MULAI DI SINI':l.subtitle}</small></div></div>`;}).join('');
  $('#week').replaceChildren();const monday=new Date();monday.setDate(monday.getDate()-((monday.getDay()+6)%7));['S','S','R','K','J','S','M'].forEach((label,i)=>{const d=new Date(monday);d.setDate(monday.getDate()+i);const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;const el=document.createElement('div');el.className=`day ${key===todayKey()?'today':''} ${state.days[key]?'done':''}`;el.title=d.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long'});el.innerHTML=`${label}<i>${state.days[key]?'✓':'·'}</i>`;$('#week').append(el);});
  renderCollection();renderBadges();
}
function renderCollection(){const words=state.completed.flatMap(i=>lessons[i].questions);$('#word-list').innerHTML=words.length?words.map(w=>`<button class="word-tile" data-speak="${w.word}" aria-label="Dengarkan ${w.word}"><strong>${w.word} <span aria-hidden="true">♫</span></strong><small>${w.meaning}</small></button>`).join(''):'<div class="empty-state">✧<br>Koleksimu sebentar lagi bersinar!<br>Selesaikan pelajaran pertama untuk mengumpulkan kata.</div>';}
function renderBadges(){const badges=[{icon:'🌱',title:'Pijar pertama',desc:'Selesaikan pelajaran pertamamu.',earned:state.completed.length>=1},{icon:'✦',title:'Pengumpul cahaya',desc:'Kumpulkan 100 XP dari latihan.',earned:state.xp>=100},{icon:'🔥',title:'Tiga hari bersinar',desc:'Belajar 3 hari berturut-turut.',earned:streak()>=3},{icon:'🏆',title:'Hello, petualang!',desc:'Selesaikan semua pelajaran Unit 01.',earned:state.completed.length===5}];$('#badge-list').innerHTML=badges.map(b=>`<article class="badge ${b.earned?'earned':''}"><span>${b.icon}</span><h2>${b.title}</h2><p>${b.desc}</p><small>${b.earned?'✓ Terbuka':'Belum terbuka'}</small></article>`).join('');$('#progress-summary').textContent=`${state.completed.length} pelajaran selesai · ${state.xp} XP terkumpul · ${streak()} hari streak`;}
function showPage(page){if(!['belajar','kosakata','pencapaian'].includes(page))page='belajar';document.querySelectorAll('.page').forEach(el=>el.classList.toggle('active',el.id===page));document.querySelectorAll('[data-page]').forEach(el=>{el.classList.toggle('active',el.dataset.page===page);if(el.dataset.page===page)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});$('#page-label').textContent={belajar:'Bahasa Inggris',kosakata:'Koleksi kata',pencapaian:'Pencapaian'}[page];window.scrollTo({top:0,behavior:'instant'});}
document.querySelectorAll('[data-page]').forEach(btn=>btn.addEventListener('click',()=>{location.hash=btn.dataset.page;}));
window.addEventListener('hashchange',()=>showPage(location.hash.slice(1)));
$('#continue-button').addEventListener('click',()=>startLesson(lessons.findIndex((_,i)=>!state.completed.includes(i))===-1?0:lessons.findIndex((_,i)=>!state.completed.includes(i))));
$('#lesson-path').addEventListener('click',event=>{const button=event.target.closest('[data-lesson]');if(!button)return;const i=Number(button.dataset.lesson);if(!isUnlocked(i)){toast('Selesaikan pelajaran sebelumnya dulu. Satu langkah lagi!');return;}startLesson(i);});
function speak(text){if(!('speechSynthesis' in window)){toast('Browser ini belum mendukung suara.');return;}window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang='en-GB';utterance.rate=.85;utterance.onerror=()=>toast('Suara belum tersedia. Coba browser dengan suara bahasa Inggris.');window.speechSynthesis.speak(utterance);}
$('#speak-glow').addEventListener('click',()=>speak('glow'));
$('#word-list').addEventListener('click',event=>{const tile=event.target.closest('[data-speak]');if(tile)speak(tile.dataset.speak);});
function startLesson(index){if(!isUnlocked(index))return;quiz={index,question:0,selected:null,checked:false,correct:0,finished:false};$('#lesson-dialog').showModal();renderQuestion();}
function renderQuestion(){const lesson=lessons[quiz.index],q=lesson.questions[quiz.question];quiz.selected=null;quiz.checked=false;$('#question-counter').textContent=`${quiz.question+1} / ${lesson.questions.length}`;$('#quiz-progress-fill').style.width=`${quiz.question/lesson.questions.length*100}%`;$('#feedback').textContent='';$('#feedback').className='';$('#quiz-hint').textContent='Nggak perlu buru-buru. Kamu bisa!';$('#check-answer').textContent='Periksa jawaban';$('#check-answer').disabled=true;$('#quiz-content').innerHTML=`<div class="quiz-eyebrow" id="lesson-title">${lesson.title}</div><h2>Apa arti ungkapan ini?</h2><div class="prompt-word"><strong>${q.word}</strong><button class="sound-button" id="speak-question" aria-label="Dengarkan ${q.word}">♫</button></div><div class="answer-options">${q.options.map((o,i)=>`<button class="answer-option" data-answer="${i}" aria-pressed="false"><span>${i+1}</span>${o}</button>`).join('')}</div>`;$('#speak-question').addEventListener('click',()=>speak(q.word));$('#quiz-content').querySelectorAll('[data-answer]').forEach(btn=>btn.addEventListener('click',()=>selectAnswer(Number(btn.dataset.answer))));}
function selectAnswer(index){if(!quiz||quiz.checked||quiz.finished)return;quiz.selected=index;document.querySelectorAll('[data-answer]').forEach(btn=>{const selected=Number(btn.dataset.answer)===index;btn.classList.toggle('selected',selected);btn.setAttribute('aria-pressed',String(selected));});$('#check-answer').disabled=false;}
$('#check-answer').addEventListener('click',()=>{if(!quiz)return;if(quiz.finished){$('#lesson-dialog').close();return;}if(quiz.checked){quiz.question++;if(quiz.question===lessons[quiz.index].questions.length)finishLesson();else renderQuestion();return;}if(quiz.selected===null)return;const q=lessons[quiz.index].questions[quiz.question];const correct=q.options[quiz.selected]===q.meaning;quiz.checked=true;if(correct)quiz.correct++;document.querySelectorAll('[data-answer]').forEach(btn=>{btn.disabled=true;const index=Number(btn.dataset.answer);if(q.options[index]===q.meaning)btn.classList.add('correct');else if(index===quiz.selected)btn.classList.add('wrong');});$('#feedback').className=correct?'feedback-good':'feedback-wrong';$('#feedback').textContent=correct?'✓ Betul! Satu pijar baru untukmu.':`Belum tepat. “${q.word}” artinya “${q.meaning}”. Coba ingat untuk latihan berikutnya, ya.`;$('#quiz-hint').textContent=correct?'Keep going!':'Salah juga bagian dari belajar.';$('#check-answer').textContent=quiz.question===lessons[quiz.index].questions.length-1?'Lihat hasil':'Lanjut';$('#quiz-progress-fill').style.width=`${(quiz.question+1)/lessons[quiz.index].questions.length*100}%`;});
function finishLesson(){if(quiz.finished)return;quiz.finished=true;const passed=quiz.correct>=3;const xp=quiz.correct*5+(passed?5:0);ledger=PijarumiProgress.record(ledger,{lesson:quiz.index,score:quiz.correct,day:todayKey()});state=PijarumiProgress.summary(ledger);persist();render();$('#quiz-content').innerHTML=`<div class="result"><svg aria-hidden="true"><use href="#lumi"/></svg><h2 id="lesson-title">${passed?'Pijarmu makin terang!':'Terus mencoba, terus tumbuh.'}</h2><p>${passed?'Satu langkah kecil. Satu hal baru yang kamu bisa.':'Jawab minimal 3 soal dengan benar untuk membuka pelajaran berikutnya.'}</p><div class="result-stats"><div><strong>+${xp}</strong>XP terkumpul</div><div><strong>${quiz.correct} / 5</strong>Jawaban benar</div></div></div>`;$('#feedback').textContent='';$('#quiz-hint').textContent=passed?'Sampai jumpa di petualangan berikutnya.':'Kamu bisa mengulangi pelajaran kapan saja.';$('#check-answer').textContent='Kembali belajar';$('#check-answer').disabled=false;$('#question-counter').textContent='Selesai';}
$('#close-lesson').addEventListener('click',()=>$('#lesson-dialog').close());
$('#lesson-dialog').addEventListener('close',()=>{quiz=null;if('speechSynthesis' in window)window.speechSynthesis.cancel();});
document.addEventListener('keydown',event=>{if(!quiz||quiz.finished||event.altKey||event.ctrlKey||event.metaKey)return;if(/^[1-4]$/.test(event.key)){event.preventDefault();selectAnswer(Number(event.key)-1);}});
render();showPage(location.hash.slice(1));
window.pijarumi={
  getAccount:()=>progressAccount,
  getLedger:()=>PijarumiProgress.merge(ledger),
  switchAccount(account,importGuest=false){
    if(quiz)$('#lesson-dialog').close();
    const next=PijarumiProgress.load(account);
    ledger=importGuest?PijarumiProgress.merge(next,PijarumiProgress.load('guest')):next;
    progressAccount=account;state=PijarumiProgress.summary(ledger);persist();render();
  },
  mergeCloud(account,cloudLedger){
    if(account!==progressAccount)return;
    ledger=PijarumiProgress.merge(ledger,cloudLedger);state=PijarumiProgress.summary(ledger);
    try{PijarumiProgress.save(account,ledger);}catch{toast('Penyimpanan perangkat penuh. Progres akun tetap tersedia online.');}
    render();
  },
  notify:toast
};
