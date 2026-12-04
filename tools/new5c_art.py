# 신규 ★5 3기 15명의 임시 인게임 도트: 같은 문파 여성 도트의 옷 색만 일러스트 쪽으로 바꿔 art/ch_n_<id>.png 로 쓴다(임시 — 특징 찍기는 나중에)
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from foe_art import load,recolor,save,cloth
# id: (바탕 도트, 옷 색상(도), 채도 배율·더하기, 밝기 배율)
T={'seodohwa':('huaF',338,.75,.1,1.08),'wicheongrang':('jongF',228,1.3,.15,.62),'yusoyo':('wudangF',215,.25,0,1.12),'bangsohong':('gongdongF',26,1.5,.2,1.1),
   'myoeum':('emeiF',272,.45,.05,1.12),'biyeon':('kunlunF',205,.5,.05,1.12),'sodam':('cheongseongF',105,1.0,.1,.72),'danchaeun':('jeomchangF',352,1.2,.15,.82),
   'gwakdan':('gongdongF',24,1.1,.15,.55),'mukran':('demonF',275,.6,0,.34),'hongra':('bloodF',356,1.3,.2,.95),'jeoneunja':('sadoF',8,1.1,.2,.6),
   'donga':('iceF',205,.2,0,1.2),'churyeong':('beggarF',282,.7,.1,.62),'dangsua':('girl',135,1.1,.2,.5,31)}
def run():
    for id,t in T.items():
        b,h,sm,sa,vm=t[:5];y0=t[5] if len(t)>5 else 22
        if not os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','art','ch_'+b+'.png')):print('바탕 없음',b);continue
        save(recolor(load(b),cloth(lambda H,S,V,y,h=h,sm=sm,sa=sa,vm=vm,y0=y0:(h,min(1,S*sm+sa),min(1,V*vm)) if y>=y0 and S>.12 else None)),'n_'+id)
    print(len(T),'명')
if __name__=='__main__':run()
