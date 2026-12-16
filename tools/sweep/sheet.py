# Contact sheets for the sweep: one labelled thumbnail per game. Usage: python3 sheet.py outDir
import sys,os
from PIL import Image,ImageDraw
out=sys.argv[1];shots=os.path.join(out,'shots')
def sheet(prefix,name,tw,th,cols):
    fs=sorted(f for f in os.listdir(shots) if f.startswith(prefix) and not f.endswith('-result.png'))
    if not fs:return
    rows=(len(fs)+cols-1)//cols;im=Image.new('RGB',(cols*tw,rows*(th+16)),(12,10,20));d=ImageDraw.Draw(im)
    for i,f in enumerate(fs):
        t=Image.open(os.path.join(shots,f)).convert('RGB').resize((tw,th));x,y=(i%cols)*tw,(i//cols)*(th+16)
        im.paste(t,(x,y+16));d.text((x+4,y+2),f[len(prefix):-4],fill=(245,197,24))
    im.save(os.path.join(out,name))
sheet('desktop-','sheet-desktop.png',320,180,6)
sheet('phone-','sheet-phone.png',130,282,9)
sheet('perf-','sheet-perf.png',320,180,6)
