// 풀돌(5돌파) 각성 영상 움직임 지시문(영어). 시작 그림 = 지금 일러스트, 끝 그림 = 각성 일러스트(illust_v2/awake/<id>.jpg, 페이지에 미리 들어 있다).
// 12/15: "이번 각성은 좀 화려하게" → 인물마다 큰 형상(big)이 터져 나오는 절정 장면을 넣고, 빛·입자·카메라를 세게.
// 12/15 밤: 매설화 시험 결과 카메라가 너무 물러나 인물이 작아지고 옷 바뀌는 과정이 안 보였다 → 가까이서 옷이 바뀌는 것을 보여 주고, 큰 형상은 등 뒤의 은은한 빛(big)으로 줄였다.
const K=(el,big)=>`She closes her eyes as ${el} swirls in around her, lifting her hair and clothes. The camera stays close on her, framing her from the thighs up the whole time. A soft wave of light rises from her feet up over her body, and where the light passes, her old outfit dissolves into sparkles and the new ornate awakened outfit and ornaments of the final frame appear piece by piece on her body: first the skirt and sash, then the top and sleeves, then the shoulder ornaments and hair ornaments. Her figure stays large and clearly visible through the whole change and is never covered by a flash. Behind her ${big} glows softly and a round halo pattern fades in. By two thirds of the clip the change is complete: she calmly opens her eyes, which keep their normal natural color, and holds the final pose while glittering particles drift down.`;
module.exports={
_common:'Keep the exact anime illustration style and the same face and character identity throughout. One character only, no new people, no text, no subtitles, no logo. An elegant magical outfit transformation in the style of a top-tier gacha game awakening animation: sparkling particles, soft god rays, light trails and a glowing halo, with strong secondary motion in hair and clothing and natural body physics. Camera: stays near the character in a medium shot, only a gentle slow push-in, no wide shot, no big pull-back, no camera shake. The character always fills most of the frame. The awakened form of the final frame is the star of the clip: keep effects behind and around her, never in front of her face or body, and show her whole awakened outfit clearly for at least the last third of the clip. Her eyes never glow or emit light: no glowing eyes, the eye color stays the same as in the first frame. The clip must end exactly on the pose, outfit and framing of the final frame. Hold that final frame nearly still at the end.',
maeseolhwa:K('a storm of glowing red plum petals and golden light','a faint glowing plum tree of pink light'),
wicheongrang:K('streams of blue-white starlight falling from the night sky','a faint glowing constellation of blue stars'),
yusoyo:K('swirling black and white yin-yang currents and drifting cloud','a softly turning taiji symbol of light'),
bangsohong:K('golden Buddhist light and spinning rings of prayer beads','a soft golden ring of prayer-bead light'),
jeonghye:K('warm golden lotus light and rising petals','a softly opening golden lotus of light'),
noeso:K('crackling blue lightning and storm wind','thin arcs of blue lightning'),
cheongseong5:K('a whirlwind of green wind and bamboo leaves','faint glowing bamboo of green light'),
danchaeun:K('golden sunfire and blazing embers','a soft golden sun disc with phoenix feathers of light'),
gongdong5:K('roaring flame and molten sparks','a soft ring of flame and golden sparks'),
heukryeon:K('violet-black demonic flame and black lotus petals','a softly opening black lotus with violet glow'),
blood5:K('crimson mist and glowing red silk ribbons','a soft crimson moon'),
jeoneunja:K('whirling gold coins, dice and violet light','faint white fox tails of spirit light'),
ice5:K('freezing mist and glittering frost crystals','a softly glowing snowflake crystal'),
beggar5:K('a coiling dragon of green wind','a thin dragon of green wind'),
tang5:K('purple poison mist and glinting silver needles','a faint fan of bronze blades and a few purple butterflies')};
