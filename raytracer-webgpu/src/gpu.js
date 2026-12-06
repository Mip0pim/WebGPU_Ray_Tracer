// initialize and configure WebGPU
export async function initGPU(canvas) {
  if (!navigator.gpu) {
    throw new Error("This browser does not support WebGPU");
  }

  const adapter = await navigator.gpu.requestAdapter();
  if (!adapter) {
    throw new Error("No GPU adapter found");
  }
  const device = await adapter.requestDevice();

  const context = canvas.getContext("webgpu");// get the WebGPU context from the canvas
  const format = navigator.gpu.getPreferredCanvasFormat();
  context.configure({ device, format });

  return { device, context, format };
}