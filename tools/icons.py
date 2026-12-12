from PIL import Image, ImageDraw
def icon(size, maskable=False):
    S=size*4; im=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(im)
    bg=(116,100,232,255)
    if maskable: d.rectangle([0,0,S,S],fill=bg); k=0.62
    else: d.rounded_rectangle([0,0,S-1,S-1],radius=int(S*0.22),fill=bg); k=0.78
    u=S*k/24; ox=(S-24*u)/2; oy=(S-24*u)/2
    P=lambda x,y:(ox+x*u,oy+y*u); w=int(1.9*u); white=(255,255,255,255)
    for cx in (8,16):
        x,y=P(cx,5.6); r=2.4*u; d.ellipse([x-r,y-r,x+r,y+r],fill=white)
        d.pieslice([*P(cx-3.6,8.6),*P(cx+3.6,15.6)],180,360,fill=white)
    d.rounded_rectangle([*P(3.5,11.6),*P(20.5,15.6)],radius=int(1.3*u),fill=white)
    d.rounded_rectangle([*P(3.5,11.6),*P(20.5,12.2)],radius=0,fill=bg)
    d.line([P(6,16),P(6,20)],fill=white,width=w); d.line([P(18,16),P(18,20)],fill=white,width=w)
    return im.resize((size,size),Image.LANCZOS)
for s in (192,512): icon(s).save(f'pwa/icons/icon-{s}.png')
icon(512,True).save('pwa/icons/maskable-512.png')
icon(180,True).save('pwa/icons/apple-touch-icon.png')
icon(32).save('pwa/icons/favicon-32.png')
