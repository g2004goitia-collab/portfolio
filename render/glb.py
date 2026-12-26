"""Junta los STL de piezas.py en un GLB para la web y hornea su oclusión ambiental en un atlas.
Uso: OUT=<stl> blender -b -P glb.py -- salida.glb ao.png [lado]"""
import bpy,sys,os
from math import radians
a=sys.argv[sys.argv.index('--')+1:]; out,ao=a[0],a[1]; N=int(a[2]) if len(a)>2 else 2048; STL=os.environ['OUT']
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; O=[]
G={'gear':0,'race':1,'balls':1,'cage':1,'blades':2,'hubw':2,'shaft':3,'nut':4}
for f in G:
    bpy.ops.wm.stl_import(filepath=f'{STL}/{f}.stl'); o=bpy.context.object; o.name=f; o.data.name=f; O.append(o)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.0008); bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.shade_smooth_by_angle(angle=radians(28))
def todos():
    for o in O: o.select_set(True)
    bpy.context.view_layer.objects.active=O[0]
todos(); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=radians(50),island_margin=.0015,area_weight=0); bpy.ops.object.mode_set(mode='OBJECT')
im=bpy.data.images.new('ao',N,N); im.colorspace_settings.name='Non-Color'
m=bpy.data.materials.new('m'); m.use_nodes=True; t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=im; m.node_tree.nodes.active=t
for o in O: o.data.materials.clear(); o.data.materials.append(m); o.location.x=G[o.name]*2000
w=bpy.data.worlds.new('w'); S.world=w; w.light_settings.distance=70
S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=48; S.render.threads_mode='FIXED'; S.render.threads=12; S.render.bake.margin=6
todos(); bpy.ops.object.bake(type='AO'); im.filepath_raw=ao; im.file_format='PNG'; im.save()
for o in O: o.location.x=0
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=False,export_materials='NONE',export_texcoords=True,export_apply=True)
print('OK',sum(len(o.data.polygons) for o in O))
