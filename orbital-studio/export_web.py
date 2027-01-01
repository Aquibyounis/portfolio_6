import numpy as np, gzip,struct
def pack():
    target=root.parent/'public'/'orbital'
    target.mkdir(exist_ok=True)
    deps=bpy.context.evaluated_depsgraph_get()
    batches={}
    for o in scene.objects:
        if o.hide_render or o.type not in ('MESH','CURVE','FONT') or o.name.startswith('Earth |'):continue
        e=o.evaluated_get(deps)
        m=e.to_mesh()
        if not m:continue
        if len(m.vertices)==1106:
            import bmesh
            b=bmesh.new()
            bmesh.ops.create_uvsphere(b,u_segments=10,v_segments=6,radius=1)
            bmesh.ops.scale(b,vec=[max(abs(v.co[i]) for v in m.vertices) for i in range(3)],verts=list(b.verts))
            b.to_mesh(m)
            b.free()
        m.calc_loop_triangles()
        if len(m.loop_triangles):
            v=np.empty((len(m.vertices),3),'f')
            m.vertices.foreach_get('co',v.ravel())
            mat4=np.array(o.matrix_world)
            v=v@mat4[:3,:3].T+mat4[:3,3]
            ids=np.empty((len(m.loop_triangles),3),'i')
            m.loop_triangles.foreach_get('vertices',ids.ravel())
            key=o.name if o.name.startswith(('Bay_','Seal_','Gate_','Radial_')) else str(int(v[:,1].mean()//5))
            name=o.active_material.name if o.active_material else 'Ceramic enamel'
            batches.setdefault((key,name),[]).append((v,ids))
        e.to_mesh_clear()
    header=[]
    payload=[]
    for (key,name),items in batches.items():
        verts=[];indices=[];off=0
        for v,ids in items:
            verts.append(v)
            indices.append(ids+off)
            off+=len(v)
        v=np.vstack(verts)
        ids=np.vstack(indices)
        color=list(bpy.data.materials[name].diffuse_color[:3])
        header.append([key,name,color,len(v),ids.size])
        payload.extend([np.rint(v*1000).astype('<i4').tobytes(),ids.astype('<u4').tobytes()])
    h=json.dumps(header).encode()
    h+=b' '*(-len(h)%4)
    with gzip.open(target/'station.bin','wb',compresslevel=5) as out:
        out.write(struct.pack('<I',len(h))+h)
        for chunk in payload:out.write(chunk)
    report(str((len(header),sum(b[4] for b in header)//3)))
pack()


