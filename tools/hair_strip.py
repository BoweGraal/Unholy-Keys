#!/usr/bin/env python3
"""Turn a hair PNG from Assets/Hair into the paint data art.js ships.
A 20x22 PNG is one front view; a 160x22 PNG is eight 20x22 panels in the order
front, front-right, right, back-right, back, back-left, left, front-left.
Magenta shades follow the player's hair colour; black is the outline.
The head guide drawn under the hair (so you can see exactly where the head, eyes and ears are in each facing) is
in four reserved colours that are skipped here, so leaving it in the file is fine:
  #EBC6A5 skin   #CFA584 skin shade   #0E0A17 eyes   #160F21 head outline
Usage: tools/hair_strip.py Assets/Hair/file.png 35   -> prints the JS object entries for hair:35
"""
import sys,json
from PIL import Image
DIRS=[0,4,1,5,2,6,3,7]   # the game's facing numbers, in panel order
GUIDE={(0xEB,0xC6,0xA5),(0xCF,0xA5,0x84),(0x0E,0x0A,0x17),(0x16,0x0F,0x21)}   # the head guide: never part of the hair
def tok(c):
  r,g,b,a=c
  if not a or (r,g,b) in GUIDE:return None
  if (r,g,b) in((0,0,0),(18,13,30)) or max(r,g,b)<=12:return "#120d1e"   # near-black from soft brushes is outline too
  mx,mn=max(r,g,b)/255,min(r,g,b)/255;l=(mx+mn)/2
  if abs(r-b)<=80 and g<min(r,b)-40 or (abs(r-b)<=12 and g<r):   # a shade of magenta (near-magenta from the brush counts): the hair colour   # a shade of magenta: the hair colour, lighter or darker
    v=round((l-0.5)*2,1);return "@h0" if abs(v)<0.05 else "@h%g"%v
  return "#%02x%02x%02x"%(r,g,b)
# The back views (back-right, back, back-left) must hide the whole back of the head: a hair drawn only on top leaves a big patch of
# skin, which reads as a face with no eyes. Those panels are filled down to the nape with the hair's shadow shade, inside the head
# outline. Hairs where the bare back is the look (mohawk) skip it.
BACKS={3:(5,16),4:(4,15),5:(3,14)};NAPE=15;NOFILL={4}
def panel(im,ox,i=None,n=0):
  m={};p=im.load()
  for y in range(22):
    for x in range(20):
      t=tok(p[ox+x,y])
      if t:m["%d,%d"%(x-10,y-23)]=t
  if i in BACKS and n not in NOFILL:
    a,b=BACKS[i]
    for x in range(a+1,b):
      ys=[y for y in range(22) if "%d,%d"%(x-10,y-23) in m]
      if not ys:continue
      for y in range(max(ys)+1,NAPE+1):m["%d,%d"%(x-10,y-23)]="@h-0.3"
      if max(ys)<NAPE:m["%d,%d"%(x-10,NAPE+1-23)]="#120d1e"   # an outline under the filled hair
  m["!"]=1;return m
im=Image.open(sys.argv[1]).convert("RGBA");n=int(sys.argv[2]);out={}
if im.size==(160,22):
  for i,d in enumerate(DIRS):out["hair:%d|d%d"%(n,d)]=panel(im,i*20,i,n)
  out["hair:%d"%n]=out["hair:%d|d0"%n]
elif im.size==(20,22):out["hair:%d"%n]=panel(im,0)
else:sys.exit("expected 20x22 or 160x22, got %dx%d"%im.size)
print(json.dumps(out,separators=(",",":")))
