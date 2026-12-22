# jt-engine.js

`jt-engine.js` in the site root is a browser build of the private engine repo
`gyanendra2007/jyotish-tark-engine`. It exposes `window.JTE` (buildChart, buildContext, analyzeArea,
timingWindows, findYogas, ashtakavarga, charaDasha …) and uses the `window.Astronomy` the site already loads.

Rebuild after engine changes (from a folder that has both repos side by side):

```
echo 'import * as E from "../jyotish-tark-engine/src/index.js"; window.JTE = E;' > /tmp/entry.js
npx esbuild /tmp/entry.js --bundle --format=iife --minify --platform=browser --target=es2018 \
  --alias:astronomy-engine=./jyotish-tark/tools/engine/astronomy-shim.js \
  --outfile=./jyotish-tark/jt-engine.js
```

Then bump `jt-engine.js?v=N` in jt-ai.js and engine-report.html so browsers fetch the new file.
