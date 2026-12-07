import { initGPU } from "./gpu.js";
import { createRenderer } from "./renderer.js";
import { createSceneData } from "./scene.js";
import { createLightData } from "./scene.js";

const WIDTH = 800;
const HEIGHT = 450;

async function main() {
  const canvas = document.querySelector("#canvas");
  const { device, context, format } = await initGPU(canvas);

  const sceneData = createSceneData();
  const lightData = createLightData();
  const renderer = createRenderer({ device, context, format, width: WIDTH, height: HEIGHT, sceneData, lightData });
  renderer.render();
}

main().catch((e) => {
  console.error(e);
  document.body.innerHTML = `<p style="color:white">${e.message}</p>`;
});