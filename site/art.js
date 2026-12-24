function skyline(canvas){
 const ctx=canvas.getContext('2d')
 let seed=41
 const rand=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n)
 function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
 const sky=ctx.createLinearGradient(0,0,0,98),ink='#181520'
 ;['#19182a','#3e3151','#81445c','#de6751','#ffa761','#ffd487'].forEach((c,i)=>sky.addColorStop(i/5,c))
 r(0,0,360,138,sky)
 for(let i=0;i<110;i++){
   const x=rand(360),y=rand(62)
   r(x,y,1,1,'#ffd8ad99')
   if(i%15===0){r(x-1,y,3,1,'#ffd2a4');r(x,y-1,1,3,'#fff0bd')}
 }
 for(let i=-24;i<=24;i++){
   const w=Math.round(Math.sqrt(576-i*i))
   if(i<6||i%4)r(201-w,60+i,2*w+1,1,i>11?'#ffbb71':'#ffe6a2')
 }
 for(let i=0;i<30;i++){
   let x=rand(360),y=23+rand(54)
   for(let j=0;j<5;j++)r(x+rand(24),y+rand(6),rand(34)+3,1+rand(2),y<50?'#c66c733b':'#ff95675c')
 }
 function city(base,max,color,step){
   for(let x=0;x<360;){
     let w=step+rand(step),y=base-rand(max)
     r(x,y,w,140-y,color);r(x+2,y-2,w-5,2,color)
     if(rand(3)===0){r(x+3,y-8,1,8,color);r(x+3,y-8,1,1,'#ff8050')}
     for(let a=x+2;a<x+w-2;a+=4)for(let b=y+3;b<130;b+=5)
       if(rand(4))r(a,b,2,2,['#ffae64','#ffdc99','#b35b58','#574660','#443846','#332f42'][rand(6)])
     x+=w+1
   }
 }
 city(94,23,'#9b5156',8);city(108,36,'#513345',12);city(125,42,'#262238',17)
 for(let i=0;i<65;i++){
   const w=Math.floor(i/9)
   r(136-w,33+i,1,1,ink);r(136+w,33+i,1,1,ink)
   if(i%8===0)r(135-w,33+i,3+w*2,1,ink)
   r(136+Math.sin(i*.4)*w,33+i,1,1,ink)
 }
 r(136,20,1,19,ink);r(136,19,1,2,'#ff6750');r(132,41,9,3,ink)
 for(let x=0;x<360;x++){
   let t=(x-83)/249
   for(let k=0;k<3;k++)r(x,32-17*t+(56+16*k)*t*(1-t)+4*k,1,1,'#211927')
 }
 for(const [x,y] of [[83,27],[332,10]]){
   r(x,y,3,110,ink)
   for(let j=0;j<2;j++){
     r(x-7,y+4+j*6,18,2,ink)
     for(let i=-6;i<11;i+=5)r(x+i,y+2+j*6,2,2,ink)
   }
   r(x-2,y+17,7,12,ink)
 }
 r(0,116,360,22,'#15141c');r(0,116,360,2,'#905052');r(0,118,360,4,'#392636')
 for(let i=0;i<55;i++)r(rand(360),118+rand(16),rand(13),1,'#70405266')
 const colors={x:ink,o:'#f58b46',a:'#b64c31',w:'#ffe7bd',p:'#ffae88',s:'#ffbc69'}
 const cat=[
 '   xx              xx   ',
 '  xsox            xosx  ',
 '  xssox          xoosx  ',
 '  xsapooxxxxxxxxooaasx  ',
 '  xsapsoosoaoaooopaosx  ',
 '  xsooooosoaoaooooooox  ',
 '  xsoooooooaoaooooooox  ',
 ' xsooooooooooooooooooax ',
 ' xsooxxooooowooooxxooax ',
 ' xsooxxoooowwwoooxxooax ',
 'xwwooxxowwwwwwwwoxxoowwx',
 'xwwppwwwawwxwwwawwwppwwx',
 ' xwwwwwwwxxwxxwwwwwwwwx ',
 '  xxwwwwwwwwwwwwwwwwxx  ',
 '    xaoowwwwwwwwoooax   ',
 '   xooowwwwwwwwwwoooax  ',
 '  xsooowwwwwwwwwwwooaax ',
 ...Array(6).fill('  xsooowwwwwwwwwwoooaax '),
 '  xwwwwooooooaaaaawwwwx ',
 '   xxxxxxxxxxxxxxxxxxx  ']
 for(let i=0;i<30;i++){
   const y=110-15*Math.sin(i*.098)-i*.18
   r(280+i,y,8,8,ink)
 }
 for(let i=0;i<30;i++){
   const y=110-15*Math.sin(i*.098)-i*.18
   r(281+i,y+1,6,6,i%10<5?'#e87540':'#ffb563')
 }
 cat.forEach((row,y)=>[...row].forEach((c,x)=>{if(colors[c])r(242+x*2,68+y*2,2,2,colors[c])}))
 for(let i=0;i<20;i++){
   r(228+i*.25,95+i,43,1,ink);r(230+i*.25,96+i,39,1,i===0?'#978093':'#473c53')
 }
 r(233,114,47,3,ink);r(234,114,45,1,'#ad8690')
 for(let i=0;i<5;i++)r(245+2-Math.abs(2-i),103+i,2,1,'#ffc074')
 r(251,107,5,1,'#ffc074')
 r(209,105,12,12,ink);r(206,107,4,7,ink);r(210,106,10,9,'#d77249');r(210,106,10,1,'#ffc986')
 for(let i=0;i<10;i++)r(214+Math.sin(i),92+i,2,1,'#ffe1bd99')
}
