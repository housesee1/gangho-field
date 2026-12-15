// 풀돌(5돌파) 각성 영상 움직임 지시문(영어). 시작 그림 = 지금 일러스트, 끝 그림 = 각성 일러스트(illust_v2/awake/<id>.jpg, 페이지에 미리 들어 있다).
// 12/15: "이번 각성은 좀 화려하게" → 인물마다 큰 형상(big)이 터져 나오는 절정 장면을 넣고, 빛·입자·카메라를 세게.
// 12/15 밤 3차(섞은 판): 1차는 웅장하지만 인물이 작아지고 옷이 섬광 한 번에 건너뜀, 2차는 가까운 대신 옷 갈아입기처럼 보이고 중간 모습이 어색했다 → 가까이서 기운을 모으고, 조금만 물러나 터뜨리고, 몸이 빛에 싸인 채 한 번에 바뀐 뒤 드러난다.
const K=(el,big)=>`She closes her eyes as ${el} rushes in around her in spiraling streams, whipping her hair and clothes upward, and the ground cracks under her feet. The camera starts close, then pulls back only a little as the power bursts outward in a strong shockwave, and ${big} rises behind her, filling the background. She stays large in the frame, at least half of its height. At the peak her whole body is wrapped in a bright glowing silhouette of light for a short moment, and inside that glow her outfit changes all at once into the ornate awakened outfit and ornaments of the final frame, with no half-changed outfit ever shown. The glow breaks apart into sparkles, revealing her fully transformed as the camera pushes back in. By two thirds of the clip the change is complete: she calmly opens her eyes, which keep their normal natural color, and holds the final pose while a halo pattern turns slowly behind her and glittering particles drift down.`;
module.exports={
_common:'Keep the exact anime illustration style and the same face and character identity throughout. One character only, no new people, no text, no subtitles, no logo. A dramatic power-awakening transformation in the style of a top-tier gacha game awakening animation: layered particle effects, god rays, light trails, a shockwave, a glowing halo, rich saturated glow, with strong secondary motion in hair and clothing and natural body physics. Camera: close at the start, one moderate pull-back on the burst, then a push-in for the reveal. Never a far wide shot: the character always stays the main subject and large in the frame. The awakened form of the final frame is the star of the clip: after the reveal keep effects behind and around her, never in front of her face or body, and show her whole awakened outfit clearly for at least the last third of the clip. Her eyes never glow or emit light: no glowing eyes, the eye color stays the same as in the first frame. The clip must end exactly on the pose, outfit and framing of the final frame. Hold that final frame nearly still at the end.',
maeseolhwa:K('a storm of glowing red plum petals and golden light','a great plum tree of pink and golden light in full bloom'),
wicheongrang:K('streams of blue-white starlight falling from the night sky','a great constellation of blazing blue stars with falling meteors'),
yusoyo:K('swirling black and white yin-yang currents and drifting cloud','a great rotating taiji symbol of black and white light'),
bangsohong:K('golden Buddhist light and spinning rings of prayer beads','a great golden Buddha palm of light with radiating rings'),
jeonghye:K('warm golden lotus light and rising petals','a great golden lotus of light opening its petals'),
noeso:K('crackling blue lightning and storm wind','a great dragon of blue lightning'),
cheongseong5:K('a whirlwind of green wind and bamboo leaves','a tall bamboo grove of green light with whirling wind blades'),
danchaeun:K('golden sunfire and blazing embers','a blazing golden phoenix spreading its wings before a burning sun'),
gongdong5:K('roaring flame and molten sparks','a great tiger made of flame and molten gold'),
heukryeon:K('violet-black demonic flame and black lotus petals','a great black lotus unfolding with wings of violet-black flame'),
blood5:K('crimson mist and glowing red silk ribbons','a great crimson blood moon wrapped in spiraling ribbons of red light'),
jeoneunja:K('whirling gold coins, dice and violet light','nine great white fox tails of spirit light'),
ice5:K('freezing mist and glittering frost crystals','a great snowflake crystal with a swirl of ice shards and frost flowers'),
beggar5:K('a coiling dragon of green wind','a great green dragon of wind coiling skyward'),
tang5:K('purple poison mist and glinting silver needles','a great bronze mechanical peacock tail of blades with purple butterflies')};
