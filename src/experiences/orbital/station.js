import * as T from "three";
import { categories, hall, rooms } from "./route.js";
export async function loadStation(signal, source = "/orbital/expedition.bin") {
    const res = await fetch(source, { signal });
    if (!res.ok) throw Error("Station unavailable");
    const buffer = await new Response(res.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
    signal.throwIfAborted();
    const size = new DataView(buffer).getUint32(0, true);
    const list = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, size)));
    const station = new T.Group(),
        doors = [],
        floaters = [],
        chunks = [],
        materials = new Map();
    let offset = 4 + size;
    for (const [key, name, rgb, n, count] of list) {
        const geometry = new T.BufferGeometry();
        const positions = Float32Array.from(new Int32Array(buffer, offset, n * 3), (v) => v * 0.001);
        offset += n * 12;
        geometry.setAttribute("position", new T.BufferAttribute(positions, 3));
        geometry.setIndex(new T.BufferAttribute(new Uint32Array(buffer, offset, count), 1));
        offset += count * 4;
        geometry.computeVertexNormals();
        if (!materials.has(name)) {
            const color = new T.Color(...rgb);
            const metal = /titanium|blue|ochre/i.test(name);
            const mat = new T.MeshStandardMaterial({
                color,
                metalness: metal ? 0.38 : 0.09,
                roughness: metal ? 0.44 : 0.79,
                side: T.DoubleSide,
            });
            if (/Opal|Status/.test(name)) mat.emissive.copy(color).multiplyScalar(1.8);
            else
                mat.onBeforeCompile = (shader) => {
                    shader.vertexShader =
                        "varying vec3 vHull;\n" +
                        shader.vertexShader.replace(
                            "#include <begin_vertex>",
                            "#include <begin_vertex>\nvHull=position;",
                        );
                    shader.fragmentShader =
                        "varying vec3 vHull;\n" +
                        shader.fragmentShader.replace(
                            "#include <color_fragment>",
                            `#include <color_fragment>
 vec3 p=floor(vHull*340.);
 float grain=fract(52.982*fract(dot(p,vec3(.06711,.005837,.03123))));
 float dirt=smoothstep(.6,1.,sin(vHull.x*6.+vHull.y*4.)*cos(vHull.z*9.));
 diffuseColor.rgb*=.90+.095*grain-.085*dirt;`,
                        );
                };
            if (name.startsWith("Window")) {
                mat.transparent = true;
                mat.opacity = 0.107;
                mat.depthWrite = false;
            }
            materials.set(name, mat);
        }
        const mesh = new T.Mesh(geometry, materials.get(name));
        station.add(mesh);
        if (key.startsWith("Float_")) floaters.push([mesh, Number(key.split("_")[1])]);
        else if (key.startsWith("Gate_")) {
            const [, x, y, q, sign] = key.split("_").map(Number);
            doors.push({
                mesh,
                center: new T.Vector3(x, y, 0),
                a: (q * Math.PI) / 2,
                id: x + ":" + y,
                locked: x === 2 && (y === 23 || y === 53),
                sign,
                slide: 0,
            });
        } else {
            geometry.computeBoundingBox();
            chunks.push(mesh);
        }
    }
    return { station, doors, chunks, floaters };
}
export function dispose(group) {
    group.traverse((o) => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
    });
}
export function display(room, index) {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 680;
    const ctx = canvas.getContext("2d");
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    const panel = new T.Mesh(new T.PlaneGeometry(2.98, 1.69), new T.MeshBasicMaterial({ map: texture }));
    panel.position.set(...room.screen);
    panel.rotation.set(Math.PI / 2, 0, 0);
    panel.rotateY(-room.angle);
    if (!index) panel.scale.setScalar(1.05);
    ctx.fillStyle = "#081623";
    ctx.fillRect(0, 0, 1200, 680);
    function line(text, x, y, size, color = "#e7edf1", font = "Manrope") {
        ctx.font = "600 " + size + "px " + font + ", sans-serif";
        ctx.fillStyle = color;
        ctx.fillText(text, x, y, 1110);
    }
    line(
        "ORBITAL    /    " +
            (room.sector ?? "HATCH").toUpperCase() +
            " — " +
            String(index).padStart(2, "0") +
            "                                    ●  ONLINE",
        48,
        65,
        29,
        "#8bcabb",
        "monospace",
    );
    line(room.title, 45, 160, 68);
    if (!index || room === hall) {
        (room === hall ? rooms.slice(1, 8) : categories.slice(1)).forEach((r, i) => {
            const x = i % 2 ? 620 : 48,
                y = 196 + Math.floor(i / 2) * 60;
            ctx.fillStyle = "#173249";
            ctx.fillRect(x, y, 535, 57);
            line(
                (room === hall ? "P" + String(i + 1).padStart(2, "0") : String(i + 1).padStart(2, "0")) +
                    "   " +
                    r.title,
                x + 16,
                y + 40,
                29,
            );
        });
    } else {
        let y = 231;
        for (const para of room.lines) {
            let row = "";
            for (const word of para.split(" ")) {
                if (y > 510) break;
                if ((row + word).length > 52) {
                    line(row, 48, y, 34);
                    row = "";
                    y += 48;
                }
                row += word + " ";
            }
            if (y <= 510) line(row, 48, y, 34);
            y += 61;
        }
        ctx.fillStyle = "#b3ddca";
        ctx.fillRect(48, 552, 1104, 90);
        line(
            room.lock
                ? "E / UNLOCK"
                : room.scope
                  ? "ALIGN TELESCOPE   ↗"
                  : index === 14
                    ? "COMMS   /   RELEASE AIRLOCK   ↗"
                    : "OPEN RECORD   ↗",
            72,
            612,
            38,
            "#102437",
        );
    }
    return panel;
}
