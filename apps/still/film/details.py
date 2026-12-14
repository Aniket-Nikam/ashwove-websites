"""Three branches from the final camera pose. Use the same staging directory as render.py."""
from pathlib import Path
exec(Path(__file__).with_name('render.py').read_text(encoding='utf-8-sig').split('# Stream into')[0])
# Retain fine grain for the close view.
leather=mats['leather_white'].node_tree
leather.nodes.get('Bump').inputs['Strength'].default_value=.56
leather.nodes.get('Bump').inputs['Distance'].default_value=.0025
place(1)
origin=cam.location.copy()
forward=cam.rotation_euler.to_matrix()@Vector((0,0,-1))
wide=cam.data.lens
# Positions and targets in Blender coordinates, then focal length in mm.
views=[
 ((13.05,-1.85,2.68),(12.48,.01,2.89),36),
 ((13.23,-2.68,2.28),(13.62,-1.54,2.06),46),
 ((14.88,-3.10,1.69),(13.87,-2.04,1.54),45)
]
def detail(i,t):
 end,target,lens=views[i]
 u=t*t*(3-2*t)
 eye=origin.lerp(Vector(end),u)
 focus=(origin+forward*5).lerp(Vector(target),u)
 cam.location=eye
 cam.rotation_euler=(focus-eye).to_track_quat('-Z','Y').to_euler()
 cam.data.lens=wide+(lens-wide)*u
 cam.data.dof.use_dof=True
 cam.data.dof.focus_distance=(eye-focus).length
 cam.data.dof.aperture_fstop=32-26*u
# Stream into a single short-GOP film. Only one intermediate is kept.
os.makedirs('public',exist_ok=True)
frames=144
enc=subprocess.Popen(['ffmpeg','-loglevel','error','-n','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','-','-an','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-c:v','libx264','-threads','3','-preset','fast','-crf','17','-g','6','-bf','0','-movflags','+faststart','public/details.mp4'],stdin=subprocess.PIPE)
try:
 for i in range(frames):
  detail(i//48,(i%48)/47)
  render('detail-frame')
  with open('detail-frame.jpg','rb') as f:enc.stdin.write(f.read())
  if i%24==0:print('frame',i,flush=True)
finally:
 enc.stdin.close()
 if enc.wait():raise RuntimeError('encode failed')
