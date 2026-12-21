/* Pixel Santa with the full lore team: Rudolph up front (red nose), then Dasher & Dancer, Prancer & Vixen,
   Comet & Cupid, Donner & Blitzen, then the sleigh. Flies over the slideshow with a small "brain":
   wanders to waypoints, steers around the middle of the slide (where text usually is), bounces off the edges
   with a little bump and sparkle burst, and now and then does a loop-the-loop or stops to hover.
   Christmas only: SANTA_FROM through SANTA_UNTIL (last day). ?santa=1 forces on, ?santa=0 off. */
(function(){
  var SANTA_FROM='2026-12-21', SANTA_UNTIL='2027-01-03';
  var q=location.search, d=new Date(), t=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
  if(/santa=0/.test(q))return; if(!/santa=1/.test(q)&&(t<SANTA_FROM||t>SANTA_UNTIL))return;
  /* reindeer facing right, with antlers (A) */
  var DEER=['.........A.A','..........A.','.........BB.','........BBB.','.......BBBB.','BBBBBBBBBB..','BBBBBBBBB...','.B.B..B.B...','.B.B..B.B...'];
  var SAN=['......WW........','.....RRRR.......','.....FFFF.......','....WWWWWW......','...RRRRRRRR.GGG.','R..RRRRRRRRGGGG.','RRRRRRRRRRRRRRRR','RRRRRRRRRRRRRRRR','.RRRRRRRRRRRRRR.','..Y.........Y...','YYYYYYYYYYYYYYYY'];
  var CM={B:'#c08a5a',D:'#8a5f3c',A:'#e8d7b0',R:'#e63946',W:'#ffffff',F:'#f2c9a0',G:'#2ecc71',Y:'#ffd23f'};
  function spr(rows,ox,oy,o){o=o||{};var g='';rows.forEach(function(r,j){for(var i=0;i<r.length;i++){var c=r[i];if(c==='.')continue;
    var col=CM[c];if(o.dark&&c==='B')col=CM.D;if(o.nose&&j===4&&i===10)col='#ff2b2b';
    g+='<rect x="'+(ox+i*4)+'" y="'+(oy+j*4)+'" width="4" height="4" fill="'+col+'"/>';}});return g;}
  /* build the team: sleigh at x=0, 4 pairs, Rudolph in front; each pair = back deer (darker, offset up) + front deer */
  var team='', x0=64, gap=52, k, rein='';
  for(k=0;k<4;k++){var px=x0+40+k*gap; team+=spr(DEER,px+6,0,{dark:1})+spr(DEER,px,8);}
  var rx=x0+40+4*gap; team+=spr(DEER,rx,6,{nose:1});
  rein='<rect x="'+x0+'" y="26" width="'+(rx+44-x0)+'" height="2" fill="#ffd23f"/>';
  var SW=rx+48, SH=44, S=0.72;   /* ~370x44 sprite, drawn about 266x32 on a 1440 wide slide */
  var W=1440,H=810, BW=SW*S, BH=SH*S;
  var ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('preserveAspectRatio','xMidYMid slice');
  svg.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:8';
  svg.innerHTML='<defs>'+
    '<radialGradient id="rn"><stop offset="0" stop-color="#ff4040" stop-opacity=".9"/><stop offset="1" stop-color="#ff4040" stop-opacity="0"/></radialGradient></defs>'+
    '<g id="trail"></g><g id="santa"><g id="flip">'+rein+spr(SAN,0,0)+team+
    '<circle id="glow" cx="'+(rx+42)+'" cy="'+(6+4*4+2)+'" r="9" fill="url(#rn)"/></g></g>';
  document.body.appendChild(svg);
  var G=document.getElementById('santa'), FL=document.getElementById('flip'), TR=document.getElementById('trail'), GL=document.getElementById('glow'), PR=TR.querySelectorAll('rect');
  function rnd(a,b){return a+Math.random()*(b-a);}
  /* "obstacles": the middle of the slide where headlines sit; he steers around it */
  var AV={x:W/2,y:H*0.55,rx:W*0.30,ry:H*0.22};
  var p={x:-BW,y:rnd(60,200)}, v={x:60,y:0}, wp=null, mode='cruise', mt=0, face=1, last=0, sp=0, parts=[], bump=0, loopA=0, loopC=null;
  function newWp(){ /* pick waypoints in the top or bottom band, rarely the sides */
    var top=Math.random()<0.6; wp={x:rnd(80,W-BW-80),y:top?rnd(40,H*0.28):rnd(H*0.78,H-BH-30)}; }
  newWp();
  function burst(x,y){for(var i=0;i<10;i++)parts.push({x:x,y:y,vx:rnd(-60,60),vy:rnd(-60,40),a:1});}
  function step(now){
    var dt=Math.min(0.05,last?(now-last)/1000:0);last=now; mt-=dt;
    var ax=0,ay=0, speed=mode==='hover'?0:85;
    if(mode==='cruise'){
      var dx=wp.x-p.x,dy=wp.y-p.y,dd=Math.hypot(dx,dy)||1; ax+=dx/dd*120; ay+=dy/dd*120;
      if(dd<40){ newWp(); var r=Math.random(); if(r<0.15){mode='loop';loopA=0;loopC={x:p.x,y:p.y-60};} else if(r<0.3){mode='hover';mt=rnd(2,4);} }
      /* avoid the headline zone: push away from the ellipse */
      var ex=(p.x+BW/2-AV.x)/AV.rx, ey=(p.y+BH/2-AV.y)/AV.ry, e=ex*ex+ey*ey;
      if(e<1.6){var f=(1.6-e)*260; ax+=ex*f; ay+=ey*f*1.6;}
      v.x+=ax*dt; v.y+=ay*dt; var m=Math.hypot(v.x,v.y)||1; if(m>speed){v.x*=speed/m;v.y*=speed/m;}
      p.x+=v.x*dt; p.y+=v.y*dt;
    } else if(mode==='loop'){
      loopA+=dt*2.4; var R=55; p.x=loopC.x+Math.sin(loopA)*R*face; p.y=loopC.y+Math.cos(loopA)*R; v.x=Math.cos(loopA)*R*face; v.y=-Math.sin(loopA)*R;
      if(loopA>=Math.PI*2){mode='cruise';v.x=face*70;v.y=0;}
    } else if(mode==='hover'){ v.x*=0.9; v.y*=0.9; if(mt<=0)mode='cruise'; }
    /* bounce off the edges of the slide */
    if(p.x<4&&v.x<0&&p.x>-BW*0.5){v.x=-v.x*0.9;p.x=4;bump=1;burst(p.x,p.y+BH/2);newWp();}
    if(p.x>W-BW-4&&v.x>0){v.x=-v.x*0.9;p.x=W-BW-4;bump=1;burst(p.x+BW,p.y+BH/2);newWp();}
    if(p.y<6&&v.y<0){v.y=-v.y;p.y=6;bump=1;burst(p.x+BW/2,p.y);}
    if(p.y>H-BH-6&&v.y>0){v.y=-v.y;p.y=H-BH-6;bump=1;burst(p.x+BW/2,p.y+BH);}
    if(mode!=='loop'&&Math.abs(v.x)>8)face=v.x>0?1:-1;
    bump=Math.max(0,bump-dt*3);
    var bob=Math.sin(now/260)*2.2, tilt=mode==='loop'?0:Math.max(-10,Math.min(10,Math.atan2(v.y,Math.abs(v.x)+1)*30))*face, sq=1-bump*0.12;
    G.setAttribute('transform','translate('+p.x.toFixed(1)+' '+(p.y+bob).toFixed(1)+') rotate('+tilt.toFixed(1)+' '+(BW/2)+' '+(BH/2)+') scale('+(S*sq).toFixed(3)+' '+(S*(2-sq)).toFixed(3)+')');
    FL.setAttribute('transform',face>0?'':'translate('+SW+' 0) scale(-1 1)');
    GL.setAttribute('opacity',(0.55+0.45*Math.sin(now/300)).toFixed(2));
    sp+=dt; if(sp>0.12){sp=0;parts.push({x:p.x+(face>0?4:BW-4),y:p.y+BH-6+rnd(-3,3),vx:0,vy:8,a:0.9});}
    parts=parts.filter(function(o){o.a-=dt*0.9;o.x+=o.vx*dt;o.y+=o.vy*dt;return o.a>0;}); if(parts.length>40)parts=parts.slice(-40);
    for(var i=0;i<PR.length;i++){var o=parts[i],r=PR[i]; if(o){r.setAttribute('x',o.x|0);r.setAttribute('y',o.y|0);r.setAttribute('opacity',o.a.toFixed(2));} else if(r._on!==0){r.setAttribute('opacity','0');} r._on=o?1:0;}
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
})();
