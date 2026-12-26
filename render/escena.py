"""Escena de estudio del despiece. Uso: blender -b -P escena.py -- salida.png ancho alto muestras [wide|tall] [t 0..1 | anim]"""
import bpy,sys,os
from math import *
from mathutils import Vector,Matrix
a=sys.argv[sys.argv.index('--')+1:]; out,WX,HY,SP=a[0],int(a[1]),int(a[2]),int(a[3]); mode=a[4] if len(a)>4 else 'wide'; ANIM=len(a)>5 and a[5]=='anim'; T=1 if ANIM else float(a[5]) if len(a)>5 else 1
STL=os.environ.get('OUT','stl')
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
def mat(name,col,rough,metal=1,aniso=0,bevel=.45,bump=0,coat=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree
    b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); I=b.inputs
    I['Base Color'].default_value=(*col,1); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal
    if coat: I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.12
    if aniso:
        I['Anisotropic'].default_value=aniso; t=nt.nodes.new('ShaderNodeTangent'); t.direction_type='RADIAL'; t.axis='Z'; nt.links.new(t.outputs[0],I['Tangent'])
    if bevel:
        v=nt.nodes.new('ShaderNodeBevel'); v.samples=6; v.inputs['Radius'].default_value=bevel; nt.links.new(v.outputs[0],I['Normal'])
    # micro variacion de rugosidad
    n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=.09; n.inputs['Detail'].default_value=6
    r=nt.nodes.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value=rough*.82; r.inputs['To Max'].default_value=rough*1.2
    c=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(c.outputs['Object'],n.inputs['Vector']); nt.links.new(n.outputs[0],r.inputs['Value']); nt.links.new(r.outputs[0],I['Roughness'])
    return m
M={'gear':mat('naranja',(.95,.14,.006),.27,.8,.45,.5,coat=.3),
   'steel':mat('acero',(.60,.61,.62),.24,1,.6),
   'dark':mat('acero oscuro',(.33,.34,.36),.30,1,.5),
   'chrome':mat('bola',(.78,.79,.80),.05,1,0,0),
   'brass':mat('laton',(.80,.56,.24),.28,1,.2),
   'ti':mat('titanio',(.52,.52,.53),.27,1,0,.3)}
AX=78
G=[('gear',0,[('gear','gear')],14),('bearing',104,[('race','steel'),('balls','chrome'),('cage','brass')],0),('wheel',186,[('blades','ti'),('hubw','steel')],14),('shaft',282,[('shaft','steel')],14),('nut',552,[('nut','dark')],12)]
# posicion montada (t=0) para la animacion
A0={'gear':176,'bearing':210,'wheel':237,'shaft':170,'nut':372}
for g,x,ps,rot in G:
    X=A0[g]+(x-A0[g])*T
    for f,mt in ps:
        bpy.ops.wm.stl_import(filepath=f'{STL}/{f}.stl'); o=bpy.context.object
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.0008); bpy.ops.object.mode_set(mode='OBJECT')
        bpy.ops.object.shade_smooth_by_angle(angle=radians(24)); o.data.materials.append(M[mt]); o['g']=g
        o.matrix_world=Matrix.Translation((X,0,AX))@Matrix.Rotation(radians(90),4,'Y')@Matrix.Rotation(radians(rot+90),4,'Z')
# suelo
bpy.ops.mesh.primitive_plane_add(size=20000); fl=bpy.context.object
fm=bpy.data.materials.new('suelo'); fm.use_nodes=True; b=next(n for n in fm.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=(.70,.715,.73,1); b.inputs['Roughness'].default_value=.55; b.inputs['Specular IOR Level'].default_value=.25; fl.data.materials.append(fm)
# mundo y luces
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(.86,.9,.95,1); bg.inputs[1].default_value=.36
def area(p,t,sx,sy,e,c=(1,1,1)):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=e; l.color=c; o=bpy.data.objects.new('a',l); S.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); return o
def flag(p,t,sx,sy,k):
    bpy.ops.mesh.primitive_plane_add(size=1); o=bpy.context.object; o.scale=(sx,sy,1); o.location=p; o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    m=bpy.data.materials.new('f'); m.use_nodes=True; b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=(k,k,k,1); b.inputs['Roughness'].default_value=1; o.data.materials.append(m); o.visible_camera=False; o.visible_shadow=False; o.visible_diffuse=False
C=(280,0,60)
area((120,320,900),C,900,380,1.35e7)                      # principal, cenital trasera
area((-700,-260,420),(60,0,70),220,700,3.6e6,(1,.97,.93)) # cara frontal
area((700,-900,260),(330,0,60),1000,90,2.6e6,(.93,.97,1)) # tira larga lateral
flag((150,-700,-0+520),C,1500,150,.02); flag((-420,-620,300),(60,0,60),160,700,.02)
# camara
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); S.camera=co; cam.clip_end=50000; cam.sensor_width=36
az,el,D,tg,lens={'wide':(50,23,2100,(290,0,70),118),'tall':(25,50,2300,(285,0,62),138)}[mode]
az,el=radians(az),radians(el); d=Vector((-cos(az)*cos(el),-sin(az)*cos(el),sin(el))); co.location=Vector(tg)+d*D; q=(-d).to_track_quat('-Z','Y'); co.rotation_euler=q.to_euler(); cam.lens=lens
cam.shift_x=float(os.environ.get('SHX',0)); cam.shift_y=float(os.environ.get('SHY',0))
S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=SP; S.cycles.use_adaptive_sampling=True; S.cycles.adaptive_threshold=.012; S.cycles.use_denoising=True; S.cycles.denoiser='OPENIMAGEDENOISE'
S.cycles.max_bounces=8; S.cycles.sample_clamp_indirect=8; S.render.resolution_x=WX; S.render.resolution_y=HY; S.render.resolution_percentage=100
vt=[i.identifier for i in S.view_settings.bl_rna.properties['view_transform'].enum_items]
try: S.view_settings.view_transform='Khronos PBR Neutral'
except TypeError as e: print(e)
S.view_settings.exposure=float(os.environ.get('EXP',0)); S.render.image_settings.file_format='PNG'; S.render.filepath=out
S.render.threads_mode='FIXED'; S.render.threads=int(os.environ.get('TH',13))
from bpy_extras.object_utils import world_to_camera_view as wc
bpy.context.view_layer.update()
for g,x,ps,rot in G:
    for nm,p in (('c',(x,0,AX)),('top',(x+12,0,AX+30)),('bot',(x+12,0,AX-30))):
        v=wc(S,co,Vector(p)); print('PT',g,nm,round(v.x*100,2),round((1-v.y)*100,2))
if ANIM:
    N=40; S.frame_start,S.frame_end=int(a[6]),int(a[7]); S.render.use_persistent_data=True; S.cycles.seed=3
    for o in [o for o in S.objects if o.get('g')]:
        g=o['g']; x1=o.location.x; x0=A0[g]
        for f in range(N+1):
            u=f/N; e=1-(1-u)**3.2 if u<1 else 1
            o.location.x=x0+(x1-x0)*e; o.keyframe_insert('location',index=0,frame=f)
    bpy.ops.render.render(animation=True)
else: bpy.ops.render.render(write_still=True)
