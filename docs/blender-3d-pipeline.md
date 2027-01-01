# Clarimed — Blender 3D Anatomy `.glb` Drop-In Guide

Clarimed includes a built-in volumetric 360° 3D Male/Female rig (`ParametricHuman3D.tsx`) so you can test live body personalization immediately at ₱0 cost. Whenever you are ready to upgrade to photorealistic medical anatomy meshes (like Zygote Body / BioDigital), drop your Blender `.glb` exports into `public/models/` and Clarimed will load them automatically.

---

## 1. Free Open-Licensed 3D Sources
- **MPFB2 (MakeHuman Plugin for Blender 4.x):** CC0 / open-licensed parametric male & female human bodies with built-in Age, Weight, Height, and Muscle morph targets.
- **BodyParts3D (DBCLS):** CC-BY-SA anatomical organs (heart, arteries, veins, kidneys, ribcage) that can be positioned inside the MPFB2 body shell in Blender.

---

## 2. File Paths Clarimed Auto-Detects
Place your exported files here:
- `public/models/male-anatomy.glb`
- `public/models/female-anatomy.glb`

No code changes are needed—`GlbAnatomyLoader.tsx` checks for these files automatically and switches from the procedural rig to your `.glb` model as soon as they exist.

---

## 3. Recommended Shape Key (Morph Target) Names
In Blender, name your body-shell Shape Keys as follows so Clarimed's **My Body Profile** sliders drive them automatically:

| Shape Key Name | Driven By |
| :--- | :--- |
| `Weight_Slim` | Lower BMI range |
| `Weight_Heavy` | Higher BMI range |
| `Age_Senior` | Age 55 → 85+ |

---

## 4. Export Settings (Keep Fast for Mobile Phones!)
In Blender: **File → Export → glTF 2.0 (.glb)**:
- Format: **glTF Binary (.glb)**
- Include: **Shape Keys** enabled
- Compression: Enable **Draco mesh compression** (target under **3–5 MB** per `.glb` so mobile load times stay fast).
- Set outer skin/body mesh material to **Alpha Blend** (`opacity ~0.25`) so internal organs remain clearly visible from 360°.
