# 풀돌(5돌파) 각성 그림 15장 — 12/15 확정

`<id>.jpg` 832×1216 가 확정본. `gangho_15_awake.jpg` 모음, `before_after_1~3.jpg` 각성 전후 비교.

## 만든 방법
1. NovelAI **Image2Image** 에 확정 그림(`../final/`)을 올리고 **Strength 0.65, Noise 0** 으로 한 장 뽑는다. (Import Metadata 는 누르지 않는다. Draw 화면은 그림에 색을 칠하는 곳이라 쓰지 않는다. 휴대폰 화면에서 Inpaint 는 찾지 못했다.)
2. 프롬프트 = 확정 프롬프트(`../prompts_final.md`)에 `awakened form` 을 넣고 **옷 부분만** 바꾼 것. 옷은 `2::…::` 로 강조.
3. 전체를 다시 그리면 얼굴·화질이 달라지므로, 뽑힌 그림에 **확정 그림의 얼굴을 되돌려 붙인다**(`tools/awake/facefix.py`, 살빛은 새 그림 얼굴에 맞춤).
4. 인물을 오려(`mask2.py`) 등 뒤에 문양 빛·기운·빛 가루를 얹는다(`awaken.py`). 한 번에 돌리는 것은 `proc.py`.

## 정한 기준
- 노출은 **가슴 큰 인물만** 올린다: 위청랑·유소요·단채운·금아·흑련·전은자. 나머지는 옷만 화려하게.
- 수위는 어깨·가슴골·배·허벅지가 드러나는 옷까지. 유소요는 과한 판을 버리고 중간 수위로 다시 뽑았다.
- 체형을 "가는 체형"으로만 적으면 가슴이 작아진다 → `2::… medium breasts, slim waist::` 처럼 적는다(적령·소소·당화린·매설화).
- 얼굴이 떠 보이면 살빛 맞춤 세기(facefix 다섯째 값, 0.8~0.9)를 올린다. 고개 각도가 다르면 눈·입 좌표 세 쌍을 여섯째 값으로 준다(매설화).

## 인물별 옷 강조 글(확정 프롬프트에서 바꾼 핵심)
- 매설화: ornate white and crimson layered hanfu with gold plum blossom embroidery, gold plum blossom hair crown, gold shoulder ornaments
- 위청랑: off-shoulder navy blue and white chinese martial dress, bare shoulders, bare collarbone, deep cleavage cutout
- 유소요: black and white cross-collar taoist robe worn off both shoulders, cleavage, chest fully covered by robe collar, short robe top showing midriff
- 방소홍: orange and gold chest wrap top, bare shoulders, bare midriff, sheer orange silk sash
- 정혜: ornate layered white and gold ceremonial hanfu robe, golden lotus crown, gold shoulder ornaments
- 뇌소: ornate white and sky blue thunder god martial robe with silver armor plates, silver pauldron, glowing blue lightning patterns
- 청아: ornate jade green and white layered martial robe with gold bamboo embroidery, jade and gold hair crown (칼을 뽑은 판으로 확정)
- 단채운: crimson and gold strapless palace dress, bare shoulders, deep cleavage, bare midriff
- 금아: red and gold cross-collar martial crop top, bare shoulders, bare midriff, gold tiger emblem, golden gauntlets with molten engravings
- 흑련: black and crimson ornate demon empress dress, bare shoulders, deep plunging neckline, gold chains across chest
- 적령: ornate crimson and gold dunhuang style saint dancer costume, gold shoulder ornaments, layered gold necklaces, glowing crimson blood moon
- 전은자: fitted dark purple and gold qipao with bare shoulders, keyhole chest cutout, very high leg slit, gold dragon embroidery, nine white fox tails of spirit energy
- 설리: ornate white and ice blue layered hanfu robe with silver snowflake embroidery, translucent ice crystal patterns on sleeves (왕관·지팡이 없음)
- 소소: ornate patched beggar clan chief robe in brown and jade green with gold dragon embroidery, jade dragon buckle, nine cloth bags
- 당화린: ornate dark green and black tang clan master robe, bronze mechanical shoulder armor, glowing purple poison vials on belt (nothing on face 유지)

## 남은 일
- 각성 영상: `video_awake.html` — 끝 장면에 이 15장이 미리 들어 있다. fal 키를 넣고 한 명 시험 후 전부 만들기 → `awake_<id>.mp4`.
- 게임에 붙이기(5돌파 때 영상, 그 뒤 각성 그림 사용)는 아직 안 했다.
