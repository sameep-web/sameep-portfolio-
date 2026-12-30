from PIL import Image
from pathlib import Path
p=Path('/mnt/data/workv8/assets/illustrated-walking-crowd.webp')
im=Image.open(p).convert('RGBA')
w,h=im.size
# Overlapping slices keep different groups of pedestrians visually distinct.
starts=[0,145,300,455,600]
for i,x in enumerate(starts,1):
    crop=im.crop((x,0,min(x+300,w),h))
    crop.save(f'/mnt/data/workv8/assets/crowd-group-{i}.webp','WEBP',quality=94,method=6)

html=Path('/mnt/data/workv8/index.html')
s=html.read_text()
old='''        <div class="closing-crowd-back" aria-hidden="true"></div>
        <div class="closing-crowd-haze" aria-hidden="true"></div>
        <div class="closing-walker-lane closing-walker-lane-back" aria-hidden="true">
          <img class="closing-crowd-animation crowd-animation-back" src="assets/illustrated-walking-crowd.webp" alt="" loading="lazy" decoding="async" draggable="false">
        </div>
        <div class="closing-subject-shadow" aria-hidden="true"></div>
        <img class="closing-subject" src="assets/sameep-outro-portrait.png" alt="Sameep standing still as people walk around him" loading="lazy" decoding="async">
        <div class="closing-walker-lane closing-walker-lane-front" aria-hidden="true">
          <img class="closing-crowd-animation crowd-animation-front" src="assets/illustrated-walking-crowd.webp" alt="" loading="lazy" decoding="async" draggable="false">
        </div>'''
new='''        <div class="closing-crowd-back" aria-hidden="true"></div>
        <div class="closing-crowd-haze" aria-hidden="true"></div>
        <div class="live-pedestrian-lane lane-depth-1" aria-hidden="true"><img src="assets/crowd-group-1.webp" alt=""><img src="assets/crowd-group-4.webp" alt=""></div>
        <div class="live-pedestrian-lane lane-depth-2" aria-hidden="true"><img src="assets/crowd-group-2.webp" alt=""><img src="assets/crowd-group-5.webp" alt=""></div>
        <div class="closing-subject-shadow" aria-hidden="true"></div>
        <img class="closing-subject" src="assets/sameep-outro-portrait.png" alt="Sameep standing still as people walk around him" loading="lazy" decoding="async">
        <div class="live-pedestrian-lane lane-depth-3" aria-hidden="true"><img src="assets/crowd-group-3.webp" alt=""><img src="assets/crowd-group-1.webp" alt=""></div>
        <div class="live-pedestrian-lane lane-depth-4" aria-hidden="true"><img src="assets/crowd-group-5.webp" alt=""><img src="assets/crowd-group-2.webp" alt=""></div>'''
if old not in s: raise SystemExit('old HTML block not found')
html.write_text(s.replace(old,new))

css=Path('/mnt/data/workv8/styles.css')
with css.open('a') as f:
 f.write(r'''

/* V8.2 — independently moving pedestrian groups. The central portrait remains still. */
.closing-crowd-back{background-image:none!important;background:radial-gradient(ellipse at 50% 65%,#30312f 0%,#1a1b19 55%,#111210 100%)!important;animation:none!important}
.live-pedestrian-lane{position:absolute;inset:0;overflow:hidden;pointer-events:none;isolation:isolate}
.live-pedestrian-lane img{position:absolute;display:block;width:clamp(250px,31vw,470px);height:auto;max-width:none;object-fit:contain;filter:grayscale(1) contrast(1.22) brightness(.94);will-change:transform;user-select:none;-webkit-user-drag:none}
.lane-depth-1{z-index:1;opacity:.62}
.lane-depth-1 img{bottom:19%;animation:pedestrian-cross-right 24s linear infinite}
.lane-depth-1 img:nth-child(1){animation-delay:-16s;width:clamp(220px,27vw,410px)}
.lane-depth-1 img:nth-child(2){animation-delay:-4s;width:clamp(245px,29vw,440px);bottom:16%}
.lane-depth-2{z-index:2;opacity:.78}
.lane-depth-2 img{bottom:9%;animation:pedestrian-cross-left 21s linear infinite}
.lane-depth-2 img:nth-child(1){animation-delay:-12s;width:clamp(270px,34vw,510px)}
.lane-depth-2 img:nth-child(2){animation-delay:-1s;width:clamp(230px,28vw,420px);bottom:13%}
.lane-depth-3{z-index:4;opacity:.88}
.lane-depth-3 img{bottom:-4%;animation:pedestrian-cross-right 18s linear infinite}
.lane-depth-3 img:nth-child(1){animation-delay:-10s;width:clamp(300px,38vw,570px)}
.lane-depth-3 img:nth-child(2){animation-delay:-2s;width:clamp(260px,32vw,480px);bottom:-1%}
.lane-depth-4{z-index:4;opacity:.78}
.lane-depth-4 img{bottom:-2%;animation:pedestrian-cross-left 23s linear infinite}
.lane-depth-4 img:nth-child(1){animation-delay:-18s;width:clamp(270px,34vw,510px)}
.lane-depth-4 img:nth-child(2){animation-delay:-7s;width:clamp(300px,36vw,540px);bottom:1%}
@keyframes pedestrian-cross-right{from{transform:translate3d(-115%,0,0)}to{transform:translate3d(360%,0,0)}}
@keyframes pedestrian-cross-left{from{transform:translate3d(360%,0,0) scaleX(-1)}to{transform:translate3d(-115%,0,0) scaleX(-1)}}
.closing-crowd-scene.is-live .live-pedestrian-lane img{animation-play-state:running}
@media(max-width:800px){.live-pedestrian-lane img{width:clamp(230px,55vw,360px)}.lane-depth-3 img,.lane-depth-4 img{width:clamp(250px,62vw,390px)}}
@media(max-width:540px){.live-pedestrian-lane img{width:72vw}.lane-depth-3 img,.lane-depth-4 img{width:82vw}.lane-depth-1{opacity:.48}.lane-depth-4{opacity:.66}}
@media(prefers-reduced-motion:reduce){.live-pedestrian-lane img{animation:none!important;display:none!important}}
''')
