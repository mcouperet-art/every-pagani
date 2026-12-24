/* Data for the page: the listings, the photos and the versions. */
window.DATA=(()=>{
const BASE={L:'https://luxurypulse.com/en/car/',C:'https://www.classicdriver.com/en/car/pagani/',D:'https://www.dupontregistry.com/car/pagani/huayra/'};
const SRC={L:'LuxuryPulse',C:'Classic Driver',D:'duPont Registry',M:'Mecum',P:'Prestige Imports'};
const RAW=window.LISTINGS.rows;
// photos in img/: id -> [Wikimedia Commons file, photographer]
const PH={nx1:['Pagani Zonda S 7.3 \'Nero\' (2003) (55674102649)','Charles'],nx2:['Pagani Zonda S 7.3 \'Nero\' (2003) (55674032588)','Charles'],nx3:['Pagani Zonda S 7.3 \'Nero\' (2003) (55674345890)','Charles'],nx4:['Pagani Zonda S 7.3 \'Nero\' (2003) (55673934941)','Charles'],r1:['2017 Pagani Huayra Roadster USG26','MrWalkr'],r2:['2020 Pagani Huayra Roadster SCD24','MrWalkr'],r3:['2020 Pagani Huayra Roadster HCC23','MrWalkr'],r4:['Pagani Huayra Roadster Blue Illinois','UltraTech66'],r5:['2019 Pagani Huayra Roadster RHD Rosso Dubai','Calreyn88'],h1:['2013 Pagani Huayra LC25','MrWalkr'],h2:['2015 Pagani Huayra SP25','MrWalkr'],hv:['2013 Pagani Huayra V Edizione SCD24','MrWalkr'],hvr:['2013 Pagani Huayra V Edizione GoT24 low rear','MrWalkr'],ht:['Pagani Huayra Tempesta (2014) (54804774859)','Charles'],hbc:['2017 Pagani Huayra BC Tempesta','Calreyn88'],rbc:['2021 Pagani Huayra BC Roadster SP25','MrWalkr'],rbc2:['2021 Pagani Huayra BC Roadster','MrWalkr'],hr:['2022 Pagani Huayra R in Matte Exposed Carbon (no. 232), front left','Mr.choppers'],im:['2024 Pagani Huayra Imola Roadster','MrWalkr'],ht2:['Pagani Huayra Tempesta (2014) (54804781338)','Charles'],u1:['2024 Pagani Utopia LC25','MrWalkr'],u2:['2024 Pagani Utopia MF','MrWalkr'],u3:['Silver Pagani Utopia FOS25','MrWalkr'],ur:['2025 Pagani Utopia Roadster Midas','MrWalkr'],zs:['2002 Pagani Zonda C12 S SP22','MrWalkr'],nero:['2003 Pagani Zonda Nero','Calreyn88'],zf:['2007 Pagani Zonda F','MrWalkr'],zfcs:['2007 Pagani Zonda F CS','MrWalkr'],zr:['Pagani Zonda R (54360962420)','Alexandre Prevot'],z760:['Pagani Zonda 760 PS','Bryan S'],zoli:['2016 Pagani Zonda 760 Oliver Evolution ‘Hermes Edition’','Calreyn88'],ztri:['2010-Pagani-Zonda-Tricolore-4','DomiD19'],zcin:['2010 Pagani Zonda Cinque Roadster SCD26','MrWalkr']};
// cut-out cars in c/: width/height ratio, and the studio colour behind each
const AR={h1:2.31,h2:2.309,hbc:2.42,hr:2.051,hv:2.41,hvr:2.534,im:2.219,nero:1.829,r1:1.843,r2:2.088,r3:1.936,r4:1.682,r5:1.748,rbc:1.567,rbc2:1.479,u1:2.183,u2:1.979,u3:2.319,ur:2.606,z760:2.268,zcin:2.29,zf:1.632,zr:1.513,zs:1.973,ztri:2.053,ht2:1.065,zoli:2.248};
const TT={h1:'#5a1a1e',h2:'#6a6258',hbc:'#5b5449',hr:'#2f466e',hv:'#62646a',hvr:'#4a4c52',im:'#7d7154',nero:'#3d4148',r1:'#1f2c66',r2:'#4c4622',r3:'#5a5320',r4:'#41535f',r5:'#6c1626',rbc:'#5c4a42',rbc2:'#5b4640',u1:'#8f4510',u2:'#22306a',u3:'#2c5060',ur:'#6b5a30',z760:'#1d4fae',zcin:'#5a4440',zf:'#1e2c60',zr:'#4a4026',zs:'#6e5a50',ztri:'#173c66',ht2:'#1a4a80',zoli:'#565b62'};
// versions in slideshow order: name, match on the listing name (first match wins), photos, how to spot it, [hp, built]
const V=[['Huayra Roadster BC',/Roadster BC/,['rbc2','rbc'],'The open-top Huayra with a fixed wing and a stepped front splitter. Shown with its roof on.',[791,40]],
['Zonda R',/Zonda R$/,['zr'],'Track only. Covered headlights, huge front channels and a full-width wing.'],
['Utopia',/Utopia$/,['u1','u3','u2'],'Smooth and wingless, with two headlights under one curved cover.',[864,99]],
['Huayra Roadster',/Huayra Roadster/,['r1','r5','r3','r2','r4'],'A lift-off roof and doors that open the normal way, not upward.',[754,100]],
['Zonda 760',/760|Riviera/,['z760','zoli'],'Roof scoop, wide arches and a huge fixed wing standing clear of the tail.'],
['Imola',/Imola/,['im'],'The wildest Huayra, with a deeply sculpted nose and a roof scoop. Shown: the later Imola Roadster.',[827,5]],
['Huayra BC',/Huayra BC/,['hbc'],'The lighter, sharper Huayra. Look for the big fixed rear wing.',[754,29]],
['Zonda Tricolore',/Tricolore/,['ztri'],'Blue carbon with red, white and green stripes over the nose.'],
['Huayra R',/Huayra R$/,['hr'],'Track only. A V12 without turbos and a fin running down the tail.',[838,30]],
['Utopia Roadster',/Utopia Roadster/,['ur'],'The Utopia with its roof off. The newest car here.',[864,130]],
['Huayra Tempesta',/Tempesta/,['ht2','ht'],'A Huayra with the later aero and suspension pack. Shown with its tail lifted.'],
['Huayra',/Huayra/,['h1','h2','hv','hvr'],'Doors that open like wings, slim leaf-shaped mirrors and no fixed wing.',[730,100]],
['Zonda F',/Zonda F|Zonda$/,['zf','zcin','zfcs'],'Two round lamps each side with a small one tucked beneath.'],
['Zonda S',/Zonda S|Nero/,['zs','nero'],'The early shape. Low, flat nose and two exposed lamps each side.']].map(([n,re,ph,t,sp])=>({n,re,ph,t,sp,k:0,f:/Zonda/.test(n)?'Zonda':/Utopia/.test(n)?'Utopia':'Huayra'}));
const cars=RAW.trim().split('\n').map((r,i)=>{const[y,n,p,m,c,u,s,o,d,t]=r.split('|'),v=V.find(v=>v.re.test(n)),cut=v.ph.filter(x=>AR[x]),ph=/Nero/.test(n)?['nero','nx4','nx1','nx2','nx3']:/Clubsport/.test(n)?['zf','zfcs']:[...cut.map((_,j)=>cut[(j+v.k)%cut.length]),...v.ph.filter(x=>!AR[x])];v.k++;
 return{i,y:+y||0,n,v,ph,p:+p||0,m:m===''?null:+m,c:c||'',u:u.startsWith('http')?u:BASE[s]+u+(s==='L'?'/':''),s,x:/Zonda Nero/.test(n),a:o||'',h:window.LISTINGS.prices[u]||[],d:d||'',t:t||'',f:v.f}});
return{cars,V,PH,AR,TT,SRC};})();
