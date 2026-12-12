import sys
from PIL import Image, ImageDraw, ImageFont
A='#3d7be0'; W='#d9900f'
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26)
def badge(d,x,y,t,c):
    r=21; d.ellipse([x-r,y-r,x+r,y+r],fill=c,outline='white',width=3)
    d.text((x,y+1),t,font=F,fill='white',anchor='mm')
def box(d,b,c): d.rounded_rectangle(b,radius=12,outline=c,width=4)
src,dst=sys.argv[1],sys.argv[2]
a=Image.open(src+'/a.png').convert('RGB'); d=ImageDraw.Draw(a)
box(d,[52,58,212,106],A); box(d,[48,350,180,396],A)
badge(d,28,82,'1',A); badge(d,200,373,'1',A)
a=a.crop((0,40,721,430)); a.save(dst+'/edu1.webp','WEBP',quality=82)
b=Image.open(src+'/b.png').convert('RGB'); d=ImageDraw.Draw(b)
box(d,[6,140,104,186],A); box(d,[42,308,1116,406],A)
badge(d,56,116,'2',A); badge(d,1140,357,'2',A)
box(d,[42,570,900,668],A); badge(d,452,560,'3',A)
box(d,[908,606,1120,650],W); badge(d,1140,600,'!',W)
b=b.crop((0,0,1176,736))
b.save(dst+'/edu2.webp','WEBP',quality=82)
