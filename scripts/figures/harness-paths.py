"""Generate the animated "one path vs many" figure in
src/content/posts/bitter-lesson-in-harness-design/index.md.

Prints the <svg> to stdout; paste it over the existing one. The seed keeps
the paths stable between runs. Timing notes go to stderr.

    python3 scripts/figures/harness-paths.py > /tmp/paths.svg
"""
import random, math, sys
def f(x): return f"{x:.2f}".rstrip('0').rstrip('.')
def segs(pts,T):
    out=[]
    for i in range(len(pts)-1):
        p0=pts[i-1] if i>0 else pts[i]; p1=pts[i]; p2=pts[i+1]; p3=pts[i+2] if i+2<len(pts) else pts[i+1]
        c1=(p1[0]+(p2[0]-p0[0])/T, p1[1]+(p2[1]-p0[1])/T)
        c2=(p2[0]-(p3[0]-p1[0])/T, p2[1]-(p3[1]-p1[1])/T)
        out.append((p1,c1,c2,p2))
    return out
def d_of(sg):
    d=f"M{f(sg[0][0][0])} {f(sg[0][0][1])}"
    for _,c1,c2,p2 in sg: d+=f" C{f(c1[0])} {f(c1[1])} {f(c2[0])} {f(c2[1])} {f(p2[0])} {f(p2[1])}"
    return d
def length(sg):
    L=0
    for p1,c1,c2,p2 in sg:
        prev=p1
        for k in range(1,41):
            t=k/40; u=1-t
            x=u**3*p1[0]+3*u*u*t*c1[0]+3*u*t*t*c2[0]+t**3*p2[0]
            y=u**3*p1[1]+3*u*u*t*c1[1]+3*u*t*t*c2[1]+t**3*p2[1]
            L+=math.hypot(x-prev[0],y-prev[1]); prev=(x,y)
    return L

random.seed(11)
W=[133,255,377,499]; cols=[(20,124),(142,246),(264,368),(386,490),(508,612)]
G=(252,268)
variants=[[0,1,2,3,4],[0,1,2,1,2,3,4],[0,1,2,3,4,3,4],[0,1,2,3,4],[0,1,2,1,2,3,4,3,4],[0,1,2,3,4],[0,1,2,3,4,3,4],[0,1,2,3,4],[0,1,2,1,2,3,4],[0,1,2,3,4],[0,1,2,3,4,3,4,3,4],[0,1,2,3,4],[0,1,2,1,2,3,4],[0,1,2,3,4]]
runs=[]
for seq in variants:
    pts=[(random.uniform(30,60),random.uniform(200,320))]
    for i,s in enumerate(seq):
        a,b=cols[s]
        k=random.choice([1,2]) if s==0 else 1
        for _ in range(k):
            pts.append((random.uniform(a+24,b-24),random.uniform(196,324)))
        if i+1<len(seq):
            nxt=seq[i+1]; w=W[min(s,nxt)]; d=1 if nxt>s else -1
            gy=random.uniform(G[0]+3,G[1]-3)
            pts += [(w-12*d,gy),(w,gy),(w+12*d,gy)]
    pts.append((random.uniform(580,606),random.uniform(210,300)))
    sg=segs(pts,8); runs.append((d_of(sg),length(sg)))

V=210.0           # px per second: time on screen stands for compute spent
WF_LEN=540.0; WF_DUR=WF_LEN/V; WF_GAP=0.22
GV_GAP=0.2; HOLD=2.0; FADE=0.6
ends=[i*GV_GAP+L/V for i,(_,L) in enumerate(runs)]+[13*WF_GAP+WF_DUR]
T=round(max(ends)+HOLD,2)
def kt(*xs): return ';'.join(f(x/T) for x in xs)
def draw(L,a,b):
    return (f'<animate attributeName="stroke-dashoffset" values="{f(L)};{f(L)};0;0" keyTimes="{kt(0,a,b,T)}" dur="{T}s" repeatCount="indefinite"/>')
def head(d,a,b,cls):
    return (f'<circle r="2.8" class="{cls}" opacity="0"><animateMotion path="{d}" keyPoints="0;0;1;1" keyTimes="{kt(0,a,b,T)}" calcMode="linear" dur="{T}s" repeatCount="indefinite"/>'
            f'<animate attributeName="opacity" values="0;1;0" keyTimes="{kt(0,a,b)}" calcMode="discrete" dur="{T}s" repeatCount="indefinite"/></circle>')
fade=f'<animate attributeName="opacity" values="1;1;0" keyTimes="0;{f((T-FADE)/T)};1" dur="{T}s" repeatCount="indefinite"/>'

o=[]
o.append('<svg viewBox="0 0 640 400" role="img" aria-label="Animated. Top: a human-designed workflow; fourteen runs follow one another along the same fixed track and finish together. Bottom: a governed harness with five states and gates between them; fourteen runs fan out, double back and take longer, each tracing its own path, all passing through the gates.">')
# --- workflow ---
o.append('<text x="20" y="18" class="t">Human-designed workflow</text><text x="620" y="18" text-anchor="end" class="t3">14 runs · 1 path</text>')
xs=[44,152,260,368,476,584]; labels=['start','1','2','3','4','end']
wf=f'M{xs[0]} 64 H{xs[-1]}'
o.append(f'<path d="{wf}" class="track"/>')
o.append(f'<g class="hx-static"><path d="{wf}" class="fixed"/></g>')
o.append(f'<g class="hx-anim">{fade}<path d="{wf}" class="fixed" stroke-dasharray="{f(WF_LEN)}" stroke-dashoffset="{f(WF_LEN)}">{draw(WF_LEN,0,WF_DUR)}</path></g>')
heads=''.join(head(wf,i*WF_GAP,i*WF_GAP+WF_DUR,'wf-head') for i in range(14))
o.append(f'<g class="hx-anim">{heads}</g>')
for x,l in zip(xs,labels):
    o.append(f'<circle cx="{x}" cy="64" r="21" class="node"/><text x="{x}" y="68" text-anchor="middle" class="t3">{l}</text>')
o.append('<line x1="20" y1="112" x2="620" y2="112" class="rule"/>')
# --- governed ---
o.append('<text x="20" y="140" class="t">Governed harness</text><text x="620" y="140" text-anchor="end" class="t3">14 runs · 14 paths</text>')
for w in W:
    o.append(f'<path d="M{w} 172 V{G[0]-6} M{w} {G[1]+6} V354" class="wall"/>')
    o.append(f'<path d="M{w-5} {G[0]-6} H{w+5} M{w-5} {G[1]+6} H{w+5}" class="gate"/>')
for (a,b),n in zip(cols,['explore','propose','awaiting','execute','verify']):
    o.append(f'<text x="{(a+b)/2}" y="376" text-anchor="middle" class="t3">{n}</text>')
o.append('<g class="hx-static">'+''.join(f'<path d="{d}" class="run"/>' for d,_ in runs)+'</g>')
anim=[]
for i,(d,L) in enumerate(runs):
    a=i*GV_GAP; b=a+L/V
    anim.append(f'<path d="{d}" class="run" stroke-dasharray="{f(L)}" stroke-dashoffset="{f(L)}">{draw(L,a,b)}</path>')
for i,(d,L) in enumerate(runs):
    a=i*GV_GAP; b=a+L/V
    anim.append(head(d,a,b,'gv-head'))
o.append(f'<g class="hx-anim">{fade}{"".join(anim)}</g>')
o.append('<path d="M70 214 C95 205 115 200 129 198" class="deny"/><text x="133" y="203" text-anchor="middle" class="t acc-t x">✕</text>')
o.append('<text x="133" y="164" text-anchor="middle" class="t3 acc-t">jumping a wall: denied</text>')
o.append('</svg>')
sys.stdout.write(''.join(o) + '\n')
print('cycle',T,'s; workflow run',round(WF_DUR,2),'s; governed runs',round(min(L for _,L in runs)/V,2),'-',round(max(L for _,L in runs)/V,2),'s', file=sys.stderr)
