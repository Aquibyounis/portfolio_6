# Phase 4 asset review and shot sheet

## Rights and quality gate

No third-party model was downloaded, bought or imported. Blender 5.0.1 reported an empty Bleach directory. There are zero verified character models, weapon files, character Blender sources or character actions. The names below describe the interface only.

- [Soul Reaper](https://www.cgtrader.com/3d-models/character/fantasy-character/ichigo-kurosaki-bleach-3d-model), [Bankai](https://www.cgtrader.com/3d-models/character/fantasy-character/ichigo-kurosaki-bankai-3d-model) and [Ultimate Hollow](https://www.cgtrader.com/3d-models/character/fantasy-character/ultimate-hollow-ichigo-3d-model) advertise rigging and editable Blender files. All three displayed Royalty Free. [CGTrader terms](https://www.cgtrader.com/pages/terms-and-conditions) distinguish incorporated uses from extractable files. A public GLB can be downloaded directly. No permission for that distribution or the underlying likeness was verified.
- [Rigged catalog](https://www.cgtrader.com/rigged-3d-models/bleach) lists multiple sellers. Check each individual license. The [TYBW listing](https://sketchfab.com/3d-models/ichigo-kurosaki-49615f60004c433daeaf3468631ec4ac) was inaccessible in the research browser.
- [Marianozi’s Sinegami](https://sketchfab.com/3d-models/ichigo-kurosaki-sinegami-395fe371606e4742b3ec5fe74641a5bc) advertises a free download and 115.1k triangles. [fritzzologue’s mask](https://sketchfab.com/3d-models/hollow-mask-ichigo-bleach-5f31ae3fcdbe4c069babcee591d8d047) is a separate prop candidate. Neither established an authorized, matched production rig. No verified human or Mugetsu rig was found.
- [Meshy image workflow](https://help.meshy.ai/en/articles/9996860-how-to-use-meshy-image-to-3d) and [rigging](https://docs.meshy.ai/en/api/rigging) were reviewed as possible tools. No artwork was uploaded. Generated output would still need face, hand, topology, weights, texture and rights review.

[Tripo rigging](https://www.tripo3d.ai/features/ai-auto-rigging) and [Adobe Mixamo](https://helpx.adobe.com/si/creative-cloud/faq/mixamo-faq.html) offer possible rigging workflows for supplied humanoid meshes. Neither establishes permission for this likeness. CGTrader pages resolved on recheck. Sketchfab access was inconsistent, so treat earlier listing details as leads only. No authentication or external upload was performed.

Seller claims are unverified. Visual fidelity, rig hierarchy, skin weights, UVs, actual polygon counts, texture maps, facial keys and motion compatibility remain uninspected.

## Handoff

1. Ask the seller or commissioned artist for the original Blender rig, textures and action tracks, proof of character authorization and written permission for modification, animation and unauthenticated public GLB hosting. Save the license, attribution and source archive privately. Supply the authorized source files as attachments for character work. Keep unapproved files out of public.
2. For a finished export, use metres, feet at origin, approximately two metres tall, facing +Z in glTF. Bind weapon meshes to the hand sockets inside each relevant file. Export baked named actions as binary glTF with embedded textures, four influences, skins and morphs. Use ordinary uncompressed glTF until decoder support is tested. Match adjacent clip endpoints. The adapter replaces surface materials with basic toon shading. Review transparency, texture color and silhouettes after import.
3. Place cleared exports in public/models/bleach/ using the filenames below. Optional standalone props go in weapons/zangetsu.glb and weapons/tensa-zangetsu.glb. Those two standalone files are reserved for authoring and are not loaded independently.
4. Run the inventory command from the repository root. Compare bone names, actions, morphs, influences and textures against the source. Inspect poses in Blender before deployment.

```powershell
& "C:\Program Files\Blender Foundation\Blender 5.0\blender.exe" --background --factory-startup --disable-autoexec --python-exit-code 1 --python tools/inspect_glb.py -- public/models/bleach
```

5. Restart Vite or rebuild after adding files. Vite indexes GLB names at startup. Stage requests the active slot on demand. Check the network panel and canvas data-actor for failed loads. Recheck all contacts and intermediate frames in both directions. The adapter briefly blends adjacent actions in the same file. It cannot automatically retarget or normalize rigs.

## Timeline and missing clip inventory

The scroll clock ranges from 0 through 8. Each section starts at its integer label. Offset within the section is divided by its measured height. The longer desktop skills section uses a sticky panel to hold the frame during the approach. Native scrolling remains available. Reverse seeking recomputes camera and action data directly. Ambient audio is off by default.

| Beat | Sequence and visual action                       | Expected character file                             | Missing clip names                                   |
| ---- | ------------------------------------------------ | --------------------------------------------------- | ---------------------------------------------------- |
| 0    | The Awakening ? rooftop title                    | ichigo-base.glb                                     | OpenEyes, Idle, Walk                                 |
| 1    | The Journey ? tracking panorama                  | ichigo-base.glb then ichigo-soul-reaper.glb at 1.56 | Run, Sprint, FlashStep, Draw                         |
| 2    | Shikai ? moon and engineering title              | ichigo-shikai.glb from 1.84                         | Release, Stance, Prepare                             |
| 3    | Bankai ? Flip assembles experience               | ichigo-bankai.glb from 2.68                         | Transform, Look                                      |
| 4    | Hollow ? ink spirit opens its eye and approaches | ichigo-hollow.glb from 3.53                         | Mask, Reach, Dash, Dodge, Block, Jump, Rotate, Clash |
| 5    | The Battle ? research comparison                 | ichigo-hollow.glb                                   | Charge, Lunge, Swing, Cast, Land, Recover            |
| 6    | Getsuga Tensho ? project reveal                  | ichigo-hollow.glb                                   | Stance                                               |
| 7    | Beyond Limits ? AI ambition                      | ichigo-vasto-lorde.glb from 6.53                    | Ascend, Look                                         |
| 8    | Mugetsu ? monochrome contact                     | ichigo-mugetsu.glb from 7.49                        | Final                                                |

These names are sampling contracts. No animation data is included for the character. The mixer pauses actions, sets local times explicitly, and blends a previous compatible clip at its endpoint for the first sixth of the next cue. New slots load on first request and remain in memory through stage teardown. There is no transition rig or guaranteed continuity across files.

## Camera and compositing

The keys in src/scene/bleach/camera.js specify beat, eye XYZ, target XYZ, vertical field of view and roll. The controller interpolates positions with smoothstep and uses quaternion slerp between rolled look-at orientations. The camera focus distance tracks the interpolated target. Focus is metadata only. The 3D pass contains the basin and particles. The rooftop, ink artwork, opponent and HTML use separate screen-space transforms, so their apparent movement is directed independently from the same clock.

At 4.63 the eye recoils, the fracture appears and a GLSL ring expands. At 5.035 inert copies of the battle panel cover its live HTML. At 5.16 the Cast cue, camera impulse, CSS slash, audio transient and two opposing polygons meet. They clear by 5.75. For taller panels the live text stays visible. At 7.35 a clipping mask removes the AI copy as the shader adds dark flecks. Atmosphere, speed rays and the crimson trail use UV distance fields. Glows are local CSS shadows. Occasional noise bursts are generated in Web Audio on user opt-in. Long jumps suppress audio.

## Remaining production work

Character modeling, expressions, clothing and hair, attack choreography and contact testing remain blocked. The original spirit is a standalone graphic. There is no finished two-character fight, bone-bound trail, physical interface grab, character outline pass, rack focus, depth-of-field pass, mesh dissolve or selective bloom. The actor and camera paths need framing and contact checks once real geometry exists. The synthetic bone test cannot verify skinning or likeness.
