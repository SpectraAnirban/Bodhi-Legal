# Bodhi-Legal
React 3d app

## Statue model

Lady Justice is a 3D model rendered with three.js / @react-three/fiber
(`src/components/Statue3D.jsx`). It loads `public/models/lady-justice.glb`,
a web-optimised copy of the 50 MB source model (fewer triangles, 2048px WebP
textures, meshopt compression). To rebuild it from the source file:

```
npx gltf-transform optimize Lady_Justice_Statue.glb public/models/lady-justice.glb --compress meshopt --simplify-ratio 0.1 --simplify-error 0.0005 --texture-compress webp --texture-size 2048
```

If WebGL is unavailable or the model fails to load, the 2D statue
(`src/components/Statue.jsx`, `public/images/justice.png`) is shown instead.
If the model faces the wrong way, change `FACING` in `Statue3D.jsx`.
