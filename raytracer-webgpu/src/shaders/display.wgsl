@group(0) @binding(0) var tex: texture_2d<f32>;// texture to read

// vertex shader
@vertex
fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  var pos = array<vec2<f32>, 3>(// triangle vertices
    vec2<f32>(-1.0, -1.0),
    vec2<f32>( 3.0, -1.0),
    vec2<f32>(-1.0,  3.0)
  );
  return vec4<f32>(pos[i], 0.0, 1.0);// return the position of the vertex
}

// fragment shader
@fragment
fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  return textureLoad(tex, vec2<i32>(p.xy), 0);// read the color from the texture and return it
}