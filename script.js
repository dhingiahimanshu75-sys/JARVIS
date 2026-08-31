const $=id=>document.getElementById(id);

function updateClock(){
  const now=new Date();
  $('clock').textContent=now.toLocaleTimeString('en-IN',{hour12:false});
  $('date').textContent=now.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}).toUpperCase();
}
setInterval(updateClock,1000); updateClock();

const waveform=$('waveform');
for(let i=0;i<44;i++){const b=document.createElement('i');b.style.height=`${8+Math.random()*38}px`;waveform.appendChild(b)}
function animateWave(active=false){[...waveform.children].forEach((b,i)=>b.style.height=`${active?8+Math.random()*48:8+Math.random()*28}px`)}
setInterval(()=>animateWave($('listening').textContent==='LISTENING'),120);

function toast(message){
  const t=$('toast');t.textContent=message;t.classList.add('show');
  clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove('show'),2600);
}
function setState(active){
  $('listening').textContent=active?'LISTENING':'STANDBY';
  $('coreStatus').textContent=active?'LISTENING FOR COMMAND':'AWAITING COMMAND';
  $('micButton').classList.toggle('active',active);
}

let recognition=null;
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SpeechRecognition){
  recognition=new SpeechRecognition();recognition.lang='en-IN';recognition.interimResults=false;recognition.continuous=false;
  recognition.onstart=()=>setState(true);
  recognition.onend=()=>setState(false);
  recognition.onerror=e=>{setState(false);toast('Voice input unavailable: '+e.error)};
  recognition.onresult=e=>{const text=e.results[0][0].transcript;$('commandInput').value=text;handleCommand(text)};
}else{toast('Voice recognition is not supported in this browser. Try Chrome.');}

$('micButton').addEventListener('click',()=>{
  if(!recognition){toast('Please use a browser with Speech Recognition support.');return}
  try{recognition.start()}catch(e){}
});
$('sendButton').addEventListener('click',()=>handleCommand($('commandInput').value));
$('commandInput').addEventListener('keydown',e=>{if(e.key==='Enter')handleCommand(e.target.value)});

function speak(text){
  if(!('speechSynthesis' in window))return;
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.rate=.92;u.pitch=.85;u.volume=1;speechSynthesis.speak(u);
}
function handleCommand(raw){
  const text=raw.trim();if(!text)return;
  const lower=text.toLowerCase();
  if(lower.includes('hello')||lower.includes('hi jarvis')) reply('Good to see you, Sir. How may I assist you?');
  else if(lower.includes('time')) reply(`The current time is ${new Date().toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'})}, Sir.`);
  else if(lower.includes('date')) reply(`Today is ${new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}.`);
  else if(lower.includes('youtube')){reply('Opening YouTube, Sir.');window.open('https://www.youtube.com','_blank')}
  else if(lower.includes('google')||lower.includes('search')){reply('Opening Google, Sir.');window.open('https://www.google.com','_blank')}
  else if(lower.includes('github')){reply('Opening GitHub, Sir.');window.open('https://github.com','_blank')}
  else if(lower.includes('openai')){reply('Opening OpenAI, Sir.');window.open('https://openai.com','_blank')}
  else reply(`I heard: “${text}”. My command system is online. More capabilities will be added next.`);
}
function reply(text){$('coreStatus').textContent='PROCESSING';toast(text);speak(text);setTimeout(()=>$('coreStatus').textContent='AWAITING COMMAND',1200)}

$('addReminder').addEventListener('click',()=>{
  const name=prompt('Reminder name?');if(!name)return;
  const row=document.createElement('div');row.innerHTML='<span class="check"></span><span></span>';row.querySelector('span:last-child').textContent=name;$('reminderList').appendChild(row);toast('Reminder added.');
});

document.querySelectorAll('[data-action="open"]').forEach(btn=>btn.addEventListener('click',()=>window.open(btn.dataset.url,'_blank')));
document.querySelectorAll('.check').forEach(c=>c.addEventListener('click',()=>{c.style.background=c.style.background?'':'#32e8ff';c.style.boxShadow=c.style.boxShadow?'':'0 0 10px #32e8ff'}));

$('cpu').textContent='34%';$('cpuBar').style.width='34%';$('ram').textContent='61%';$('ramBar').style.width='61%';$('net').textContent='ONLINE';$('netBar').style.width='78%';
