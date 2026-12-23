stock=mat('Cotton rag','fef4df',.83,0,('fbf4e3',(110,180,104)),.00013)
sheet=grid('Letterpress',stock,page,80,12,book,.0008)
uv=sheet.data.uv_layers.new()
for i,l in enumerate(sheet.data.loops):
 a=l.vertex_index%81/80
 uv.data[i].uv=(a if e>0 else 1-a,l.vertex_index//81/12)
for j in range(15):
 box(inks[5],(.134*e,-.16906,.011+.002*j),(.254,.00017,.00014),0,book)
