# 영상 재료(인물만, 투명 배경): 일러스트 원본(1024×1536 png)을 세로 9:16 판(768×1365)의 정해진 자리에 놓아 video_fg/<id>.webp 로 만든다.
# 배경은 video.html 에서 따로 만들어(문파별 배경 그림) 그 위에 이 그림을 얹는다. 배경이 없으면 문파 색 빛무리 위에 얹는다.
#   python3 tools/video_src.py <원본 png 폴더> <id> <id> …
import sys,os
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))+'/../';OUT=D+'video_fg/';os.makedirs(OUT,exist_ok=True);W,H=768,1365
for k in sys.argv[2:]:
    im=Image.open(sys.argv[1]+'/'+k+'.png').convert('RGBA');k2=min(W*1.06/im.width,H*.9/im.height);nw,nh=round(im.width*k2),round(im.height*k2);im=im.resize((nw,nh),Image.LANCZOS)
    cv=Image.new('RGBA',(W,H),(0,0,0,0));cv.paste(im,((W-nw)//2,H-nh-round(H*.04)),im);cv.save(OUT+k+'.webp','WEBP',quality=86,method=4);print(k,os.path.getsize(OUT+k+'.webp')//1024,'KB')
