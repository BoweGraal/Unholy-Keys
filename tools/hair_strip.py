#!/usr/bin/env python3
"""Turn a hair PNG from Assets/Hair into the paint data art.js ships.
A 20x22 PNG is one front view; a 160x22 PNG is eight 20x22 panels in the order
front, front-right, right, back-right, back, back-left, left, front-left.
Magenta shades follow the player's hair colour; black is the outline.
Usage: tools/hair_strip.py Assets/Hair/file.png 35   -> prints the JS object entries for hair:35
"""
import sys,json
from PIL import Image
DIRS=[0,4,1,5,2,6,3,7]   # the game's facing numbers, in panel order
def tok(c):
  r,g,b,a=c
  if not a:return None
  if (r,g,b) in((0,0,0),(18,13,30)):return "#120d1e"
  mx,mn=max(r,g,b)/255,min(r,g,b)/255;l=(mx+mn)/2
  if r==b and g<r:   # a shade of magenta: the hair colour, lighter or darker
    v=round((l-0.5)*2,2);return "@h0" if abs(v)<0.005 else "@h%g"%v
  return "#%02x%02x%02x"%(r,g,b)
def panel(im,ox):
  m={};p=im.load()
  for y in range(22):
    for x in range(20):
      t=tok(p[ox+x,y])
      if t:m["%d,%d"%(x-10,y-23)]=t
  m["!"]=1;return m
im=Image.open(sys.argv[1]).convert("RGBA");n=int(sys.argv[2]);out={}
if im.size==(160,22):
  for i,d in enumerate(DIRS):out["hair:%d|d%d"%(n,d)]=panel(im,i*20)
  out["hair:%d"%n]=out["hair:%d|d0"%n]
elif im.size==(20,22):out["hair:%d"%n]=panel(im,0)
else:sys.exit("expected 20x22 or 160x22, got %dx%d"%im.size)
print(json.dumps(out,separators=(",",":")))
