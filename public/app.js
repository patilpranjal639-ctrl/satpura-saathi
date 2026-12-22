const $=id=>document.getElementById(id);let state;let lastAutoAlertId=null;let sirenCtx=null,sirenOsc=null,sirenGain=null,sirenTimer=null,sirenInterval=null;
const time=iso=>new Date(iso).toLocaleTimeString();
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function post(url,data={}){const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const x=await r.json();if(!r.ok)throw Error(x.error);render(x);return x}
function render(s){state=s;const r=s.readings;for(const [id,v] of Object.entries({rainfall:r.rainfall,water:r.water,tilt:r.tilt,temp:r.temp,wind:r.wind,smoke:r.smoke}))$(id).textContent=v;
 for(const [id,v,max] of [['rainBar',r.rainfall,120],['waterBar',r.water,4],['tiltBar',r.tilt,15],['tempBar',r.temp,50],['windBar',r.wind,120],['smokeBar',r.smoke,100]])$(id).style.width=Math.min(100,v/max*100)+'%';
 $('networkStat').textContent=s.network;$('networkCurrent').textContent=s.network;$('linkEthernet').checked=s.links.ethernet;$('linkMobile').checked=s.links.mobile;$('linkSatellite').checked=s.links.satellite;$('linkRadio').checked=s.links.radio;$('offlineState').textContent=s.network==='Offline local monitoring'?'ACTIVE':'Standby';
 $('alertStat').textContent=s.alert?s.alert.disaster:'No alert';$('alertFoot').textContent=s.alert?s.alert.level+' • DEMO':'Monitoring continues';
 if(s.alert){const a=s.alert;$('alertBox').className='alert-detail';$('alertBox').innerHTML=`<small>${esc(a.id)} • ${time(a.timestamp)} • ${esc(a.source)}</small><h3>⚠ ${esc(a.disaster)} – ${esc(a.level)}</h3><p><b>Location:</b> ${esc(a.location)}</p><p>${esc(a.instruction)}</p><p><b>DEMO ONLY:</b> Not an official warning.</p><button class="soft" id="clear">Clear demo alert</button>`;$('clear').onclick=()=>post('/api/clear');$('screen').innerHTML=`DEMO WARNING<strong>${esc(a.disaster.toUpperCase())}</strong>${esc(a.level)} • Check guidance`;$('guide').innerHTML=`<b>${esc(a.disaster)} safety guidance</b><br>${esc(a.instruction)}`;$('shelter').textContent=a.shelter;$('routeText').textContent=a.route}
 else{$('alertBox').className='empty';$('alertBox').innerHTML='✓<h3>No active demo alert</h3><p>Scanning continues. Select a scenario to demonstrate.</p>';$('screen').innerHTML='SYSTEM STATUS<strong>SCANNING...</strong>All modules monitoring';$('guide').textContent='🧭 Select a disaster scenario to see safety instructions and sample shelter information.';$('shelter').textContent='Approved shelter not selected';$('routeText').textContent='A verified route is required for real-world use.'}
 $('logs').innerHTML=s.logs.map(x=>`<tr><td>${time(x.time)}</td><td>${esc(x.type)}</td><td>${esc(x.message)}</td></tr>`).join('');
 if(s.alert && s.alert.id && s.alert.id!==lastAutoAlertId){
   lastAutoAlertId=s.alert.id;
   triggerAlertMedia(s.alert);
 }
 if(!s.alert) lastAutoAlertId=null;
}
async function refresh(){try{render(await(await fetch('/api/status')).json())}catch(e){}}
const translations={
 mr:{Flood:'पूराचा इशारा. नदी आणि सखल भागापासून दूर जा. प्रशासनाने सांगितलेल्या सुरक्षित ठिकाणी जा.',Landslide:'दरड कोसळण्याचा धोका. उतार, भेगा आणि दगड पडणाऱ्या भागापासून दूर सुरक्षित ठिकाणी जा.', 'Heavy Rainfall':'मुसळधार पावसाचा इशारा. नाले, ओढे, पूरग्रस्त रस्ते आणि डोंगरउतारांपासून दूर राहा.',Cyclone:'वादळाचा इशारा. मजबूत सुरक्षित इमारतीत थांबा. खिडक्यांपासून दूर राहा आणि प्रशासनाच्या सूचनांचे पालन करा.',Heatwave:'उष्णतेच्या लाटेचा इशारा. थंड किंवा सावलीच्या ठिकाणी राहा. पाणी प्या आणि उन्हात जाणे टाळा.','Forest Fire':'वनआगीचा इशारा. आग आणि धुरापासून दूर जा. वनविभागाच्या सूचनांचे पालन करा.'},
 hi:{Flood:'बाढ़ की चेतावनी। नदी और निचले इलाकों से दूर जाएँ। प्रशासन द्वारा बताए गए सुरक्षित स्थान पर जाएँ।',Landslide:'भूस्खलन का खतरा। ढलानों, दरारों और गिरते पत्थरों से दूर सुरक्षित स्थान पर जाएँ.','Heavy Rainfall':'भारी बारिश की चेतावनी। नालों, बहते पानी और जलभराव वाली सड़कों से दूर रहें।',Cyclone:'चक्रवात की चेतावनी। मजबूत इमारत के अंदर रहें और खिड़कियों से दूर रहें। प्रशासन के निर्देश मानें।',Heatwave:'लू की चेतावनी। ठंडी या छायादार जगह पर रहें, पानी पीते रहें और तेज धूप से बचें।','Forest Fire':'जंगल में आग की चेतावनी। आग और धुएँ से दूर जाएँ। वन विभाग के निर्देशों का पालन करें।'},
 en:{Flood:'Flood warning. Move away from rivers and low-lying areas. Go to a safe place identified by local authorities.',Landslide:'Landslide danger. Move away from steep slopes, cracks and falling rocks.', 'Heavy Rainfall':'Heavy rainfall warning. Stay away from streams, flowing water and flooded roads.',Cyclone:'Cyclone warning. Stay inside a strong building, away from windows, and follow official instructions.',Heatwave:'Heatwave warning. Stay in a cool or shaded place, drink water and avoid direct sun.','Forest Fire':'Forest fire warning. Move away from fire and smoke and follow Forest Department instructions.'},
 ah:{Flood:'पूर येण्याचा धोका हाय. नदीजवळ अन् सखल भागात जाऊ नका. सुरक्षित जागी जा.',Landslide:'डोंगराची दरड कोसळू शकते. उतार अन् दगड पडणाऱ्या जागेपासून लांब राहा.', 'Heavy Rainfall':'जोरदार पावसाचा इशारा हाय. ओढे, नाले अन् पाण्याच्या जोरदार प्रवाहापासून दूर राहा.',Cyclone:'वादळाचा धोका हाय. मजबूत घरात थांबा अन् खिडकीपासून लांब राहा.',Heatwave:'खूप उकाडा हाय. सावलीत राहा, पाणी प्या अन् उन्हात जाऊ नका.','Forest Fire':'रानात आग लागली हाय. आग अन् धुरापासून लांब जा.'},
 mal:{Flood:'पुराचो धोको आसा. नदेकडेन आनी सखल भागांत जाव नाका. सुरक्षित जाग्यार वचात.',Landslide:'डोंगराची दरड कोसळपाचो धोको आसा. उतार आनी पडपी दगडांपासून दूर रावात.', 'Heavy Rainfall':'मुसळधार पावसाचो इशारो. ओहोळ, नाले आनी भरलेल्या रस्त्यांपासून दूर रावात.',Cyclone:'वादळाचो इशारो. मजबूत घरांत रावात आनी खिडक्यांपासून दूर रावात.',Heatwave:'उष्णतेचो त्रास जाव शकता. सावलींत रावात, उदक पियात आनी उन्हांत वचू नाका.','Forest Fire':'रानांत आग लागल्याचो धोको. आगीपासून आनी धुरापासून दूर वचात.'}
};
const speechLang={mr:'mr-IN',hi:'hi-IN',en:'en-IN',ah:'mr-IN',mal:'mr-IN'};
function getWarning(lang){const a=state?.alert;if(!a)return lang==='hi'?'सतपुड़ा साथी लगातार निगरानी कर रहा है। अभी कोई डेमो चेतावनी नहीं है।':lang==='en'?'Satpura Saathi continuous scanning is active. No demo alert is selected.':'सतपुडा साथी सतत निरीक्षण करत आहे. सध्या कोणताही डेमो इशारा नाही.';return (translations[lang]||translations.mr)[a.disaster]||a.instruction}
const recordedFiles={
 mr:{flood:'flood.mp3',landslide:'landslide.mp3',rain:'heavy-rainfall.mp3',cyclone:'cyclone.mp3',heatwave:'heatwave.mp3',fire:'forest-fire.mp3',extra:'extra-clip.mp3'},
 ah:{flood:'flood.mp3',landslide:'landslide.mp3',rain:'heavy-rainfall.mp3',cyclone:'cyclone.mp3',heatwave:'heatwave.mp3',fire:'forest-fire.mp3',extra:'extra-clip.mp3'},
 mal:{flood:'flood.mp3',landslide:'landslide.mp3',rain:'heavy-rainfall.mp3',cyclone:'cyclone.mp3',heatwave:'heatwave.mp3',fire:'forest-fire.mp3',extra:'extra-clip.mp3'}
};
let activeScenario=null;
function stopAnnouncement(){const a=$('recordedAudio');a.pause();a.currentTime=0;if('speechSynthesis' in window)window.speechSynthesis.cancel()}
async function playRecorded(lang,scenario){
 const file=recordedFiles[lang]?.[scenario];
 if(!file){$('audioMsg').textContent='No uploaded recording is assigned to this selection.';return}
 const a=$('recordedAudio'),src=`/audio/${lang}/${file}`;
 stopAnnouncement();
 a.onerror=()=>{$('audioMsg').textContent=`Audio file could not load: ${src}. Restart the server with npm start and check public/audio/${lang}/${file}.`;};
 a.onended=()=>{$('audioMsg').textContent='Recorded announcement finished.';};
 a.src=src;a.load();
 $('audioMsg').textContent=`Loading ${lang.toUpperCase()} recording for ${scenario}…`;
 try{
   // Call play immediately after the user action; the browser handles loading while playback starts.
   await a.play();
   $('audioMsg').textContent=`Playing your ${lang.toUpperCase()} recorded announcement for ${scenario}. Use the audio controls to pause or replay.`;
 }catch(e){$('audioMsg').textContent=`Could not play ${src}. Your browser may have blocked automatic audio. Tap Play selected announcement or the audio player's Play button.`;}
}
function say(lang,scenario){return new Promise(resolve=>{if(!('speechSynthesis'in window)){ $('audioMsg').textContent='This browser does not support speech synthesis.';resolve();return}const names={flood:'Flood',landslide:'Landslide',rain:'Heavy Rainfall',cyclone:'Cyclone',heatwave:'Heatwave',fire:'Forest Fire'};const key=names[scenario];const message=key?(translations[lang]||{})[key]:'';if(!message){$('audioMsg').textContent='Select a disaster scenario first.';resolve();return}const u=new SpeechSynthesisUtterance(message);u.lang=speechLang[lang]||'en-IN';u.rate=.88;u.pitch=1;u.onend=resolve;u.onerror=resolve;speechSynthesis.speak(u)})}
function playLanguage(lang,scenario=activeScenario){if(!scenario){$('audioMsg').textContent='Select a disaster scenario first.';return Promise.resolve()}if(recordedFiles[lang])return playRecorded(lang,scenario);return say(lang,scenario)}
function triggerAlertMedia(alert){
 const lang=$('language')?.value||'mr';
 const scenarioMap={Flood:'flood',Landslide:'landslide','Heavy Rainfall':'rain',Cyclone:'cyclone',Heatwave:'heatwave','Forest Fire':'fire'};
 const scenario=scenarioMap[alert.disaster];
 if(!scenario)return;
 activeScenario=scenario;
 $('audioMsg').textContent=`New ${alert.disaster} alert detected. Starting the selected-language recording and siren.`;
 // Browser sound may require prior interaction/permission. The controls remain available as fallback.
 startSiren();
 playLanguage(lang,scenario).catch(()=>{$('audioMsg').textContent='Alert detected. Siren started; tap Play selected announcement if the browser blocks audio.'});
}
function speakSelected(){const lang=$('language').value;if(!activeScenario){$('audioMsg').textContent='First select one of the six disaster scenarios.';return}stopAnnouncement();return playLanguage(lang,activeScenario)}
async function speakAll(){if(!activeScenario){$('audioMsg').textContent='Select a disaster scenario first.';return}stopAnnouncement();const langs=['mr','ah','mal','hi','en'];$('audioMsg').textContent='Playing the five language announcements in sequence.';for(const l of langs){$('language').value=l;await playLanguage(l,activeScenario)}$('audioMsg').textContent='Multilingual announcement sequence completed.'}
function playExtra(){
 const lang=$('language').value;
 if(!recordedFiles[lang]){
   const normalText={hi:'सामान्य स्थिति है। कृपया शांत रहें और सुरक्षित रहें।',en:'Normal situation. Please stay calm and continue your routine safely.'};
   const u=new SpeechSynthesisUtterance(normalText[lang]||normalText.en);u.lang=lang==='hi'?'hi-IN':'en-IN';speechSynthesis.speak(u);return;
 }
 stopAnnouncement();playRecorded(lang,'extra');
}
$('voice').onclick=speakSelected;$('allVoices').onclick=speakAll;$('extraVoice').onclick=playExtra;
document.querySelectorAll('[data-s]').forEach(b=>b.onclick=async()=>{
 activeScenario=b.dataset.s==='normal'?null:b.dataset.s;stopAnnouncement();
 if(activeScenario){
   const titleMap={flood:'Flood',landslide:'Landslide',rain:'Heavy Rainfall',cyclone:'Cyclone',heatwave:'Heatwave',fire:'Forest Fire'};
   lastAutoAlertId='DEMO-'+b.dataset.s.toUpperCase();
   startSiren();
   playLanguage($('language').value,activeScenario);
 }else{
   lastAutoAlertId=null;
   stopSiren();
   $('audioMsg').textContent='Normal mode selected. Playing the normal / relaxation announcement.';
   playExtra();
 }
 try{await post('/api/scenario',{scenario:b.dataset.s});}
 catch(e){$('audioMsg').textContent='Could not select this scenario. Check that the Node.js server is running.'}
});
async function updateLinks(){const links={ethernet:$('linkEthernet').checked,mobile:$('linkMobile').checked,satellite:$('linkSatellite').checked,radio:$('linkRadio').checked};try{await post('/api/links',{links})}catch(e){$('audioMsg').textContent='Could not update simulated network status.'}}
['linkEthernet','linkMobile','linkSatellite','linkRadio'].forEach(id=>$(id).addEventListener('change',updateLinks));
function stopSiren(){if(sirenTimer)clearTimeout(sirenTimer);if(sirenInterval)clearInterval(sirenInterval);sirenTimer=sirenInterval=null;if(sirenGain&&sirenCtx){sirenGain.gain.setTargetAtTime(0,sirenCtx.currentTime,.06);setTimeout(()=>{try{sirenOsc?.stop()}catch(e){};sirenCtx?.close()},250)}sirenCtx=sirenOsc=sirenGain=null;$('siren').classList.remove('flash');$('sirenBtn').disabled=false;$('stopSiren').disabled=true;$('audioMsg').textContent='Siren stopped.'}
async function startSiren(){stopSiren();try{const AC=window.AudioContext||window.webkitAudioContext;sirenCtx=new AC();await sirenCtx.resume();sirenOsc=sirenCtx.createOscillator();sirenGain=sirenCtx.createGain();sirenOsc.type='sawtooth';sirenOsc.frequency.value=650;sirenGain.gain.value=.0001;sirenOsc.connect(sirenGain);sirenGain.connect(sirenCtx.destination);sirenOsc.start();sirenGain.gain.setTargetAtTime(.045,sirenCtx.currentTime,.04);let high=false;sirenInterval=setInterval(()=>{if(!sirenCtx||!sirenOsc)return;high=!high;sirenOsc.frequency.setTargetAtTime(high?950:620,sirenCtx.currentTime,.08)},650);$('siren').classList.add('flash');$('sirenBtn').disabled=true;$('stopSiren').disabled=false;$('audioMsg').textContent='Electronic siren sounding for up to 20 seconds. Press Stop Siren to stop earlier.';sirenTimer=setTimeout(stopSiren,20000)}catch(e){$('audioMsg').textContent='Audio could not start. Click again and check Mac volume/browser sound.';stopSiren()}}
$('sirenBtn').onclick=startSiren;$('stopSiren').onclick=stopSiren;
setInterval(refresh,2500);refresh();
