"""Piezas del despiece del CV (build123d). Eje del conjunto = Z local; salida STL por material (OUT, TOL y ANG por variable de entorno)."""
from build123d import *
from math import *
import os
OUT=os.environ.get('OUT','stl'); os.makedirs(OUT,exist_ok=True)
def save(n,s): export_stl(s,f'{OUT}/{n}.stl',tolerance=float(os.environ.get('TOL',.02)),angular_tolerance=float(os.environ.get('ANG',.06))); print(n,round(s.volume),flush=True)
def lathe(p):  # perfil [(r,z)...] cerrado, girado sobre Z
    return revolve(make_face(Polyline(*[(r,0,z) for r,z in p],close=True)),Axis.Z)
def cyl(r,h,z=0): return Pos(0,0,z)*Cylinder(r,h,align=(Align.CENTER,Align.CENTER,Align.MIN))

# --- engranaje helicoidal: z=30, m=4, alfa=20, helice ~14 grados
z,m,al=30,4.0,radians(20); rp=z*m/2; rb=rp*cos(al); ra=rp+m; rf=rp-1.25*m; W=30
inv=lambda a:tan(a)-a
half=pi/(2*z)+inv(al)-.004
def flank(n=9):
    out=[]
    for i in range(n):
        r=max(rb,rf)+(ra-max(rb,rf))*i/(n-1); a=acos(min(1,rb/r)); out.append((r,half-inv(a)))
    return out
pts=[]
for k in range(z):
    c=2*pi*k/z; f=flank()
    L=[(rf,c-half-.012)]+[(r,c-t) for r,t in f]; R=[(r,c+t) for r,t in reversed(f)]+[(rf,c+half+.012)]
    pts+=[(r*cos(t),r*sin(t)) for r,t in L+R]
face=make_face(Polyline(*pts,close=True))
g=Solid.extrude_linear_with_rotation(face.face() if hasattr(face,'face') else face,(0,0,0),(0,0,W),degrees(W*tan(radians(14))/rp))
g=Part()+g
c=2.0  # chaflan de cabeza en ambos flancos
g=g&lathe([(0,0),(ra-c-.6,0),(ra+.01,c),(ra+.01,W-c),(ra-c-.6,W),(0,W)])
rim=rf-7; hub=22
rec=lambda z0,z1:cyl(rim,z1-z0,z0)-cyl(hub,z1-z0,z0)
g=g-rec(-.1,9)-rec(W-9,W+.1)
g=g+(cyl(hub,6,-6))
for k in range(6):
    a=radians(60*k+14); g=g-Pos(37*cos(a),37*sin(a),-1)*Cylinder(8.2,60)
g=g-cyl(12,80,-20)-Pos(0,12.2,0)*Box(7,7,120)
try:
    es=[e for e in g.edges().filter_by(GeomType.CIRCLE) if abs(e.radius-hub)<.01 or abs(e.radius-rim)<.01]
    inner=[e for e in es if abs(e.center().Z-9)<.01 or abs(e.center().Z-(W-9))<.01]
    g=fillet(inner,2.5)
    top=[e for e in g.edges().filter_by(GeomType.CIRCLE) if abs(e.radius-hub)<.01 and abs(e.center().Z+6)<.01]
    g=chamfer(top,1.2)
    hs=[e for e in g.edges().filter_by(GeomType.CIRCLE) if abs(e.radius-8.2)<.01]; g=chamfer(hs,.7)
except Exception as ex: print('fillet engranaje:',ex)
save('gear',g)

# --- rodamiento rigido de bolas
B=18; RO,RI=40,17; pm=28.5; rb_=6.2; N=9
def ch(r0,r1,h,c): return lathe([(r0+c,0),(r1-c,0),(r1,c),(r1,h-c),(r1-c,h),(r0+c,h),(r0,h-c),(r0,c)])
groove=revolve(Pos(pm,0,B/2)*Rot(90,0,0)*Circle(rb_+.25),Axis.Z)
save('race',Compound([ (ch(32.4,RO,B,.9)-groove).solid(), (ch(RI,24.6,B,.9)-groove).solid() ]))
balls=[Pos(pm*cos(2*pi*k/N),pm*sin(2*pi*k/N),B/2)*Sphere(rb_) for k in range(N)]
save('balls',Compound([b.solid() for b in balls]))
cage=lathe([(26.6,3.4),(30.4,3.4),(30.4,14.6),(26.6,14.6)])
for k in range(N): cage=cage-Pos(pm*cos(2*pi*k/N),pm*sin(2*pi*k/N),B/2)*Sphere(rb_+.35)
save('cage',cage)

# --- rodete axial: 23 alabes con torsion, cubo aligerado
def foil(ch_,t,cam,n=16):
    up,lo=[],[]
    for i in range(n+1):
        x=(1-cos(pi*i/n))/2; y=cam*4*x*(1-x); th=t*5*(.2969*sqrt(x)-.126*x-.3516*x*x+.2843*x**3-.1036*x**4)
        up.append(((x-.5)*ch_,(y+th)*ch_)); lo.append(((x-.5)*ch_,(y-th)*ch_))
    return up,lo
def sec(r,chord,t,cam,ang,lean):
    up,lo=foil(chord,t,cam); a=radians(ang)
    P=lambda q:(r*cos(lean)-0*q[0], r*sin(lean)+q[0]*sin(a)+q[1]*cos(a), 13+q[0]*cos(a)-q[1]*sin(a))
    u=[P(q) for q in up]; l=[P(q) for q in lo][::-1]; l[-1]=u[0]
    if True: u[-1]=l[0]
    return make_face([Spline(*u),Spline(*l)])
secs=[sec(33.5,21,.11,.09,20,0),sec(44,22,.085,.075,33,.02),sec(56,22,.065,.06,45,.05),sec(70,21,.05,.05,54,.09)]
blade=loft(secs)
tip=cyl(67,60,-20)-cyl(28,60,-20); blade=blade&tip
NB=23
save('blades',Compound([(Rot(0,0,360*k/NB)*blade).solid() for k in range(NB)]))
hubw=lathe([(19.6,-5),(26,-5),(27.2,-3.8),(27.2,3),(28.6,4.4),(31.4,4.4),(33,2.8),(33,.9),(34,0),(36,0),(37,1),(37,25),(36,26),(34,26),(33,25.1),(33,22.8),(31.4,21.2),(27.2,21.2),(27.2,29),(26,30),(19.6,30)])
save('hubw',hubw-Pos(0,19.6,0)*Box(8,7,120))

# --- eje escalonado: chavetero, collar, estriado, rosca
p=[(0,0),(10.4,0),(11.9,1.5),(11.9,36),(11.0,36.5),(11.0,38),(16,38),(16.9,39),(16.9,58),(16.1,58.5),(16.1,60),(18.6,60),(19.5,61),(19.5,95),(18.6,95.5),(18.6,97),(25,97),(26.2,98.2),(26.2,106.8),(25,108),(17.6,108.4),(17.6,110),(18.4,111),(18.4,158),(17.2,159.2),(13.6,159.8),(13.6,162),(14.2,162.6),(14.2,194),(12.8,195.4),(9.4,196),(9.4,198.5)]
zc=199.5
while zc<228: p+=[(11.2,zc+.35),(11.2,zc+.65),(9.9,zc+1.6)]; zc+=2
p+=[(9.6,zc+.6),(0,zc+.6)]
sh=lathe(p)
key=lambda L,b,r,zc,d:Pos(0,r-d,zc)*Rot(-90,0,0)*extrude(Rot(0,0,90)*SlotOverall(L,b),d+4)
sh=sh-key(26,7,11.9,18.5,3.4)-key(29,8,19.5,78,3.8)
for k in range(20):
    a=360*k/20; sh=sh-Rot(0,0,a)*Pos(14.6,0,178.5)*Box(4.2,2.3,36)
save('shaft',sh)

# --- tuerca hexagonal
H=17; hx=extrude(RegularPolygon(20.5,6),H)
hx=hx&lathe([(0,0),(17.6,0),(21,2.1),(21,H-2.1),(17.6,H),(0,H)])
bore=[(0,-1),(12.6,-1),(11.0,1.4)]; q=1.4
while q<H-2: bore+=[(11.0,q+.3),(9.9,q+1),(11.0,q+1.7)]; q+=2
bore+=[(11.0,H-1.4),(12.6,H+1),(0,H+1)]
save('nut',hx-lathe(bore))
