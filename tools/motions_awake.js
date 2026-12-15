// 풀돌(5돌파) 각성 영상 움직임 지시문(영어). 시작 그림 = 지금 일러스트, 끝 그림 = 각성 일러스트(illust_v2/awake/<id>.jpg, 페이지에 미리 들어 있다).
// 12/15: "이번 각성은 좀 화려하게" → 인물마다 큰 형상(big)이 터져 나오는 절정 장면을 넣고, 빛·입자·카메라를 세게.
const K=(el,big)=>`She closes her eyes as ${el} rushes in from every direction in huge spiraling streams, whipping her hair and clothes upward. The energy compresses into a blinding sphere of light around her, the ground shatters and debris floats upward, then it detonates in a massive shockwave of light that fills the whole screen. Out of the blast ${big} erupts behind her, towering over the scene. Inside the radiance her outfit and ornaments transform piece by piece into the ornate awakened form in bursts of sparkling light, a vast glowing mandala halo unfolds and rotates behind her, and she calmly opens her eyes, which keep their normal natural color. Countless glittering particles rain down as the light settles and she stands transformed.`;
module.exports={
_common:'Keep the exact anime illustration style and the same face and character identity throughout. One character only, no new people, no text, no subtitles, no logo. A spectacular, cinematic power-awakening transformation in the style of a top-tier gacha game ultimate animation: dense layered particle effects, lens flares, god rays, volumetric light, light trails, glowing magic circles, screen-filling flashes, and strong secondary motion in hair and clothing with natural body physics. Dynamic camera: slow dramatic push-in while the energy gathers, a fast pull-back with camera shake on the explosion, then a slow rising orbit as the transformation completes. Rich saturated colors and high contrast glow. Her eyes never glow or emit light: no glowing eyes, no light beams from the eyes, the eye color stays the same as in the first frame. The clip must end exactly on the pose, outfit and framing of the final frame.',
maeseolhwa:K('a storm of glowing red plum petals and golden light','a colossal plum tree made of pink and golden light, bursting into full bloom'),
wicheongrang:K('streams of blue-white starlight falling from the night sky','an immense constellation of blazing stars and a rain of meteors'),
yusoyo:K('swirling black and white yin-yang currents and drifting cloud','a gigantic rotating taiji symbol of black and white light'),
bangsohong:K('golden Buddhist light and spinning rings of prayer beads','a giant golden Buddha palm of light with radiating rings'),
jeonghye:K('warm golden lotus light and rising petals','an enormous golden lotus opening its thousand petals of light'),
noeso:K('crackling blue lightning and storm wind','a roaring dragon of blue lightning and thunder drums of light'),
cheongseong5:K('a whirlwind of green wind and bamboo leaves','a soaring bamboo grove of green light and a cyclone of wind blades'),
danchaeun:K('golden sunfire and blazing embers','a blazing golden phoenix spreading its wings in front of a burning sun'),
gongdong5:K('roaring flame and molten sparks','a roaring tiger made of flame and molten gold'),
heukryeon:K('violet-black demonic flame and black lotus petals','a giant black lotus unfolding with huge wings of violet-black flame'),
blood5:K('crimson mist and glowing red silk ribbons','a huge crimson blood moon wrapped in spiraling ribbons of red light'),
jeoneunja:K('whirling gold coins, dice and violet light','nine giant white fox tails of spirit light and a fountain of gold coins'),
ice5:K('freezing mist and glittering frost crystals','a colossal snowflake crystal and a blizzard of ice shards and frost flowers'),
beggar5:K('a coiling dragon of green wind','an enormous green dragon of wind coiling around her and roaring skyward'),
tang5:K('purple poison mist and glinting silver needles','a giant bronze mechanical peacock tail of blades, with a swarm of purple butterflies')};
