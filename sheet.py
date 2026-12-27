import sys
from PIL import Image
a=[Image.open(f) for f in sys.argv[2:]];w,h=a[0].size;n=len(a)
s=Image.new('RGB',(w*2,h*((n+1)//2)))
for i,x in enumerate(a): s.paste(x,((i%2)*w,(i//2)*h))
s.save(sys.argv[1],quality=88)
