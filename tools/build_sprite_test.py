# sprite_test.html 만들기: 한 명(진무결)의 인게임 도트를 OpenAI 그림 API로 새로 그려 보는 시험 페이지.
# 일러스트(생김새)와 기존 도트 한 장(배치·그림체)을 본보기로 같이 보낸다. 키는 페이지에서 사용자가 직접 넣는다.
import base64,io,os,sys
from PIL import Image
P=os.path.dirname(os.path.abspath(__file__))+'/../'
il=Image.open(P+'illust/jinmugyeol.webp').convert('RGBA');il.thumbnail((768,1152));b=io.BytesIO();il.save(b,'PNG');IL=base64.b64encode(b.getvalue()).decode()
sp=Image.open(P+'art/ch_huaD.png').convert('RGBA');w,h=sp.size;k=min(1024//w,1536//h);ref=Image.new('RGBA',(1024,1536),(0,0,0,0));ref.paste(sp.resize((w*k,h*k),Image.NEAREST),((1024-w*k)//2,(1536-h*k)//2));b=io.BytesIO();ref.save(b,'PNG');RF=base64.b64encode(b.getvalue()).decode()
html=open(P+'tools/sprite_test_tpl.html',encoding='utf-8').read().replace('__IL__',IL).replace('__RF__',RF)
open(P+'sprite_test.html','w',encoding='utf-8').write(html);print('sprite_test.html',len(html)//1024,'KB · 기준 시트',w,h,'×',k)
