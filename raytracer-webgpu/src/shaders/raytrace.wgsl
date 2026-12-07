@group(0) @binding(0) var outputTex: texture_storage_2d<rgba8unorm, write>;
@group(0) @binding(1) var<storage, read> triangles: array<Triangle>;
@group(0) @binding(2) var<storage, read> lights: array<Light>;

// ---------- ESTRUCTURES ----------

struct Ray {
  origin: vec3<f32>,
  direction: vec3<f32>,
}

struct Triangle {
  v0: vec3<f32>,
  v1: vec3<f32>,
  v2: vec3<f32>,
  color: vec3<f32>
}

struct HitInfo {
  hit: bool,          // ¿hit?
  t: f32,             // distance from hit
  u: f32,             // barycentric coordinate u
  v: f32,             // barycentric coordinate v
  color: vec3<f32>,   // color of the triangle that was hit
  normal: vec3<f32>,  // normal of the triangle that was hit
}

struct Light {
  direction: vec3<f32>,
  color: vec3<f32>
}

// ---------- FUNCTIONS ----------

// ¿where is the ray point at distance t?
fn ray_at(ray: Ray, t: f32) -> vec3<f32> {
  return ray.origin + t * ray.direction;
}

// ray from camera through pixel
fn camera_ray(pixel: vec2<u32>, size: vec2<u32>) -> Ray {
  let width = f32(size.x);
  let height = f32(size.y);
  let aspect = width / height;
  let fov = radians(60.0);
  let halfH = tan(fov * 0.5);

  let px = (2.0 * (f32(pixel.x) + 0.5) / width - 1.0) * aspect * halfH;
  let py = (1.0 - 2.0 * (f32(pixel.y) + 0.5) / height) * halfH;

  var ray: Ray;
  ray.origin = vec3<f32>(0.0, 0.0, 0.0);
  ray.direction = normalize(vec3<f32>(px, py, -1.0));
  return ray;
}

// triangle collision (Möller-Trumbore)
fn hit_triangle(ray: Ray, tri: Triangle) -> HitInfo {
  var miss: HitInfo;
  miss.hit = false;
  miss.t = -1.0;
  miss.u = 0.0;
  miss.v = 0.0;
  miss.color = vec3<f32>(0.0);
  miss.normal = vec3<f32>(0.0);// normal is not used when there is no hit  

  let e1 = tri.v1 - tri.v0;
  let e2 = tri.v2 - tri.v0;
  let h = cross(ray.direction, e2);
  let a = dot(e1, h);

  if (abs(a) < 1e-8) {
    return miss;
  }

  let f = 1.0 / a;
  let s = ray.origin - tri.v0;
  let u = f * dot(s, h);
  if (u < 0.0 || u > 1.0) {
    return miss;
  }

  let q = cross(s, e1);
  let v = f * dot(ray.direction, q);
  if (v < 0.0 || u + v > 1.0) {
    return miss;
  }

  let t = f * dot(e2, q);
  if (t <= 0.0001) {
    return miss;
  }

  //calculate the normal of the triangle
  var normal = normalize(cross(e1, e2));// normal is the cross product of the two edges of the triangle
  if (dot(normal, ray.direction) > 0.0) {// if the normal is facing the ray, flip it (pointing away from the camera)
    normal = -normal;
  }

  var result: HitInfo;
  result.hit = true;
  result.t = t;
  result.u = u;
  result.v = v;
  result.color = tri.color;
  result.normal = normal;
  return result;
}

// simple shading: ambient + diffuse + shadows
fn shade(ray: Ray, hit: HitInfo) -> vec3<f32> {
  let point = ray_at(ray, hit.t);
  let normal = hit.normal;

  let ambient = vec3<f32>(0.2);
  var light_total = vec3<f32>(0.0);

  for (var i = 0u; i < arrayLength(&lights); i++) {
    let light = lights[i];

    let diffuse = max(dot(normal, light.direction), 0.0);

    // shadow ray towards THIS light
    var shadow_ray: Ray;
    shadow_ray.origin = point + normal * 0.001;
    shadow_ray.direction = light.direction;

    if (!trace(shadow_ray).hit) {
      light_total += light.color * diffuse;
    }
  }

  let final_color = hit.color * (ambient + light_total);
  return min(final_color, vec3<f32>(1.0));   // never exceed 1.0
}

// find the closest triangle hit by the ray
fn trace(ray: Ray) -> HitInfo {
  var closest: HitInfo;
  closest.hit = false;
  closest.t = 1e30;   // "infinity": any real hit will be closer

  let count = arrayLength(&triangles);
  for (var i = 0u; i < count; i++) {
    let result = hit_triangle(ray, triangles[i]);
    if (result.hit && result.t < closest.t) {
      closest = result;
    }
  }
  return closest;
}

// background color based on ray direction
fn background(ray: Ray) -> vec3<f32> {
  return vec3<f32>(0.53, 0.81, 0.92);
}

// ---------- MAIN ----------

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(outputTex);// get the size of the output texture
  if (id.x >= size.x || id.y >= size.y) {
    return;
  }

  let ray = camera_ray(id.xy, size);// get the ray from the camera through the pixel

  let result = trace(ray);// closest triangle hit by the ray

  var color: vec3<f32>;
  if (result.hit) {
    color = shade(ray, result);// shade the hit point
  } else {
    color = background(ray);
  }

  textureStore(outputTex, id.xy, vec4<f32>(color, 1.0));// write the color to the output texture
}