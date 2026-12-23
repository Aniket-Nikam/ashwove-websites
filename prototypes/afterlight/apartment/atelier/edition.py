import json,shutil
# Additional specular detail for the dining shots
juice=mat('Citrus vesicles','e24a12',.21,0,('ffab41',(270,260,290)),.0003)
for i in range(310):
 a=U(0,2*pi);l=U(.009,.071)
 seed=ball(juice if i%4 else pulp,(l*cos(a),l*sin(a),.0031),(.0029,.00093,.00054),cut)
 seed.rotation_euler.z=a+U(-.3,.3)
for i in range(60):
 a=U(0,2*pi);l=U(.077,.15)
 ball(ceramic,(-.63+l*cos(a),-.145+l*sin(a),.001),(.0014,.001,.00076),place)
for j in range(3):
 x=-.64+U(-.12,.12)
 grid('Olive leaf',fol,lambda u,v:(x+u*.136,-.01+j*.027+sin(pi*u)*.052*(v-.5)+.03*u,.006+.019*sin(pi*u)+.006*abs(v-.5)),25,5,place,.0005)
# Extended crockery highlights, folded linen hems and a lower raking light.
rear.data.size=1.06;rear.data.size_y=.035
rear.data.spread=.39
rear.rotation_euler=V((.52,1.5,-.08)).to_track_quat('-Z','Y').to_euler()
for v in [.065,.069,.921,.93]:
 tube(inks[5],[cloth(j/110,v) for j in range(111)],.001,place)
for i in range(112):
 x,y,z=cloth(i/112,1)
 tube(linen,[(x,y,z),(x+U(-.003,.003),y-.001,z-U(.007,.019))],.00068,place)
sockets(bronze)['Roughness'].default_value=.29
sockets(ceramic)['Roughness'].default_value=.2
sockets(red)['Sheen Weight'].default_value=.16
# Store the physical book's local-to-clip-space transform alongside each exposure.
count=360
def frame(i):
 t=100*i/count
 setup(t)
 B.context.view_layer.update()
 m=cam.calc_matrix_camera(B.context.evaluated_depsgraph_get(),x=1440,y=900) @ cam.matrix_world.inverted() @ book.matrix_world
 return [round(v,7) for row in m for v in row]
if args[3]=='matrices':
 (root.parent/'edition/reading/poses.json').write_text(json.dumps([frame(i) for i in range(361)],separators=(',',':')))
else:
 for i in range(int(args[3]),int(args[4])+1):
  if (root/out/f'{i}.jpg').exists():continue
  if shutil.disk_usage(root).free<150000000:raise RuntimeError('Disk reserve')
  frame(i)
  render(str(i))
