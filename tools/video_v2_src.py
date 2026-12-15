# 영상 재료: illust_v2/final 의 원본 PNG(832×1216)를 JPEG로(화질 94). 자르지 않는다 — 영상의 시작·끝 장면으로 그대로 쓴다.
import glob,os
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))+'/../';os.makedirs(D+'video_v2_src',exist_ok=True)
ID={'maeseolhwa':'maeseolhwa','wicheongrang':'wicheongrang','yusoyo':'yusoyo','bangsohong':'bangsohong','jeonghye':'jeonghye','noeso':'noeso','cheonga':'cheongseong5','danchaeun':'danchaeun','geuma':'gongdong5','heukryeon':'heukryeon','jeokryeong':'blood5','jeoneunja':'jeoneunja','seolri':'ice5','soso':'beggar5','danghwarin':'tang5'}
for f in sorted(glob.glob(D+'illust_v2/final/*.png')):
    cid=ID[os.path.basename(f).split('_')[1]];Image.open(f).convert('RGB').save(D+'video_v2_src/'+cid+'.jpg',quality=94);print(cid,os.path.getsize(D+'video_v2_src/'+cid+'.jpg')//1024,'KB')
