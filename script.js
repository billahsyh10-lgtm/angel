/* ===== UBAH BAGIAN INI ===== */
const CONFIG = {
  lagu: "",   // contoh: "lagu-kita.mp3" (kosong = melodi kotak musik bawaan)
  surat: `Sayangku,

Aku mungkin nggak selalu pandai bilang apa yang aku rasakan. Jadi aku tulis di sini, pelan-pelan.

Sejak ada kamu, hari yang biasa jadi punya cerita. Aku suka caramu tertawa, caramu peduli, bahkan caramu ngambek sebentar lalu senyum lagi.

Terima kasih sudah bertahan, mendengarkan, dan memilih aku. Aku nggak janji selalu sempurna, tapi aku janji akan terus belajar mencintaimu dengan lebih baik.

Kamu rumahku.

Dengan seluruh hatiku,
aku ❤️`,
  // foto: isi dengan nama file atau data URL, mis. "foto1.jpg"
  kenangan: [
    {foto:"", ikon:"🌷", judul:"Awal cerita kita", rahasia:"Waktu itu aku pura-pura santai. Padahal deg-degan."},
    {foto:"", ikon:"☕", judul:"Ngobrol sampai lupa waktu", rahasia:"Sama kamu, satu jam rasanya lima menit."},
    {foto:"", ikon:"🌅", judul:"Langit sore dan kamu", rahasia:"Pemandangannya bagus, tapi aku lebih sering lihat kamu."},
    {foto:"", ikon:"🧸", judul:"Hari-hari receh favoritku", rahasia:"Jangan berubah ya. Recehmu bikin aku bahagia."}
  ],
  alasan: [
    ["😊","Senyummu bisa memperbaiki hariku yang berantakan."],
    ["👂","Kamu mendengarkan, bahkan saat ceritaku muter-muter."],
    ["🤍","Hatimu tulus dan hangat ke orang lain."],
    ["🌱","Bersamamu aku ingin jadi versi diriku yang lebih baik."],
    ["😂","Kita bisa tertawa karena hal yang cuma kita yang paham."],
    ["🏡","Di dekatmu, rasanya seperti pulang."]
  ]
};
/* =========================== */
const $=id=>document.getElementById(id);
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
function drop(chars,n){
  if(calm)return;
  for(let i=0;i<n;i++){
    const e=document.createElement("span");
    e.className="fall";
    const c=chars[Math.random()*chars.length|0];
    e.textContent=c;
    e.style.cssText=`left:${Math.random()*96}%;font-size:${12+Math.random()*18}px;color:${["#e0496a","#f48ca5","#ffb3c4","#f2b84b"][i%4]};animation-duration:${4+Math.random()*4}s;animation-delay:${Math.random()*(n>20?1.5:.5)}s;--x:${Math.random()*120-60}px;--r:${Math.random()*540-270}deg`;
    e.onanimationend=()=>e.remove();
    document.body.append(e);
  }
}
let rain=setInterval(()=>{if(!document.hidden)drop(["♥"],1)},450);

CONFIG.kenangan.forEach((m,i)=>{
  const b=document.createElement("button");
  b.className="pola";
  b.style.setProperty("--t",(i%2?3:-3)+"deg");
  b.setAttribute("aria-pressed","false");
  b.innerHTML=`<span class="in"><span class="face"><span class="pic" style="--c:${["#ffd5de","#ffe6d6","#f3ddf0","#ffdfe8"][i%4]};margin:0">${m.foto?"":m.ikon}</span><span>${m.judul}</span></span><span class="face back"><span>${m.rahasia}</span></span></span>`;
  if(m.foto)b.querySelector(".pic").style.backgroundImage=`url("${m.foto}")`;
  b.onclick=()=>b.setAttribute("aria-pressed",b.classList.toggle("flip"));
  $("wall").append(b);
});
CONFIG.alasan.forEach(([ikon,teks])=>{
  $("cards").insertAdjacentHTML("beforeend",`<div class="card"><b>${ikon}</b>${teks}</div>`);
});

let typing,started=false;
const text=[...CONFIG.surat];
function type(){
  if(started)return; started=true;
  let i=0;
  if(calm){$("letter").textContent=CONFIG.surat;return}
  typing=setInterval(()=>{
    $("letter").textContent+=text[i++];
    if(i>=text.length)clearInterval(typing);
  },38);
}
$("skip").onclick=()=>{started=true;clearInterval(typing);$("letter").textContent=CONFIG.surat};

let queue=0;
function watch(){
  const see=new IntersectionObserver(list=>list.forEach(x=>{
    if(!x.isIntersecting)return;
    see.unobserve(x.target);
    if(x.target.id==="letter")return type();
    if(x.target.id==="end"){drop(["♥","■","●","▲"],70);return}
    setTimeout(()=>{x.target.classList.add("on");queue--},queue++*220);
  }),{threshold:.25});
  [$("letter"),$("end"),...document.querySelectorAll(".card")].forEach(e=>see.observe(e));
}

/* Musik: melodi asli, dibuat langsung oleh browser */
let ctx,loop,playing=false,step=0;
const song=CONFIG.lagu?new Audio(CONFIG.lagu):null;
if(song)song.loop=true;
const notes=[523,659,784,988,880,784,659,0,440,523,659,880,784,659,523,0,349,440,523,698,659,523,440,0,392,494,587,784,698,587,494,0];
function tone(f,d,v){
  if(!f)return;
  const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
  o.frequency.value=f;
  g.gain.setValueAtTime(v,t);
  g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g).connect(ctx.destination);
  o.start(t);o.stop(t+d);
}
function tick(){
  if(step%8===0)tone([262,220,175,196][step/8|0],2.6,.08);
  tone(notes[step],1.2,.1);
  step=(step+1)%notes.length;
}
function setMusic(on){
  playing=on;
  clearInterval(loop);
  if(song){on?song.play().catch(()=>setMusic(false)):song.pause()}
  else if(on){
    ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
    ctx.resume();tick();loop=setInterval(tick,360);
  }
  $("music").classList.toggle("playing",on);
  $("play").textContent=on?"⏸ Jeda musik":"▶ Putar musik";
  $("fab").textContent=on?"⏸":"♫";
}
$("play").onclick=$("fab").onclick=()=>setMusic(!playing);

$("go").onclick=()=>{
  $("open").style.display="none";
  $("story").style.display="block";
  $("fab").style.display="block";
  scrollTo(0,0);
  drop(["♥","✿"],40);
  setMusic(true);
  watch();
};
let dodge=0;
$("love").onclick=()=>{$("love").hidden=true;$("choices").hidden=false;drop(["♥"],25)};
$("no").onclick=()=>{
  dodge++;
  $("no").style.transform=`translate(${dodge%2?60:-60}px,${dodge%3*18-18}px) scale(${Math.max(.6,1-dodge*.08)})`;
  $("yes").style.transform=`scale(${Math.min(1.35,1+dodge*.07)})`;
  $("answer").textContent=["Eh, salah pencet ya? 🥺","Coba pikir lagi…","Tombolnya aja nggak mau kamu pilih itu.","Yang merah lebih lucu, lho."][Math.min(dodge-1,3)];
};
$("yes").onclick=()=>{
  $("choices").hidden=true;
  $("answer").textContent="Aku tahu! 🥰 Dan aku mencintaimu lebih dari yang bisa ditulis di halaman ini. Sekarang kamu berhak menagih satu pelukan panjang, berlaku seumur hidup.";
  drop(["♥","💗","✿"],70);
};
$("party").onclick=()=>drop(["♥","■","●","▲"],80);
$("again").onclick=()=>location.reload();