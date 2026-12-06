import raytraceCode from "./shaders/raytrace.wgsl?raw";
import displayCode from "./shaders/display.wgsl?raw";

// create a renderer that uses a compute shader to raytrace and a render pipeline to display the result
export function createRenderer({ device, context, format, width, height }) {
  // texture to store the raytraced image
  const outputTexture = device.createTexture({
    size: [width, height],
    format: "rgba8unorm",
    usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING,
  });
  const outputView = outputTexture.createView();

  // compute pipeline (raytrace the scene)
  const computePipeline = device.createComputePipeline({
    layout: "auto",
    compute: {
      module: device.createShaderModule({ code: raytraceCode }),
      entryPoint: "main",
    },
  });
  const computeBindGroup = device.createBindGroup({
    layout: computePipeline.getBindGroupLayout(0),
    entries: [{ binding: 0, resource: outputView }],
  });

  // render pipeline (display the raytraced image)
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

  // draw the raytraced image to the canvas
  function render() {
    const encoder = device.createCommandEncoder();

    const computePass = encoder.beginComputePass();
    computePass.setPipeline(computePipeline);
    computePass.setBindGroup(0, computeBindGroup);
    computePass.dispatchWorkgroups(Math.ceil(width / 8), Math.ceil(height / 8));
    computePass.end();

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