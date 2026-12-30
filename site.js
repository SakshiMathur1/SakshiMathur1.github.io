(function(){
var d=document,all=function(q,r){return [].slice.call((r||d).querySelectorAll(q))},root=d.documentElement;
var still=matchMedia('(prefers-reduced-motion:reduce)').matches;
root.classList.add('js');
// phone menu
var menu=d.querySelector('.menu'),nav=d.getElementById('nav');menu.hidden=false;
function open(on){menu.setAttribute('aria-expanded',on);nav.classList.toggle('open',on)}
menu.addEventListener('click',function(){open(menu.getAttribute('aria-expanded')!='true')});
nav.addEventListener('click',function(){open(false)});
d.addEventListener('keydown',function(ev){if(ev.key=='Escape'&&nav.classList.contains('open')){open(false);menu.focus()}});
// copy-link buttons
all('.copy').forEach(function(b){
  var say=b.parentNode.querySelector('[role=status]'),url=b.dataset.url;b.hidden=false;
  b.addEventListener('click',function(){
    (navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(function(){say.textContent='Copied. Paste it anywhere.'},function(){say.textContent='Copy this address: '+url});
  });
});
// contact form: sends without leaving the page
all('.form').forEach(function(f){
  var say=f.querySelector('[role=status]'),b=f.querySelector('button'),url=f.getAttribute('action');
  f.addEventListener('submit',function(ev){ev.preventDefault();
    if(!url){say.textContent='This is a test form. Nothing was sent.';return}
    b.disabled=true;say.textContent='Sending...';
    fetch(url,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}}).then(function(r){if(!r.ok)throw 0;f.reset();say.textContent='Thank you. Your message is on its way.'})
    .catch(function(){say.textContent='That did not send. Please try again, or message me on LinkedIn.'}).then(function(){b.disabled=false});
  });
});
// menu highlight on the home page
var spots=all('.home nav a').map(function(a){return [a,d.getElementById(a.getAttribute('href').slice(1))]}).filter(function(x){return x[1]});
// the hero photo and backdrop move at different speeds
var sky=d.querySelector('.hero .sky'),me=d.querySelector('.hero .me'),busy=0;
function run(){busy=0;
  var y=scrollY,now=null;root.classList.toggle('down',y>40);
  spots.forEach(function(x){if(x[1].getBoundingClientRect().top<innerHeight*.4)now=x[0]});
  spots.forEach(function(x){if(x[0]==now)x[0].setAttribute('aria-current','true');else x[0].removeAttribute('aria-current')});
  if(sky&&!still&&y<innerHeight*1.2){sky.style.transform='translateY('+y*.35+'px)';me.style.transform='translate(-50%,'+y*.12+'px)'}
}
function soon(){if(!busy){busy=1;requestAnimationFrame(run)}}
addEventListener('scroll',soon,{passive:true});addEventListener('resize',soon);run();
// hero headlines change every 4 seconds; they wait under the mouse or keyboard, and stop once a visitor picks one
var hero=d.querySelector('.hero'),dots=all('.hero .dots input'),hold=0,auto;
if(dots.length>1&&!still){
  auto=setInterval(function(){
    if(hold||d.hidden||scrollY>innerHeight*.6||hero.querySelector(':focus-visible'))return;
    var i=dots.findIndex(function(x){return x.checked});dots[(i+1)%dots.length].checked=true;
  },4000);
  all('.hero .btn,.hero .dots').forEach(function(x){x.addEventListener('mouseenter',function(){hold=1});x.addEventListener('mouseleave',function(){hold=0})});
  dots.forEach(function(x){x.addEventListener('change',function(){clearInterval(auto)})});
}
// LinkedIn posts: Back and Next, plus one slow step every 5 seconds until a visitor takes over
var track=d.querySelector('.track');
if(track){
  var seen=0,over=0,roll,goal=0,last=0,step=function(n){
    var wide=track.children[1].offsetLeft-track.children[0].offsetLeft,end=Math.ceil((track.scrollWidth-track.clientWidth)/wide-.05),now=Date.now();
    if(now-last>900)goal=Math.round(track.scrollLeft/wide+(track.scrollLeft>track.scrollWidth-track.clientWidth-4?.49:0));last=now;goal+=n;if(goal>end)goal=0;if(goal<0)goal=end;
    track.scrollTo({left:goal*wide,behavior:still?'auto':'smooth'});
  },stop=function(){clearInterval(roll)};
  all('.step').forEach(function(b){b.hidden=false;b.addEventListener('click',function(){stop();step(+b.dataset.step)})});
  ['pointerdown','wheel','touchstart','focusin'].forEach(function(t){track.addEventListener(t,stop,{passive:true})});
  track.addEventListener('mouseenter',function(){over=1});track.addEventListener('mouseleave',function(){over=0});
  if(!still&&'IntersectionObserver' in window){
    new IntersectionObserver(function(l){seen=l[l.length-1].isIntersecting},{threshold:.5}).observe(track);
    roll=setInterval(function(){if(seen&&!over&&!d.hidden)step(1)},5000);
  }
}
// sections rise in, and the numbers count up, once
if(still||!('IntersectionObserver' in window))return;
var io=new IntersectionObserver(function(list){list.forEach(function(x){if(!x.isIntersecting)return;io.unobserve(x.target);x.target.classList.remove('wait');
  all('[data-n]',x.target).forEach(function(b){var end=b.textContent,n=+b.dataset.n,t0=performance.now();(function tick(t){var k=Math.min(1,(t-t0)/1100);b.textContent=k<1?Math.round(n*Math.max(0,k)):end;if(k<1)requestAnimationFrame(tick)})(t0)});
})},{threshold:.12});
all('.head,.skills,.counts,.do,.show,.home .jobs,.home .grid,.card').forEach(function(x){if(x.getBoundingClientRect().top>innerHeight){x.classList.add('wait');io.observe(x)}});
})();
