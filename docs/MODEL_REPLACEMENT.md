# Replacing the concept model with your real CAD

The site ships with a **procedural concept model** (22 parts built in code — no image or model files). When the team has
a real design, export it as a **GLB** and drop it in; the scroll animation, viewer, subsystem index, x-ray,
wireframe and picking all keep working because they are driven by a *manifest*, not by the geometry.

> The model on the site is labelled "Illustrative concept assembly. Final competition design in development."
> When you replace it, edit `MODEL_REVISION` (`annotation`, `disclaimer`, `file`) in
> `src/components/three/rocket/manifest.ts` so the on-site wording stays truthful — do not keep calling a real design a concept
> (or the reverse).

## 1. Quick path

1. Export a binary glTF (`.glb`) that follows the contract below.
2. Save it as `public/models/fin-tastic-concept-rev00.glb` (name is `MODEL_REVISION.file`).
3. Run `npm run dev` and open `/engineering`. The loader tries the GLB first (`SITE.rocketModel.source: 'auto'`) and
   silently falls back to the procedural model if the file is missing or invalid.
4. To make a broken file loud instead of silent, set `source: 'glb'` in `src/data/site.ts` (it then throws and the page
   shows its fallback image). Then update the on-site wording in `MODEL_REVISION` (see below).

Want a template? `npm run export:model` writes the current procedural model as a contract-conforming GLB to
`docs/samples/fin-tastic-concept-rev00.glb` (≈ 5.7 MB because its textures are embedded). Open it in Blender to see the
expected node structure. This path was tested: the exported file loads, explodes and picks correctly in the site.

## 2. The contract

**Node names.** Every part is a node named `PART_<id>`; the id must exist in the manifest. Nodes may be groups
containing many meshes — the whole subtree is the part. Extra nodes (cameras, lights, empties) are ignored.
All 22 required ids:

| Node | Label | Subsystem | Role |
| --- | --- | --- | --- |
| `PART_nose-shell` | Nose cone shell | nose | shell |
| `PART_nose-shoulder` | Nose shoulder & bulkhead | nose | internal |
| `PART_payload-tube` | Payload bay tube | payload | shell |
| `PART_payload-cradle` | Payload cradle | payload | internal |
| `PART_payload-capsule` | Illustrative payload capsule | payload | internal |
| `PART_coupler` | Coupler & bulkheads | airframe | internal |
| `PART_avionics-tube` | Avionics bay tube | avionics | shell |
| `PART_av-sled` | Avionics sled | avionics | internal |
| `PART_av-pcb` | Flight computer PCB | avionics | internal |
| `PART_av-sensors` | Sensor module | avionics | internal |
| `PART_av-battery` | Battery & tray | avionics | internal |
| `PART_recovery-tube` | Recovery bay tube | recovery | shell |
| `PART_recovery-chute` | Parachute (packed) | recovery | internal |
| `PART_recovery-cord` | Shock cord & protector | recovery | internal |
| `PART_lower-tube` | Lower airframe tube | airframe | shell |
| `PART_motor-mount` | Motor mount & centering rings | motor | internal |
| `PART_motor-casing` | Motor (exterior representation) | motor | internal |
| `PART_motor-retainer` | Aft motor retainer | motor | internal |
| `PART_fin-0` … `PART_fin-3` | Fins 1–4 | stabilization | exterior |

If a part is missing the loader throws `GLB is missing required part "PART_…"` (and, in `'auto'` mode, falls back).
If your design has a different structure (e.g. three fins, no payload), **edit the manifest** — add / remove entries
in `PARTS` (and the unit test in `manifest.test.ts`) rather than faking parts.

**Role** controls transparency: `shell` parts fade in x-ray mode, `internal` parts stay opaque and are revealed,
`exterior` parts (fins) always stay opaque.

**Axis & units.** Author the rocket with its long axis on **+Y** and the **nose toward +Y**. Radial directions are X/Z.
Units are arbitrary — the camera fit is automatic — but `explodeOffset` values in the manifest are in
"airframe radius = 1" units, so scale the model so the **body-tube outer radius ≈ 1** (or multiply the offsets).
The Blender glTF exporter's default "+Y Up" conversion is correct if you modelled with Z up and the nose along +Z.

**Assembled pose.** Model every part in its **assembled** position. You do not need to place pivots: the loader
re-centres each part's pivot to its bounding-box centre (so CAD exports with every origin at the world origin work).

**Materials.** Standard PBR (`metallicRoughness`) materials. The runtime clones them per part and drives opacity,
emissive highlighting and wireframe — do not rely on `KHR_materials_transmission` for glass; use plain alpha.
Keep textures ≤ 2048 px. Vertex colours are supported.

**Compression.** The loader uses a plain `GLTFLoader`: export **without** Draco / meshoptimizer, or register the
decoders in `loadGLBRocket` (`src/components/three/rocket/runtime.ts`).

**Budget.** Aim for < 300 k triangles and < 8 MB. The loader reports real download progress to the percentage loader.

## 3. Tuning the explosion

All per-part motion lives in the manifest (`explodeOffset`, optional `explodeRotate`, and `window: [start, end]`, the slice
of the 0–1 explode range in which that part moves — this staggering is what makes the separation sequential rather than
a uniform slide). Offsets are *added* to the assembled position, in the model's local frame. Tweak them while watching
the **Exploded inspection** slider on `/engineering`.

## 4. From Fusion 360 / Onshape / SolidWorks

1. Export STEP, import to Blender (or export glTF directly if your CAD can).
2. Group each physical component under an empty named `PART_<id>`; apply transforms; set Y-up.
3. Decimate fillets / threads — the web does not need machining detail.
4. Export → glTF Binary (.glb), "Apply modifiers", no compression.

A Blender automation script is intentionally **not** included: Blender was not available in the build environment,
and an untested script would be worse than none. `npm run export:model` is the tested template instead.

## 5. Verifying

* `/engineering` → viewer loads with the new model; try all five views, exploded, transparent exterior, wireframe.
* Homepage → scroll through all chapters; nothing should clip or leave the frame (the fit is automatic).
* In dev mode `window.__rocket` / `window.__viewer` expose the runtime for inspection in the console.
* `npm test` runs the manifest consistency checks.
