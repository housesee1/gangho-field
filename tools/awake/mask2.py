# 두 가지 오려내기 모델 결과를 합쳐 다리·소매가 빠지지 않게 한다
import sys
from rembg import remove,new_session
from PIL import Image,ImageChops,ImageFilter
ss=[new_session('isnet-anime'),new_session('u2net')]
for src,dst in zip(sys.argv[1::2],sys.argv[2::2]):
    im=Image.open(src).convert('RGB');ms=[remove(im,session=s,only_mask=True).convert('L') for s in ss]
    m=ImageChops.lighter(ms[0].point(lambda v:min(255,v*3)),ms[1].point(lambda v:min(255,v*2))).filter(ImageFilter.MaxFilter(5));m.save(dst);print(dst)
