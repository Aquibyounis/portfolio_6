import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import process from "node:process";
import { slots, beats } from "../src/scene/bleach/character.js";
const folder = resolve(process.argv[2] || "public/models/bleach");
const results = slots.map((slot, i) => {
    const file = "ichigo-" + slot + ".glb";
    const expected = beats.filter((b) => b[1] === i).map((b) => b[2]);
    const path = resolve(folder, file);
    if (!existsSync(path)) return { file, status: "absent", expected };
    try {
        const bytes = readFileSync(path);
        if (
            bytes.toString("ascii", 0, 4) !== "glTF" ||
            bytes.readUInt32LE(4) !== 2 ||
            bytes.readUInt32LE(8) !== bytes.length ||
            bytes.toString("ascii", 16, 20) !== "JSON"
        )
            throw Error("Invalid GLB 2 header");
        const json = JSON.parse(bytes.toString("utf8", 20, 20 + bytes.readUInt32LE(12)));
        const clips = (json.animations || []).filter((a) => a.channels?.length).map((a) => a.name);
        const missing = expected.filter((name) => !clips.includes(name));
        const joints = (json.skins || []).map((s) => s.joints.length);
        const external = [...(json.images || []), ...(json.buffers || [])].some(
            (v) => v.uri && !v.uri.startsWith("data:"),
        );
        const morphs = (json.meshes || []).flatMap((m) => m.extras?.targetNames || []);
        const extensions = json.extensionsRequired || [];
        return {
            file,
            status:
                missing.length || !joints.length || external || extensions.length
                    ? "review"
                    : "metadata matched",
            bytes: bytes.length,
            joints,
            morphs,
            images: json.images?.length || 0,
            materials: json.materials?.length || 0,
            clips,
            missing,
            external,
            extensions,
        };
    } catch (error) {
        return { file, status: "invalid", error: error.message };
    }
});
console.log(JSON.stringify(results, null, 2));
if (results.some((r) => r.status !== "metadata matched")) process.exitCode = 1;
