import raytraceCode from "./shaders/raytrace.wgsl?raw";
import displayCode from "./shaders/display.wgsl?raw";

export function createRenderer({ device, context, format, width, height, sceneData, lightData }) {
  // texture to store the output of the ray tracing
  const outputTexture = device.createTexture({
    size: [width, height],
    format: "rgba8unorm",
    usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING,
  });
  const outputView = outputTexture.createView();

  // triangle buffer to store the scene data
  const triangleBuffer = device.createBuffer({
    size: sceneData.byteLength,
    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(triangleBuffer, 0, sceneData);

  // light buffer to store the light data
  const lightBuffer = device.createBuffer({
    size: lightData.byteLength,
    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(lightBuffer, 0, lightData);

  // compute pipeline (ray tracing)
  const computePipeline = device.createComputePipeline({
    layout: "auto",
    compute: {
      module: device.createShaderModule({ code: raytraceCode }),
      entryPoint: "main",
    },
  });
  const computeBindGroup = device.createBindGroup({
    layout: computePipeline.getBindGroupLayout(0),
    entries: [
      { binding: 0, resource: outputView },
      { binding: 1, resource: { buffer: triangleBuffer } },
      { binding: 2, resource: { buffer: lightBuffer } },
    ],
  });

  // render pipeline (display the output texture)
  const displayModule = device.createShaderModule({ code: displayCode });
  const displayPipeline = device.createRenderPipeline({
    layout: "auto",
    vertex: { module: displayModule, entryPoint: "vs" },
    fragment: { module: displayModule, entryPoint: "fs", targets: [{ format }] },
    primitive: { topology: "triangle-list" },
  });
  const displayBindGroup = device.createBindGroup({
    layout: displayPipeline.getBindGroupLayout(0),
    entries: [{ binding: 0, resource: outputView }],
  });

  // main render function
  function render() {
    const encoder = device.createCommandEncoder();

    const computePass = encoder.beginComputePass();
    computePass.setPipeline(computePipeline);
    computePass.setBindGroup(0, computeBindGroup);
    computePass.dispatchWorkgroups(Math.ceil(width / 8), Math.ceil(height / 8));
    computePass.end();

    // render pass to display the output texture
    const renderPass = encoder.beginRenderPass({
      colorAttachments: [
        {
          view: context.getCurrentTexture().createView(),
          loadOp: "clear",
          storeOp: "store",
        },
      ],
    });
    renderPass.setPipeline(displayPipeline);
    renderPass.setBindGroup(0, displayBindGroup);
    renderPass.draw(3);
    renderPass.end();

    device.queue.submit([encoder.finish()]);
  }

  return { render };
}