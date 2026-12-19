# 12/19 새 무공 35종 그림: 남은 NovelAI 후보(/tmp/left.json 번호 L#)와 Kenney 입자(CC0, K:이름)를 계열 색으로 물들여 illust/art/<id>.webp 로.
# 고화질 층은 투명 바탕이라 알파 = 밝기(rgb 최대×1.15), 색은 알파로 나눠 되돌린다.
import json,sys,colorsys,numpy as np
from PIL import Image
L=json.load(open('/tmp/left.json'));KD='/home/claude/dl/kpp/addons/kenney_particle_pack/'
import glob,os
KF={os.path.basename(p)[:-4]:p for p in glob.glob('/home/claude/dl/kpp/addons/**/*.png',recursive=True)}
SPEC=json.load(open(sys.argv[1]))
def hexrgb(h):h=h.lstrip('#');return np.array([int(h[i:i+2],16) for i in (0,2,4)],np.float32)/255
def fin(rgb,out):
    a=np.clip(rgb.max(2)*1.15,0,1);c=np.where(a[...,None]>1e-3,rgb/np.maximum(a[...,None],1e-3),0);c=np.clip(c,0,1)
    im=Image.fromarray(np.dstack([c*255,a*255]).astype(np.uint8),'RGBA');bb=im.getbbox()
    if bb:im=im.crop(bb)
    im.thumbnail((300,300),Image.LANCZOS);im.save(out,'WEBP',quality=88)
for id,(src,col) in SPEC.items():
    if src.startswith('K:'):
        im=Image.open(KF[src[2:]]).convert('RGBA');a=np.asarray(im).astype(np.float32)/255;v=a[...,:3].max(2)*a[...,3]
        t=hexrgb(col);rgb=t[None,None,:]*v[...,None];w=np.clip((v-.6)/.4,0,1)[...,None]**2;rgb=rgb*(1-w)+v[...,None]*w
    else:
        im=Image.open(L[int(src[1:])]).convert('RGB');rgb=np.asarray(im).astype(np.float32)/255
        if col:
            th=colorsys.rgb_to_hsv(*hexrgb(col))[0];mx=rgb.max(2);mn=rgb.min(2);s=np.where(mx>0,(mx-mn)/np.maximum(mx,1e-6),0)
            # 색상만 바꾸고 채도·밝기는 둔다
            import cv2
            hsv=cv2.cvtColor((rgb*255).astype(np.uint8),cv2.COLOR_RGB2HSV);hsv[...,0]=int(th*180)%180;rgb=cv2.cvtColor(hsv,cv2.COLOR_HSV2RGB).astype(np.float32)/255
        rgb=np.clip((rgb-.1)/.9,0,1)
    fin(rgb,'/home/claude/gangho-field/illust/art/%s.webp'%id)
    print(id,'ok')
