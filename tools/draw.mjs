// Station weiwei. No packages, remote images, script tags or external fonts.
// node tools/draw.mjs   /   node tools/draw.mjs --refresh (with GitHub CLI)
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
let ids = JSON.parse(readFileSync('tools/pulls.json','utf8'));
if(process.argv.includes('--refresh')) {
  const q='repo:apache/shenyu is:pr is:merged author:weixiaobing1';
  const batches=JSON.parse(execFileSync('gh',['api','--paginate','--slurp',
    '/search/issues?q='+encodeURIComponent(q)+'&per_page=100&sort=created&order=desc'],
    {encoding:'utf8',maxBuffer:32*1024*1024}));
  const list=batches.flatMap(b=>b.items.map(p=>({number:p.number,at:p.pull_request?.merged_at}))).sort((a,b)=>String(a.at).localeCompare(String(b.at))||a.number-b.number);
  if(!list.length || batches.some(b=>b.incomplete_results) ||
     new Set(list.map(p=>p.number)).size!==Math.min(1000,batches[0].total_count) ||
     list.some(p=>!p.at||!Number.isSafeInteger(p.number))) throw Error('Incomplete PR response');
  ids=Array.from(new Set([...ids,...list.map(p=>p.number)]));
  writeFileSync('tools/pulls.json',JSON.stringify(ids)+'\n');
}
if(new Set(ids).size!==ids.length || !ids.every(n=>Number.isSafeInteger(n)&&n>0)) throw Error('Bad PR number');
const W=560, H=216;
function dice(seed) {
  return (a,b)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return a+Math.floor((b-a+1)*seed/4294967296)};
}
const num=Math.round;
const color=c=>c[0]==='@'?'url(#'+c.slice(1)+')':'#'+c;
const path=(c,d,a='')=>`<path fill="${color(c)}" d="${d}"${a}/>`;
const box=(x,y,w,h,c,a='')=>path(c,`M${x} ${y}h${w}v${h}h-${w}z`,a);
const dot=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h-${w}z`;
const group=(s,a='')=>`<g ${a}>${s}</g>`;
const op=(s,o)=>group(s,'opacity="'+o+'"');
const at=(x,y,s)=>group(s,`transform="translate(${x},${y})"`);
const ellipse=(x,y,w,h,c,a='')=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${color(c)}" ${a}/>`;
const glow=(x,y,r,c='warm',v=1)=>ellipse(x,y,r,r,'@'+c,`opacity="${v}" shape-rendering="auto"`);
const use=(name,x=0,y=0,attr='')=>`<use x="${x}" y="${y}" xlink:href="#${name}" ${attr}/>`;
function gradient(n,s,radial=false) {
  const tag=radial?'radialGradient':'linearGradient';
  return '<'+tag+' id="'+n+'"'+(radial?'':' x2="0" y2="1"')+'>'+
    s.map(([p,c,o=1])=>`<stop offset="${p}%" stop-color="#${c}" stop-opacity="${o}"/>`).join('')+'</'+tag+'>';
}
function line(x,y,X,Y,c,width=1) {
  return `<path fill="none" stroke="#${c}" stroke-width="${width}" d="M${x} ${y}L${X} ${Y}"/>`;
}
function paint(night, moving) {
 const pick=(a,b)=>night?a:b;
 const rand=dice(7201);
 let defs='',scene='';
 const ink=pick('111633','272942'),navy=pick('19234a','343e5a'),deep=pick('222e5d','446191');
 const snow=pick('c7e3ff','fffdf0'),drift=pick('8db5eb','dfedff'),frost=pick('6383c6','b7d4f8'),shade=pick('3e5597','8da8dc');
 const trim=pick('ffcd8b','ffe6b6'),window=pick('ffae55','ffc265');
 defs+=gradient('sky',night?[[0,'070f32'],[32,'1e3073'],[61,'51509b'],[83,'cc789a'],[100,'ffc598']]:
   [[0,'476abe'],[29,'839ddd'],[56,'daadd1'],[81,'ffb99c'],[100,'ffe2ab']]);
 defs+=gradient('warm',[[0,'fff7bd',.94],[18,'ffc058',.59],[52,'ff923c',.23],[100,'ff832c',0]],true);
 defs+=gradient('halo',[[0,'ffffff',.98],[19,'b6e8ff',.68],[49,'92c7ff',.18],[100,'6fbcff',0]],true);
 defs+=gradient('skyglow',[[0,'fee9ba',.94],[49,'ffac85',.4],[100,'ff9ca8',0]],true);
 defs+=gradient('glass',[[0,'e4733e'],[24,'ffb84c'],[68,'ffe397'],[100,'ffad55']]);
 defs+=gradient('bank',[[0,snow],[45,drift],[100,frost]]);
 defs+=gradient('smoke',[[0,'ffffff',0],[100,'d4ddfe',.79]]);
 scene+=box(0,0,W,111,'@sky')+ellipse(325,101,228,51,'@skyglow','opacity=".76"');
 // Distant cloud bands, painted as broken horizontal runs.
 for(const [x,y,span] of [[32,43,71],[495,54,82],[104,68,120],[250,80,73],[435,74,86],[367,88,168],[195,92,159]]) {
   let bank='',edge='';
   for(let j=0;j<24;j++){
    const dx=rand(-span,span),dy=rand(-6,3)+Math.floor(Math.abs(dx)/16);
    const len=rand(5,35);
    bank+=dot(x+dx,y+dy,len,rand(1,3)); if(dy>1)edge+=dot(x+dx,y+dy+3,len+rand(-3,9),1);
   }
   scene+=op(path(pick('485197','fff4f0'),bank),y<60?.21:.42)+op(path(pick('ed91ac','ffedd1'),edge),.45);
 }
 // The moon changes with the sky, while the stars keep their positions.
 const mx=436,my=31;
 scene+=glow(mx,my,39,night?'halo':'skyglow',.62);
 let disc='';
 for(let j=-10;j<=10;j++){let r=num(Math.sqrt(106-j*j));disc+=dot(mx-r,my+j,r*2+1,1)}
 scene+=path(pick('fff4cd','fff6d6'),disc);
 if(night)scene+=op(path('e4c9bb','M429 30h3v3h-3zM433 34h3v2h-3zM435 27h3v2h-3zM438 37h4v1h-4z'),.45);
 // A persistent mapping from each merged PR to one star. The double W is anchored.
 const sky=[[204,19],[222,49],[239,26],[257,47],[278,14],[297,45],[313,25],[330,45],[350,15],
 [42,17],[87,32],[115,12],[137,50],[164,29],[183,57],[198,66],[233,10],[255,64],
 [302,62],[342,68],[368,33],[394,11],[403,57],[457,48],[475,17],[507,29],[533,10],
 [57,55],[11,30],[137,20],[384,67],[318,8],[71,8],[174,9]];
 const place=dice(1888);
 while(sky.length<ids.length){
   let x,y,tries=0;
   do{x=place(9,551);y=place(6,61);tries++}
   while((Math.hypot(mx-x,my-y)<18||(x>99&&x<123&&y>38)||(x>=44&&x<106&&y>53)||sky.some(([a,b])=>Math.hypot(a-x,b-y)<(tries>80?3:8)))&&tries<500);
   sky.push([x,y]);
 }
 const constellation='M'+sky.slice(0,9).map(p=>p.join(' ')).join('L');
 scene+=`<path d="${constellation}" fill="none" stroke="#${pick('98ccff','eef4ff')}" stroke-width="3.2" opacity=".15" shape-rendering="geometricPrecision"/><path d="${constellation}" fill="none" stroke="#${pick('bfddff','fffbde')}" stroke-width=".9" opacity=".92" shape-rendering="geometricPrecision"/>`;
 let stars='';
 for(const [i,id] of ids.entries()){
   const [x,y]=sky[i],bright=(i<9),large=i===4,other=id%4===0;
   const r=bright?(large?5:3):other?2:1;
   const flare=bright||other;
   const c=large?'ffe7a1':(i%4===1?'fff0bc':'f1fbff');
   stars+=group(glow(x,y,large?13:bright?8:other?4:2,large?'warm':'halo',bright?.9:.64)+
    (flare?box(x-r,y,2*r+1,1,c)+box(x,y-r+0,1,r*2+1,c):box(x,y,1,1,c))+
    (bright?box(x-1,y-1,3,3,c):'')+(large?box(x-1,y-2,3,5,'fffbdd')+box(x-2,y-1,5,3,'fffef0'):''),
    `id="pr-${id}" class="twinkle t${i%5}"`);
 }
 scene+=group(stars,'id="shenYu"');
 // Snowfields on three mountain ridges, with broken facets along each crest.
 function ridge(points,base,colorA,colorB,sun,shadow,scale){
  let shape='',ice='',cold='',rough='';
  const R=dice(150+scale); let dx=0;
  for(let k=1;k<points.length;k++){
   const [x,y]=points[k-1],[u,v]=points[k];
   for(let i=x;i<u;i+=2){
    const frac=(i-x)/(u-x);
    dx=Math.max(-2,Math.min(2,dx+R(-1,1)));
    const top=num(y+(v-y)*frac)+dx,high=v<y?frac:1-frac;
    const h=Math.max(0,num(scale*(high*.67+.16*Math.sin(i*.31)+R(-1,1)*.06)));
    if(top>=base) continue;
    const d=dot(i,top,2,base-top);
    if(v<y)shape+=d;else rough+=d;
    if(h>0 && high>.16){
      const cap=dot(i,top,2,h);
      if(v<y)ice+=cap;else cold+=cap;
      if(R(0,5)===1){
        const way=v<y?-1:1;
        cold+=dot(i,top+h,2,3)+dot(i+way*2,top+h+2,2,3)+dot(i+way*4,top+h+4,2,2);
      }
    }
   }
  }
  return path(colorA,shape)+path(colorB,rough)+path(sun,ice)+path(shadow,cold);
 }
 scene+=ridge([[0,88],[68,56],[110,88],[162,61],[187,80],[202,73],[251,99],[304,80],[333,94],[386,58],[422,83],[468,66],[510,91],[546,53],[560,75]],129,
 pick('545790','aca1c7'),pick('424c8b','848cbe'),pick('d1a7c4','ffead6'),pick('977eac','c4c7e7'),21);
 scene+=ridge([[0,90],[38,73],[74,94],[97,77],[151,108],[182,88],[229,112],[275,98],[332,107],[389,86],[414,95],[448,74],[503,105],[560,73]],128,
 pick('334685','7886b6'),pick('263972','667caf'),pick('7f7fba','ffdedb'),pick('565d9c','a4aed6'),12);
 // Fir trees are reusable sprites. Each row widens as it approaches the snow.
 function fir(h,stem,green,side,light,tint){
  let s=box(-1,-h+2,2,h,stem),l='',r='',b='',f='';
  const n=Math.max(3,num(h/9)),R=dice(130+h);
  for(let i=0;i<n;i++){
   const top=-h+num(i*(h-5)/n),w=num((i+1)/n*h*.23)+1;
   const height=Math.max(4,num(h/n*1.48));
   for(let j=0;j<height;j++){
    const u=num((w*j/height))+R(0,1),v=num(w*j/height)+R(0,1);
    const y=Math.min(-2,top+j);
    l+=dot(-u,y,u+1,1);r+=dot(0,y,v+1,1);
    if(j%3===0||j===height-1){
     const size=Math.max(1,num(u*.69));
     b+=dot(-u-1,y,size+1,1)+dot(v-size,y,size+1,1);
     if(j>1)f+=dot(-u-1,y,Math.max(1,num(size*.7)),1);
    }
   }
  }
  return s+path(side,r)+path(green,l)+path(tint,b)+path(light,f);
 }
 const sprite=(id,s)=>{defs+=group(s,'id="'+id+'"')};
 for(const h of [6,9,13,18,27,36,51,73,92]){
   const far=h<19;
   sprite('pine'+h,fir(h,far?deep:ink,far?pick('34487b','6d85ac'):deep,far?pick('3e5689','8199c5'):navy,
   far?pick('7085bb','d7e5f5'):drift,far?pick('4c639c','9cadcb'):frost));
 }
 scene+=box(0,125,W,57,shade);
 for(let x=0;x<W;x+=rand(2,5))scene+=use('pine'+[6,9,13,18][rand(0,3)],x,124+rand(0,3));
 for(let x=0;x<550;x+=rand(10,25)){
  let y=rand(119,126),w=rand(5,12),h=rand(4,8);
  scene+=box(x,y-h,w,h,deep)+box(x-1,y-h-1,w+2,2,drift)+box(x+1,y-3,2,2,trim)+glow(x+2,y-2,5,'warm',.55);
  for(let j=0;j<3;j++)scene+=box(x+j,y-h-1-j,w-2*j,1,j===2?snow:drift);
  if(w>8)scene+=box(x+w-3,y-3,2,2,window);
 }
 scene+=box(0,126,W,2,drift);
 for(let x=0;x<560;x+=rand(3,10)){
  let y=rand(128,148);scene+=box(x,y,rand(4,13),1,rand(0,3)?frost:trim);
 }
 for(let x=0;x<560;x+=rand(6,14)){
   let d=Math.abs(x-291);
   if(d<90)continue;
   scene+=use('pine'+(d>155?[36,51,73][rand(0,2)]:[18,27,36][rand(0,2)]),x,rand(144,151));
 }
 scene+=box(0,147,W,38,'@bank');
 // Ties, steel rails and the far side of the platform.
 scene+=box(0,178,W,38,ink)+box(0,179,W,2,shade)+box(0,181,W,1,snow);
 for(let x=-3;x<W;x+=11)scene+=box(x,183,6,3,deep)+box(x,183,6,1,frost);
 scene+=box(0,186,W,2,shade)+box(0,186,W,1,drift);
 // Contact wire, bracket and pole on the far side of the rails.
 for(const x of [205,367,523]){
   scene+=box(x-2,154,6,3,shade)+box(x,102,2,53,deep)+box(x-1,110,5,2,navy)+box(x-1,109,5,1,snow)+box(x-8,114,18,1,navy);
   scene+=line(x,117,x+7,114,navy)+box(x+7,114,1,6,navy);
 }
 scene+=box(149,120,411,1,deep)+op(`<path d="M150 108Q182 114 212 107Q288 126 374 107Q454 126 530 107L560 113" stroke="#${navy}" fill="none" stroke-width=".65" shape-rendering="geometricPrecision"/>`,.92);
 // The two carriages have a joint, independent underframes and a snow cap.
 function carriage(back){
   const red=pick('d14341','e05243'),rich=pick('9f293b','b94042'),low=pick('67223b','833348');
   const ivory=pick('f3d6ab','fff0cd'),beige=pick('bd957e','dfbf9d');
   let s=box(4,161,142,16,ink)+box(1,174,149,3,ink);
   for(const x of [12,112]){
    s+=box(x,172,25,7,ink);
    for(const u of [x+5,x+20]){
     s+=box(u-4,174,9,6,navy)+box(u-3,173,7,8,ink)+box(u-2,176,5,3,deep)+box(u-1,176,3,1,shade);
    }
    s+=box(x,175,25,1,deep)+box(x+9,177,7,1,deep);
   }
   s+=box(48,174,47,5,navy);
   for(let x=51;x<=87;x+=5)s+=box(x,175,3,3,deep);
   s+=box(2,136,147,37,ink)+box(4,133,143,40,ink)+box(6,132,139,8,ink);
   s+=box(3,139,145,31,rich)+box(3,140,145,20,ivory)+box(3,160,145,1,beige);
   s+=box(3,162,145,7,red)+box(3,167,145,1,'f98b50')+box(3,170,145,2,low);
   s+=box(5,135,141,3,red)+box(4,138,143,1,low)+box(4,140,144,2,beige);
   for(const x of [18,113]){
     s+=box(x,130,19,3,deep)+box(x+2,129,14,2,drift)+box(x+1,129,15,1,snow);
   }
   s+=box(8,131,134,2,drift)+box(6,132,139,2,frost)+box(5,133,140,1,drift)+box(9,131,134,1,snow);
   for(let x=11;x<141;x+=rand(4,12))s+=box(x,132,rand(2,5),2,snow);
   // Two little pantographs share the same trackside contact wire.
   const pantograph=back?102:51;
   s+=at(pantograph,131,path(ink,'M-10 0l8-5-7-5H8l-7 5 10 5H7L-6-9h10L-7 0zM-11-11h22v2h-22z')+box(-10,-11,18,1,drift));
   function coachGlass(x,y,w,h,passenger){
     let glass=box(x-1,y,w+2,h,navy)+box(x,y-1,w,h+2,navy)+box(x,y,w,h,'@glass');
     glass+=box(x+1,y+1,w-2,1,'fff4bf')+box(x,y,1,h,'da7340')+box(x+w-2,y+2,2,h-2,'fa9f45');
     if(passenger)glass+=box(x+3,y+h-5,3,3,'ab5843')+box(x+2,y+h-2,5,2,'84413c');
     if(w>=11)glass+=box(x+num(w/2),y,1,h,'6d4150')+box(x+1,y+3,w-1,1,'bc6748');
     return glass;
   }
   for(const x of [33,48,63,78,93,108]) {
     s+=coachGlass(x,145,12,11,rand(0,3)===0);
     s+=box(x-1,157,14,1,beige)+glow(x+6,151,11,'warm',night?.28:.15);
   }
   for(const x of [16,124]){
    s+=box(x,142,14,30,low)+box(x+1,143,12,27,beige)+box(x+1,161,12,9,rich);
    s+=box(x+2,143,10,17,ivory)+box(x+2,162,10,7,red)+coachGlass(x+3,145,8,10,false);
    s+=box(x+1,171,12,1,shade)+box(x+2,172,10,1,ink)+box(x+1,159,2,1,low);
   }
   s+=box(2,142,12,16,rich)+coachGlass(4,145,8,10,false)+box(4,145,2,10,'78434a')+
      box(5,137,8,4,ink)+box(6,138,6,2,'faedab')+box(140,143,6,14,navy)+box(141,144,4,12,'bd6b4c')+
      box(0,170,8,3,ink)+box(2,172,7,4,shade)+box(1,174,8,2,navy);
   // A tiny white zigzag on the red body echoes the station's emblem.
   s+=path('ffecbb','M72 163h2v2h1v-2h2v2h1v-2h2v2h-1v1h-2v-1h-2v1h-2v-1h-1z');
   s+=box(2,162,5,4,ink)+box(3,163,3,2,back?'ff5343':'ffffc5');
   return back?group(s,'transform="translate(150 0) scale(-1 1)"'):s;
 }
 const headlamp=op(path('ffe69d','M4 163L-47 166L-52 179L4 165z'),.18)+glow(4,164,21,'warm',1)+glow(4,164,8,'warm',1)+box(2,163,3,2,'fffde4');
 const train=box(141,140,21,30,ink)+box(151,143,2,26,deep)+carriage(false)+at(154,0,carriage(true))+headlamp;
 // Keep the station in front of the train as it passes through.
 scene+=group(train,'id="train"');
 // Station house. Low roof, clock, old timber and a hand-lettered name board.
 const wood=pick('602e3b','86473b'),plum=pick('391f35','602f32'),oak=pick('9c523f','ae6047'),lit='e99a53';
 const rafter=pick('502938','753738');
 let house=box(-4,115,157,68,ink)+box(0,117,150,65,wood);
 for(let y=117;y<180;y+=4)house+=box(0,y,150,1,plum)+box(0,y+1,150,1,'773742');
 for(let x=3;x<=144;x+=24)house+=box(x,119,4,63,plum)+box(x,119,1,63,oak);
 function pane(x,y,w,h){
   let s=box(x-4,y-4,w+8,h+8,plum)+box(x-2,y-2,w+4,h+5,oak)+box(x,y,w,h,'@glass');
   s+=box(x+1,y+1,w-2,2,'fff4bd');
   for(let u=x+6;u<x+w-2;u+=6)s+=box(u,y,1,h,wood);
   for(let v=y+7;v<y+h-3;v+=9)s+=box(x,v,w,1,wood);
   s+=box(x-3,y+h+1,w+6,2,snow);
   return s+glow(x+w/2,y+h/2,w*.82,'warm',.43);
 }
 house+=pane(16,144,29,24)+pane(107,144,30,24);
 house+=box(54,140,44,43,ink)+box(56,141,40,42,oak)+box(57,142,38,39,plum);
 for(const x of [58,77]){
   house+=box(x,143,18,37,wood)+box(x+1,144,16,35,oak)+pane(x+3,147,12,21)+
    box(x+3,172,12,6,plum)+box(x+4,173,10,4,wood)+box(x+1,168,2,2,trim);
 }
 house+=box(50,180,52,3,navy)+box(51,180,50,1,drift);
 for(const x of [6,145])house+=box(x,116,6,66,plum)+box(x+1,117,2,62,oak)+box(x-2,176,10,6,ink)+box(x-2,176,10,1,snow);
 // The snow on the gable is painted in short stepped courses.
 let chimney=box(114,69,14,33,plum)+box(116,70,10,32,oak)+box(113,66,16,6,plum)+box(112,65,17,3,snow)+box(115,64,11,2,snow);
 for(let y=74;y<92;y+=4)chimney+=box(115,y,12,1,wood)+box(y%8?118:123,y-2,1,2,wood);
 house+=at(-8,-21,chimney);
 for(let j=0;j<43;j++){
   const x=62+j*2,y=63+j;
   house+=box(x,y,15,1,shade)+box(x+11,y,39,1,drift)+box(x+15,y,31,1,snow);
   if(j%7===0)house+=box(x+rand(11,16),y,rand(3,8),1,drift);
 }
 house+=box(151,105,33,72,ink)+box(154,111,26,63,plum)+box(151,104,44,9,ink)+box(157,106,40,4,rafter)+box(157,104,40,3,frost)+box(168,104,29,1,snow);
 for(let y=115;y<=171;y+=5)house+=box(153,y,27,1,wood);
 house+=pane(158,126,14,18)+box(179,110,4,69,ink)+box(183,111,1,67,wood)+box(149,172,34,8,ink);
 house+=box(-2,106,173,10,ink)+box(0,105,171,5,rafter)+box(0,104,171,3,frost)+box(0,103,170,2,snow);
 for(let i=0;i<=45;i++){
   const left=63-i*2,top=63+i;
   house+=box(left,top,2+i*4,1,plum)+box(left+2,top,Math.max(1,i*4-2),1,i%4?wood:rafter);
   house+=box(left-6,top,10,2,ink)+box(2+63+i*2,top,9,2,ink);
   house+=box(left-7,top-3,11,3,drift)+box(63+i*2+1,top-3,11,3,frost);
   house+=box(left-6,top-4,9,3,snow)+box(63+i*2,top-4,10,3,snow);
 }
 house+=box(62,58,44,6,drift)+box(62,58,42,4,snow);
 house+=box(60,59,9,3,snow)+box(1,105,161,4,plum)+box(2,106,160,1,oak);
 for(let x=0;x<153;x+=8)house+=box(x,108,5,4,wood)+box(x+1,108,2,3,lit);
 for(let x=0;x<163;x+=rand(5,11)){
   let h=rand(2,7);
   house+=box(x,111,1,h,drift)+box(x-1,110,3,2,snow);
 }
 // Round station clock at 9:10.
 house+=box(61,78,6,27,plum)+ellipse(64,91,11,11,ink)+ellipse(64,91,9,9,'d38452')+
     ellipse(64,91,8,8,'ffedab')+box(64,84,1,2,wood)+box(64,97,1,2,wood)+
     box(57,91,2,1,wood)+box(70,91,2,1,wood)+box(60,91,5,1,ink)+line(64,91,69,88,ink)+glow(64,91,19,'warm',.39);
 // The sign remains legible even when no fonts or animations are available.
 let sign=box(21,112,110,26,ink)+box(23,113,106,24,wood)+box(24,114,104,21,'ffcf7e')+box(25,115,102,19,'fff0b4');
 const glyphs={
  w:['0000000','0000000','1000001','1000001','1001001','1001001','1101011','0110110'],
  e:['00000','00000','01110','10001','11111','10000','10000','01111'],
  i:['1','0','1','1','1','1','1','1']};
 let cursor=29,word='';
 for(const letter of 'weiwei'){
   const rows=glyphs[letter];
   for(let y=0;y<rows.length;y++){
     for(let x=0;x<rows[0].length;x++)if(rows[y][x]==='1')word+=dot(cursor+x*3,116+y*2,3,2);
   }
   if(letter==='w')word+=dot(cursor+7,128,7,2);
   cursor+=rows[0].length*3+3;
 }
 house+=glow(76,129,73,'warm',.33)+sign+path('28203a',word);
 house+=box(20,111,112,2,drift)+box(22,110,109,2,snow);
 for(let x=27;x<127;x+=30)house+=box(x,109,rand(6,20),2,snow);
 for (const x of [16,39,108,133]){
   house+=glow(x+3,154,20,'warm',night?.25:.03);
 }
 // Amber pools below the row of eave lights.
 for(let x=12;x<=155;x+=18){
   house+=box(x,109,2,2,'fffec2')+glow(x+1,110,8,'warm',.83);
 }
 scene+=house;
 // Give the platform a real depth between the track and the viewer.
 for(let j=0;j<3;j++){
   const steam=path(pick('b4c2fc','fff8ef'),'M110 42h7v2h4v4h-2v3h-8v-2h-4v-5h3z');
   scene+=group(steam,`class="steam s${j+1}" opacity="0"`);
 }
 scene+=box(0,181,217,11,navy)+box(0,180,215,3,frost)+box(0,179,216,2,snow);
 for(let x=1;x<214;x+=10)scene+=box(x,184,7,2,'c99349')+box(x,187,8,2,deep);
 scene+=ellipse(76,180,51,4,'@warm','opacity=".59"');
 // Platform lamp and the small orange station cat.
 let post=box(-2,-51,4,51,ink)+box(-1,-50,1,51,deep)+box(-4,-7,8,7,ink)+box(-6,-2,12,2,navy);
 post+=box(-4,-12,8,3,navy)+box(-6,-51,12,3,ink)+box(-5,-64,10,13,ink)+box(-4,-63,8,11,'@glass')+
  box(-7,-65,14,2,ink)+box(-6,-67,12,2,navy)+box(-3,-69,6,2,ink)+box(-1,-71,2,2,ink)+
  box(-7,-66,14,1,snow)+box(-5,-67,10,1,snow)+box(-3,-68,6,1,snow);
 post+=glow(0,-58,31,'warm',.9)+glow(0,-58,13,'warm',.9)+box(-2,-60,4,7,'fffcd8')+box(-5,-56,10,1,oak);
 scene+=at(190,181,post)+ellipse(190,180,21,4,'@warm','opacity=".47"');
 const cat=path(ink,'M1-1v-8h2v-2h1v-7l4 3h3l3-3v8h-2v8h1v2H-3v-2h-3v-5h3v4h3v2z')+
  box(5,-14,8,4,'f4a451')+box(5,-16,2,3,'ec8348')+box(11,-16,2,3,'ec8348')+box(11,-13,1,1,ink)+
  box(3,-8,7,7,'eb8746')+box(8,-7,2,6,'ffdc98')+box(-3,-2,6,1,'ffb960')+box(-5,-6,2,4,'f39244')+
  box(3,-10,10,2,'e84543')+box(1,-9,4,2,'e84543')+box(3,-6,2,1,'bd5d38');
 scene+=at(162,179,cat);
 // Snow speckles along the foreground banks.
 function snowbank(y,d,c){
   let ridge='';
   for(let x=0;x<W;x+=3){
     let top=num(y+Math.sin(x/29)*d+Math.sin(x/12)*1.6+rand(-1,1));
     ridge+=dot(x,top,3,H-top+1);
   }
   return path(c,ridge);
 }
 scene+=snowbank(191,2,snow)+snowbank(195,2,drift)+snowbank(201,3,frost);
 for(let x=0;x<W;x+=rand(3,11))scene+=box(x,rand(194,215),rand(1,11),1,rand(0,2)?drift:snow);
 // A snow-covered wooden fence disappears behind the nearer trees.
 function fence(x,len){
   let s='';
   for(const top of [189,199])s+=box(x,top,len,4,navy)+box(x,top-1,len,2,drift)+box(x,top-2,len,1,snow);
   for(let k=x;k<x+len;k+=26)s+=box(k,184,6,26,ink)+box(k+1,184,2,26,deep)+box(k-1,184,8,3,drift)+box(k,183,6,2,snow);
   return s;
 }
 scene+=fence(0,106)+fence(410,150);
 scene+=snowbank(208,3,shade);
 for(const [x,y,h] of [[-6,192,73],[12,211,36],[32,208,18],[550,191,92],[524,210,51],[553,222,73],[499,210,27],[481,214,18],[5,212,51]])scene+=use('pine'+h,x,y);
 scene+=snowbank(214,2,deep);
 // Snow layers tile vertically, with a sideways drift and no jump on repeat.
 const R=dice(44);
 for(const layer of ['far','near']){
   let flakes='';
   for(let i=0;i<(layer==='far'?144:61);i++){
     const x=R(-5,610),y=R(0,215),size=layer==='near'&&R(0,2)===0?2:1;
     flakes+=dot(x,y,size,size)+dot(x+42,y-H,size,size);
   }
   scene+=group(path('ffffff',flakes),`class="${layer}" opacity="${layer==='far'?.44:.8}"`);
 }
 const styles=`<style>
 #train{transform:translateX(211px)}
 #train{animation:arrive 24s linear infinite}
 @keyframes arrive{
 0%{transform:translateX(271px);animation-timing-function:cubic-bezier(.33,.62,.64,1)}
 14%{transform:translateX(211px)}
 46%{transform:translateX(211px);animation-timing-function:cubic-bezier(.44,0,.8,.72)}
 77%{transform:translateX(-320px);animation-timing-function:step-end}
 77.1%{transform:translateX(580px);animation-timing-function:cubic-bezier(.24,.34,.72,.84)}
 100%{transform:translateX(271px)}
 }
 .twinkle{animation:pulse 4.6s ease-in-out infinite alternate}
 .t1{animation-delay:-1.5s}.t2{animation-delay:-3s}.t3{animation-delay:-5s}.t4{animation-delay:-7.9s}
 @keyframes pulse{0%{opacity:.52}65%,100%{opacity:1}}
 .near{animation:fall 11s linear infinite}.far{animation:fall 19s linear infinite}
 @keyframes fall{to{transform:translate(-42px,216px)}}
 .steam{animation:rise 5.5s linear infinite;transform-origin:113px 45px}
 .s2{animation-delay:-1.85s}.s3{animation-delay:-3.7s}
 @keyframes rise{0%{opacity:0;transform:scale(.5)}22%{opacity:.7}100%{opacity:0;transform:translate(-23px,-48px) scale(1.9)}}
 </style>`;
 // Decide motion in <picture>. An embedded SVG may inherit a different media preference.
 defs+=moving ? styles : '<style>#train{transform:translateX(211px)}</style>';

 return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1120" height="432" viewBox="0 0 560 216" shape-rendering="crispEdges" role="img" aria-labelledby="title">
<title id="title">weiwei · ${night?'雪夜':'晨雪'}列车</title>
<desc>两座 W 形星座，一列驶进 weiwei 站的电车。${ids.length} 颗星对应我在 Apache ShenYu 合入的 ${ids.length} 个 PR。</desc>
<defs>${defs}</defs>
${scene}
</svg>\n`;
}
mkdirSync('art',{recursive:true});
for(const tag of ['night','dawn']){
  writeFileSync('art/'+tag+'.svg',paint(tag==='night',false));
  writeFileSync('art/'+tag+'-train.svg',paint(tag==='night',true));
}
console.log(ids.length+' stars');
