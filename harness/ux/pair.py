import sys
from PIL import Image, ImageDraw, ImageFont
# pair.py out.png labelA a.png labelB b.png ...  -> side by side, scaled to 1/2.5
args=sys.argv[2:]; pairs=[(args[i],args[i+1]) for i in range(0,len(args),2)]
ims=[Image.open(p).convert("RGB") for _,p in pairs]
s=0.4; ims=[im.resize((int(im.width*s),int(im.height*s))) for im in ims]
H=max(i.height for i in ims)+40; W=sum(i.width for i in ims)+10*(len(ims)-1)
out=Image.new("RGB",(W,H),"white"); d=ImageDraw.Draw(out)
try: f=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",22)
except: f=None
x=0
for (lab,_),im in zip(pairs,ims):
    d.text((x+6,8),lab,fill="black",font=f); out.paste(im,(x,40)); x+=im.width+10
out.save(sys.argv[1])
