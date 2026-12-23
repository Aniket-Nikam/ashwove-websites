cam=obj('Lens',B.data.cameras.new('Camera'));s.camera=cam
cam.data.clip_start=.015;cam.data.clip_end=150;cam.data.dof.use_dof=False
def pose(p,t,f,ortho=False):
 cam.location=p;cam.rotation_euler=(V(t)-V(p)).to_track_quat('-Z','Y').to_euler()
 cam.data.type='ORTHO' if ortho else 'PERSP'
 if ortho:cam.data.ortho_scale=f
 else:cam.data.lens=f
def render(tag):
 s.render.image_settings.file_format='JPEG'
 s.render.image_settings.quality=94
 s.render.resolution_x=W;s.render.resolution_y=round(W*ratio)
 s.render.filepath=str(root/out/(tag+'.jpg'))
 B.ops.render.render(write_still=True)
 print('DONE',tag,flush=True)
args=sys.argv[sys.argv.index('--')+1:]
W=int(args[0]);s.cycles.samples=int(args[1]);out=args[2];ratio=.625
(root/out).mkdir(exist_ok=True)
run('studio.py');run('route.py')
