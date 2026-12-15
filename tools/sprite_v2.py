# 확정 15인 도트(12/15):   python3 tools/sprite_v2.py  →  art/ch_r_<id>.png (60_rogue.js 의 RG_ARTS 가 이 이름을 쓴다)
#  게임에 있는 도트 가운데 가장 가까운 것을 바탕으로 색을 바꾼다. 규칙 = (조건) → (새 색조, 채도 배율·덧셈, 밝기 배율)
import sys,colorsys,json
from PIL import Image
import numpy as np
import os
ART=os.path.dirname(os.path.abspath(__file__))+'/../art/'
def recolor(base,rules):
    a=np.array(Image.open(ART+base+'.png').convert('RGBA')).astype(float);o=a.copy();H,W=a.shape[:2]
    for y in range(H):
        cy=y%56
        for x in range(W):
            r,g,b,al=a[y,x]
            if al<10:continue
            h,l,s=colorsys.rgb_to_hls(r/255,g/255,b/255)
            for R in rules:
                h0,h1=R['h'];inh=(h0<=h<=h1) if h0<=h1 else (h>=h0 or h<=h1)
                if not inh:continue
                if not(R.get('s',[0,1])[0]<=s<=R.get('s',[0,1])[1]):continue
                if not(R.get('l',[0,1])[0]<=l<=R.get('l',[0,1])[1]):continue
                if not(R.get('y',[0,56])[0]<=cy<R.get('y',[0,56])[1]):continue
                nh=R['to'][0] if R['to'][0] is not None else h;ns=max(0,min(1,s*R['to'][1]+R['to'][2]));nl=max(0,min(1,l*R['to'][3]+(R['to'][4] if len(R['to'])>4 else 0)))
                rr,gg,bb=colorsys.hls_to_rgb(nh,nl,ns);o[y,x,:3]=[rr*255,gg*255,bb*255];break
    return Image.fromarray(o.astype('uint8'),'RGBA')

# 정혜: 설리 도트(ch_iceF)를 은발·흰 옷·금빛 그늘로
def jeonghye():
    a=np.array(Image.open(ART+'ch_iceF.png').convert('RGBA')).astype(float);o=a.copy();H,W=a.shape[:2]
    for y in range(H):
        cy=y%56
        for x in range(W):
            r,g,b,al=a[y,x]
            if al<10:continue
            h,l,s=colorsys.rgb_to_hls(r/255,g/255,b/255)
            if s>.06 and .5<h<.72:
                if cy<24:nh,ns,nl=.6,s*.18,l*1.02
                elif l<.62:nh,ns,nl=.11,min(.75,s*1.5+.25),l*.95
                else:nh,ns,nl=.12,s*.35,min(1,l*1.03)
                rr,gg,bb=colorsys.hls_to_rgb(nh,max(0,min(1,nl)),max(0,min(1,ns)));o[y,x,:3]=[rr*255,gg*255,bb*255]
    return Image.fromarray(o.astype('uint8'),'RGBA')
CFG={
 'bangsohong':('ch_girl',[{'h':[.97,.08],'l':[.06,.42],'to':[.62,.25,0,.55]},            # 머리: 갈색 → 검정
                          {'h':[.08,.16],'l':[.3,.72],'s':[.3,1],'to':[.07,1.1,0,1.0]}]),   # 옷: 주황을 조금 더 붉게
 'noeso':('ch_emeiD',[{'h':[.86,1.0],'l':[.05,.45],'to':[.62,.55,0,.9]},{'h':[0,.06],'l':[.05,.4],'to':[.62,.5,0,.9]},   # 머리 → 푸른 검정
                      {'h':[.68,.82],'to':[.54,1.3,.1,1.0]}]),                               # 보라 옷 → 하늘색
 'gongdong5':('ch_n_bangsohong',[{'h':[.0,.075],'l':[.05,.42],'to':[.035,1.25,.08,1.12]},   # 머리 → 적갈색
                                 {'h':[.06,.14],'l':[.42,.8],'s':[.35,1],'to':[.0,1.0,0,.92]}]),   # 주황 옷 → 붉은 옷
 'blood5':('ch_n_jeoneunja',[{'h':[.97,.06],'l':[.05,.5],'y':[0,30],'to':[.99,1.2,.25,1.0]},  # 머리 → 검붉은색
                             {'h':[.84,.97],'to':[.99,1.4,.2,1.15]},                          # 자줏빛 옷 → 붉은 옷
                             {'h':[.97,.06],'l':[.05,.5],'y':[30,56],'to':[.99,1.3,.2,1.1]}]),
 'jeoneunja':('ch_inn',[{'h':[.3,.5],'to':[.78,1.0,0,.8]},                                    # 녹색 옷 → 보라
                        {'h':[.97,.09],'l':[.05,.42],'to':[.74,.6,0,.6]}]),                   # 머리 → 검보라
 'beggar5':('ch_beggarF',[{'h':[0,1],'s':[0,.2],'l':[.1,.36],'y':[0,22],'to':[.07,0,.45,1.25]}]),   # 검은 머리 → 갈색
 'tang5':('ch_n_dangsua',[{'h':[.02,.12],'l':[.3,.7],'s':[.5,1],'y':[0,22],'to':[.8,.9,0,.95]}]),   # 주황 머리끈 → 보라
}
if __name__=='__main__':
    for cid,(base,rules) in CFG.items():recolor(base,rules).save(ART+'ch_r_'+cid+'.png');print(cid,'←',base)
    jeonghye().save(ART+'ch_r_jeonghye.png');print('jeonghye ← ch_iceF')
