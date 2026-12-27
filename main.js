
(function(){
  var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // marquee
  var t=document.getElementById('track'),words=['Matcha.','Meow.','Moment.','Good matcha.','Better mood.','Good energy.'],h='';
  for(var k=0;k<2;k++)for(var i=0;i<words.length;i++)h+='<span>'+words[i]+'</span>';
  t.innerHTML=h+h;
  // menu
  var items=[
   ['Classic Ceremonial','Hot','Pure matcha, whisked smooth. Grassy, calm and the truest taste of the leaf.'],
   ['Iced Matcha Latte','Iced','Matcha and cold milk over ice. Easy, bright and the first order for most people.'],
   ['Vanilla Matcha Cloud','Sweet','A soft vanilla cream floated over matcha. Light, airy and just sweet enough.'],
   ['Strawberry Matcha Latte','Fruity','Fresh strawberry layered under matcha and milk. Pink meets green.'],
   ['Coconut Matcha Fusion','Creamy','Creamy coconut and matcha with a tropical finish.'],
   ['Honey Cinnamon Matcha','Warm','Warm honey and a pinch of cinnamon. Cozy in a cup.'],
   ['White Chocolate Matcha','Dessert','Silky white chocolate softens the earthy matcha. A dessert you can sip.']];
  var rows=document.getElementById('rows'),out='';
  items.forEach(function(it,i){
    out+='<div class="row" data-open="'+(i===0)+'"><button type="button" aria-expanded="'+(i===0)+'" aria-controls="b'+i+'"><span class="n">'+it[0]+'</span><span class="tag">'+it[1]+'</span><span class="plus"><svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 1v12M1 7h12"/></svg></span></button><div class="body" id="b'+i+'"><div><p>'+it[2]+'</p></div></div></div>';
  });
  rows.innerHTML=out;
  rows.addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b)return;
    var r=b.parentNode, open=r.getAttribute('data-open')!=='true';
    [].forEach.call(rows.children,function(x){x.setAttribute('data-open','false');x.firstChild.setAttribute('aria-expanded','false')});
    if(open){r.setAttribute('data-open','true');b.setAttribute('aria-expanded','true')}
  });

  // matcha pours from one section into the next (drips grow with scroll)
  var pours=[].map.call(document.querySelectorAll('.pour'),function(el,k){return{el:el,cv:el.firstElementChild,k:k,vis:false,w:0,dr:[]}});
  function mul(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  function layout(o){
    var w=o.el.clientWidth||window.innerWidth,dpr=Math.min(2,window.devicePixelRatio||1),r=mul(o.k*977+31);
    o.w=w;o.dpr=dpr;o.cv.width=Math.round(w*dpr);o.cv.height=Math.round(270*dpr);o.dr=[];
    var n=Math.max(5,Math.round(w/92));
    for(var i=0;i<n;i++){var base=(i+.5)/n*w;o.dr.push({x:base+(r()-.5)*(w/n)*.6,w:14+r()*18,L:34+r()*72,d:r()*.45,drop:r()>.45,ph:r()})}
  }
  function ease(x){x=x<0?0:x>1?1:x;return 1-Math.pow(1-x,3)}
  function draw(o,p,t){
    var c=o.cv.getContext('2d'),col=getComputedStyle(root).getPropertyValue(o.el.getAttribute('data-c')).trim()||'#3e4c1e',OFF=30;
    c.setTransform(o.dpr,0,0,o.dpr,0,0);c.clearRect(0,0,o.w,270);c.fillStyle=col;c.strokeStyle=col;c.lineCap='round';
    c.fillRect(-20,-10,o.w+40,OFF+14);
    o.dr.forEach(function(d){
      var g=ease((p-d.d)/(1-d.d)),len=d.L*g,wob=Math.sin(t*.0014+d.x*.05)*2.2*g;
      if(g<=0)return;
      c.lineWidth=d.w*(.55+.45*g);c.beginPath();c.moveTo(d.x,OFF);c.lineTo(d.x+wob,OFF+len);c.stroke();
      c.beginPath();c.arc(d.x+wob,OFF+len,d.w*.62*(.6+.4*g),0,6.2832);c.fill();
      if(d.drop&&p>.88&&!rm){
        var ph=((t*.00032+d.ph)%1),yy=OFF+len+ph*54,rr=d.w*.36*(1-Math.pow(ph,3));
        if(rr>.4){c.beginPath();c.arc(d.x+wob,yy,rr,0,6.2832);c.fill()}
      }
    });
  }
  function prog(o){var r=o.el.getBoundingClientRect(),vh=window.innerHeight;return Math.max(0,Math.min(1,(vh*.98-r.top)/(vh*.6)))}
  pours.forEach(layout);
  if('IntersectionObserver' in window){
    var pio=new IntersectionObserver(function(es){es.forEach(function(e){pours.forEach(function(o){if(o.el===e.target)o.vis=e.isIntersecting})})},{rootMargin:'300px 0px 300px 0px'});
    pours.forEach(function(o){pio.observe(o.el)});
  }else pours.forEach(function(o){o.vis=true});
  var cup=document.getElementById('lv');
  function cupUpdate(){
    var m=document.documentElement.scrollHeight-window.innerHeight,f=m>0?Math.min(1,Math.max(0,window.scrollY/m)):0;
    cup.style.transform='translateY('+(76-f*60).toFixed(1)+'px)';
  }
  document.getElementById('cupfill').addEventListener('click',function(){window.scrollTo({top:0,behavior:rm?'auto':'smooth'})});
  function tick(t){
    pours.forEach(function(o){if(o.vis)draw(o,rm?1:prog(o),t)});
    cupUpdate();
    if(!rm)requestAnimationFrame(tick);
  }
  if(rm){pours.forEach(function(o){draw(o,1,0)});cupUpdate();window.addEventListener('scroll',cupUpdate,{passive:true})}else requestAnimationFrame(tick);
  var rz=0;window.addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){pours.forEach(layout);if(rm)pours.forEach(function(o){draw(o,1,0)})},120)});
  document.getElementById('tog').addEventListener('click',function(){if(rm)setTimeout(function(){pours.forEach(function(o){draw(o,1,0)})},30)});
  // menu rows drop in one after another
  [].forEach.call(document.querySelectorAll('.row'),function(r,i){r.style.transitionDelay=(i*70)+'ms'});
  // theme toggle
  var root=document.documentElement;
  document.getElementById('tog').addEventListener('click',function(){
    var dark=root.getAttribute('data-theme')==='dark'||(root.getAttribute('data-theme')!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);
    root.setAttribute('data-theme',dark?'light':'dark');
  });
  // scroll reveal (only items below the fold are held until seen)
  if(!rm&&'IntersectionObserver' in window){
    var vh=window.innerHeight, io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.remove('pre');io.unobserve(e.target)}})},{threshold:.12});
    [].forEach.call(document.querySelectorAll('.reveal'),function(el){
      if(el.getBoundingClientRect().top>vh*.9){el.classList.add('pre');io.observe(el)}
    });
  }
  // gentle pointer parallax
  if(!rm){
    var els=[].slice.call(document.querySelectorAll('.parx')),raf=0,mx=0,my=0;
    window.addEventListener('pointermove',function(e){
      mx=e.clientX/window.innerWidth-.5;my=e.clientY/window.innerHeight-.5;
      if(!raf)raf=requestAnimationFrame(function(){raf=0;
        els.forEach(function(el){var d=+el.dataset.d||0;el.style.translate=(mx*d).toFixed(1)+'px '+(my*d).toFixed(1)+'px'})})
    },{passive:true});
  }
})();

/* ===== 3D scroll hero: arch window opens to full screen, scroll scrubs the video ===== */
(function(){
  var H=document.getElementById('h3d'); if(!H)return;
  var pin=H.firstElementChild,vid=document.getElementById('vid'),v=document.getElementById('hv'),
      capt=document.getElementById('capt'),capi=document.getElementById('capi'),capb=document.getElementById('capb'),
      cta=document.getElementById('capcta'),root=document.documentElement;
  var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STEPS=[[0,'A clean cup.'],[1,'Ice, first.'],[2,'Cold milk, poured slow.'],[4,'Matcha, whisked smooth.'],[5.7,'Then the green pour.'],[7,'A cloud of cream.'],[8.2,'A dusting of matcha.'],[9.3,'Your matcha moment.']];
  var vw,vh,mob,w0,h0,top0,dur=10,cur=0,tgt=0,p=0,e=0,step=-1,playing=false;
  function clamp(x,a,b){return x<a?a:x>b?b:x}
  function ease(x){x=clamp(x,0,1);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
  function metrics(){
    vw=window.innerWidth;vh=window.innerHeight;mob=vw<=860;
    if(mob){w0=Math.min(vw*.64,300);h0=Math.min(w0*1.3,vh*.4);top0=(vh-h0)/2+8}
    else{w0=Math.min(400,vw*.3);h0=Math.min(vh*.68,w0*1.4);top0=(vh-h0)/2+22}
    v.style.setProperty('--vs',mob?1.6:1.32);
  }
  function setClip(e){
    var l=(vw-w0)/2*(1-e),t=top0*(1-e),b=(vh-top0-h0)*(1-e),rt=(w0/2)*(1-e),rb=36*(1-e);
    vid.style.clipPath='inset('+t.toFixed(1)+'px '+l.toFixed(1)+'px '+b.toFixed(1)+'px '+l.toFixed(1)+'px round '+rt.toFixed(1)+'px '+rt.toFixed(1)+'px '+rb.toFixed(1)+'px '+rb.toFixed(1)+'px)';
    v.style.transform='scale('+(1+((mob?1.6:1.32)-1)*(1-e)).toFixed(3)+')';
  }
  function calc(){
    var r=H.getBoundingClientRect(),span=H.offsetHeight-vh;
    p=span>0?clamp(-r.top/span,0,1):0;
    e=ease(p/.3);
    var out=clamp(p/.2,0,1);
    pin.style.setProperty('--p',out.toFixed(3));
    pin.style.setProperty('--o',(1-clamp(p/.16,0,1)).toFixed(3));
    pin.style.setProperty('--e',e.toFixed(3));
    pin.style.setProperty('--ce',clamp((p-.26)/.08,0,1).toFixed(3));
    setClip(e);
    tgt=dur*clamp((p-.04)/.9,0,1);
    cta.classList.toggle('on',p>.93);
  }
  function caption(t){
    var s=0;for(var i=0;i<STEPS.length;i++)if(t>=STEPS[i][0]-.001)s=i;
    if(s!==step){step=s;capt.textContent=STEPS[s][1];capi.textContent=('0'+(s+1)).slice(-2);
      capt.classList.remove('sw');void capt.offsetWidth;capt.classList.add('sw')}
    capb.style.width=(clamp(t/dur,0,1)*100).toFixed(1)+'%';
  }
  function frame(){
    if(!rm){
      if(p<.004){
        if(!playing&&v.paused){var pr=v.play();if(pr&&pr.catch)pr.catch(function(){});playing=true}
        cur=v.currentTime||0;
      }else{
        if(playing||!v.paused){v.pause();playing=false}
        cur+=(tgt-cur)*.16;
        if(Math.abs(tgt-cur)<.003)cur=tgt;
        if(Math.abs((v.currentTime||0)-cur)>.012)try{v.currentTime=cur}catch(_){}
        caption(cur);
      }
    }
    requestAnimationFrame(frame);
  }
  v.addEventListener('loadedmetadata',function(){if(v.duration)dur=v.duration});
  window.addEventListener('scroll',calc,{passive:true});
  window.addEventListener('resize',function(){metrics();calc()});
  metrics();calc();
  if(rm){v.play&&v.play().catch(function(){});setClip(1);vid.style.clipPath='none';v.style.transform='none';pin.style.setProperty('--o',1)}
  else requestAnimationFrame(frame);
  // restart the loop when the tab is shown again at the top
  document.addEventListener('visibilitychange',function(){playing=false});
})();

/* ===== scroll-driven 3D entrances for later sections ===== */
(function(){
  var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches; if(rm)return;
  var els=[].slice.call(document.querySelectorAll('[data-3d]')),ticking=false;
  function clamp(x){return x<0?0:x>1?1:x}
  function upd(){
    ticking=false;var vh=window.innerHeight;
    els.forEach(function(el){
      var r=el.getBoundingClientRect(),q=clamp((vh*1.0-r.top)/(vh*.75)),k=1-(1-q)*(1-q)*(1-q),kind=el.getAttribute('data-3d');
      if(kind==='tilt')el.style.transform='perspective(1300px) rotateX('+((1-k)*22).toFixed(2)+'deg) translateY('+((1-k)*70).toFixed(1)+'px) scale('+(.9+.1*k).toFixed(3)+')';
      else if(kind==='flip')el.style.transform='perspective(1000px) rotateY('+((1-k)*-70).toFixed(2)+'deg) translateY('+((1-k)*40).toFixed(1)+'px)';
      else if(kind==='swing')el.style.transform='perspective(1300px) rotateY('+((1-k)*26).toFixed(2)+'deg) translateX('+((1-k)*60).toFixed(1)+'px)';
      el.style.opacity=(.15+.85*clamp(q*1.6)).toFixed(3);
    });
  }
  function on(){if(!ticking){ticking=true;requestAnimationFrame(upd)}}
  window.addEventListener('scroll',on,{passive:true});window.addEventListener('resize',on);upd();
})();

/* ===== reveal fallback: clipped headings never intersect, so release held items by scroll position ===== */
(function(){
  var ticking=false;
  function chk(){ticking=false;var vh=window.innerHeight;[].forEach.call(document.querySelectorAll('.pre'),function(el){if(el.getBoundingClientRect().top<vh*.86)el.classList.remove('pre')})}
  function on(){if(!ticking){ticking=true;requestAnimationFrame(chk)}}
  window.addEventListener('scroll',on,{passive:true});window.addEventListener('resize',on);
})();
