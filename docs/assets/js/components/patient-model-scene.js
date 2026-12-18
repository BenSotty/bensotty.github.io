// 3D scene of the patient model (patient-model.js), with three.js.
// A spine of 24 segments (5 lumbar, 12 thoracic, 7 cervical vertebrae), between the pelvis and the head.
// Each exercise has its settings in docs/_data/exercises/<key>.json, written in the figure by patient-model.html:
// - view: "front", or "profile-right" (seen from the side, looking to the right of the screen);
// - posture: "standing", or "seated" (on a stool, hips and knees at 90°, feet on the ground);
// - poses: in degrees, the tilt of the pelvis, the spine by region, both arms, both elbows, both wrists, and each leg ("right", "left":
//   the right leg is the one nearest to the camera in "profile-right"), with the flexion of its hip and its knee.
//   They are added to the natural stance of the posture: the curves of the back (lumbar lordosis, thoracic
//   kyphosis, cervical lordosis), elbows and wrists slightly bent, and the hips and knees of the posture;
// - duration of the loop (s), poses, and steps: the pose to reach at each moment of the loop (% of the duration),
//   and how to reach it ("ease"): "in-out" by default, slow at both ends; "in", faster and faster, as a leg
//   that falls; "out", slower and slower, as a leg that rises. An "in" step followed by an "out" step goes on
//   without stopping, at the same speed, when their durations are in the ratio of their angles;
// - caption: the word under the model, which follows the sign of an angle of the pose ("arms", or a region of
//   the spine): "forward" while it is positive, "backward" while it is negative.
// Without an exercise, the model stands still, seen from the front.
// The reader cannot move the model: no control reacts to the mouse or to touch.
import {
  BoxGeometry,
  CircleGeometry,
  CylinderGeometry,
  DirectionalLight,
  Euler,
  Group,
  HemisphereLight,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  Quaternion,
  Scene,
  ShadowMaterial,
  SphereGeometry,
  Vector3,
  WebGLRenderer
} from 'three';

const DEG = Math.PI / 180;

// Turn of the camera and the lights around the model: the model faces the camera in "front",
// and faces the right of the screen in "profile-right"
const VIEWS = {
  front: { yaw: 0 },
  'profile-right': { yaw: -Math.PI / 2 }
};

// Height of the hips above the ground, point the camera looks at, its distance, and the natural stance
// (degrees), to which the angles of the poses are added: the flexion of the hips and the knees, and the curves
// of the back. "pelvis" tilts the base of the spine forward, as the sacrum; the lumbar lordosis (negative)
// then brings it back, the thoracic kyphosis (positive) forward, and the cervical lordosis (negative) puts the
// head upright: their sum is 0. Seated, the pelvis tilts less forward, and the lordoses are flatter.
const POSTURES = {
  standing: {
    hipHeight: 0.95,
    target: [0, 0.88, 0],
    distance: 3.9,
    hips: 0,
    knees: 0,
    spine: { pelvis: 14, lumbar: -28, thoracic: 32, cervical: -18 }
  },
  seated: {
    hipHeight: 0.508,
    target: [0, 0.76, 0.12],
    distance: 2.75,
    hips: 90,
    knees: 90,
    spine: { pelvis: 6, lumbar: -14, thoracic: 26, cervical: -18 }
  }
};

// Elbows and wrists never locked: slight bend at rest (degrees), to which those of the poses are added.
// The wrists bend the hands toward the palm, which faces the thigh when the arms hang.
const RELAXED = { elbows: 12, wrists: 12 };

// The legs of the model, in the order addModel builds them: its right leg is on the -x side
const LEG_SIDES = ['right', 'left'];

// Spine, from the bottom (L5) to the top (C1): number of segments and height of each
const SPINE_REGIONS = [
  { zone: 'lumbar', count: 5, height: 0.036 },
  { zone: 'thoracic', count: 12, height: 0.025 },
  { zone: 'cervical', count: 7, height: 0.018 }
];

// Arms hanging along the body, slightly forward from the vertical (radians)
const ARMS_DOWN = { spine: {}, arms: 0.04 };

// Ways to go from one pose to the next, from a progress from 0 to 1 between two steps. "in" and "out" are
// cubic: the speed changes a lot, from almost still at one end to three times the mean speed at the other.
const EASINGS = {
  'in-out': (mix) => MathUtils.smoothstep(mix, 0, 1),
  in: (mix) => mix ** 3,
  out: (mix) => 1 - (1 - mix) ** 3
};

// Pose of the model at a progress from 0 to 1 of the loop of an exercise (docs/_data/exercises/<key>.json):
// between two steps, it goes from the pose of the first to the pose of the second, with the easing of the second.
// A pose gives, in degrees: the tilt of the pelvis (positive: forward, anteversion; negative: backward,
// retroversion), which carries the spine but not the legs, the angle of each region of the spine, shared by its vertebrae (positive:
// flexion, bending forward), the angle of the arms from the vertical (positive: forward), the bend of the elbows
// and of the wrists, and for each leg, the flexion of its hip (positive: the thigh goes forward; negative: backward, in extension)
// and of its knee (positive: the shin goes backward).
function poseAt(exercise, progress) {
  const at = progress * 100;
  const steps = exercise.steps;
  const next = Math.max(1, steps.findIndex((step) => step.at > at));
  const from = exercise.poses[steps[next - 1].pose];
  const to = exercise.poses[steps[next].pose];
  const ease = EASINGS[steps[next].ease] || EASINGS['in-out'];
  const mix = ease(MathUtils.clamp((at - steps[next - 1].at) / (steps[next].at - steps[next - 1].at), 0, 1));
  const angle = (start, end) => MathUtils.lerp(start || 0, end || 0, mix) * DEG;
  const spine = {};
  const legs = {};

  for (const { zone } of SPINE_REGIONS) {
    spine[zone] = angle(from.spine?.[zone], to.spine?.[zone]);
  }
  for (const side of LEG_SIDES) {
    legs[side] = {
      hip: angle(from.legs?.[side]?.hip, to.legs?.[side]?.hip),
      knee: angle(from.legs?.[side]?.knee, to.legs?.[side]?.knee)
    };
  }
  return {
    pelvis: angle(from.pelvis, to.pelvis),
    spine,
    arms: angle(from.arms, to.arms),
    elbows: angle(from.elbows, to.elbows),
    wrists: angle(from.wrists, to.wrists),
    legs
  };
}

const MAX_FPS = 30;

// Light intensities of the original model (three.js r128), converted to the physical lights of three.js today
const LEGACY_LIGHT = Math.PI;

export function drawPatientModel(figure) {
  const canvas = figure.querySelector('.patient-model-canvas');
  const stage = canvas.parentElement;
  const exercise = readExercise(figure);

  if (exercise === null) {
    figure.dataset.state = 'error';
    return;
  }

  const view = VIEWS[exercise.view] || VIEWS.front;
  const posture = POSTURES[exercise.posture] ? exercise.posture : 'standing';
  let renderer;

  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    figure.dataset.state = 'error';
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setClearColor(0, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.05, 50);
  const framing = POSTURES[posture];
  const target = new Vector3(...framing.target);

  camera.position.copy(target).add(new Vector3(0, 0.22, framing.distance).applyAxisAngle(new Vector3(0, 1, 0), view.yaw));
  camera.lookAt(target);
  addLights(scene, view.yaw);
  addFloor(scene);

  const model = addModel(scene, framing.hipHeight, framing);

  if (posture === 'seated') {
    addStool(scene, framing.hipHeight);
  }

  const render = () => {
    renderer.render(scene, camera);
    figure.dataset.state = 'ready';
  };
  const resize = () => {
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    camera.aspect = stage.clientWidth / stage.clientHeight;
    camera.updateProjectionMatrix();
  };

  if (!exercise.steps) {
    applyPose(scene, model, ARMS_DOWN);
    new ResizeObserver(() => {
      resize();
      render();
    }).observe(stage);
    return;
  }

  const caption = figure.querySelector('.patient-model-caption');
  const showCaption = (pose) => {
    if (!caption || !exercise.caption) {
      return;
    }

    const angle = exercise.caption.angle === 'arms' ? pose.arms : pose.spine[exercise.caption.angle];
    const text = angle >= 0 ? exercise.caption.forward : exercise.caption.backward;

    if (caption.textContent !== text) {
      caption.textContent = text;
    }
  };

  // The loop only runs while the model is on screen, at 30 frames per second at most: enough for a slow
  // movement, and half the work of the screen rate for small devices
  let start = performance.now();
  let frame = null;
  let lastRender = 0;
  const tick = (now) => {
    frame = requestAnimationFrame(tick);
    if (now - lastRender < 1000 / MAX_FPS) {
      return;
    }
    lastRender = now;
    const pose = poseAt(exercise, ((now - start) / 1000 / exercise.duration) % 1);

    applyPose(scene, model, pose);
    showCaption(pose);
    render();
  };

  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && frame === null) {
      start = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!entry.isIntersecting && frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
    }
  }).observe(figure);
}

// Settings of the exercise, written in the figure by patient-model.html from docs/_data/exercises/<key>.json.
// Without an exercise, the model stands still, seen from the front. Null if the settings cannot be read.
function readExercise(figure) {
  const settings = figure.querySelector('.patient-model-exercise');

  if (!figure.dataset.exercise) {
    return {};
  }
  try {
    return JSON.parse(settings.textContent);
  } catch {
    return null;
  }
}

// Lights on the side of the camera: they turn with it around the model
function addLights(scene, yaw) {
  const lights = new Group();

  lights.rotation.y = yaw;
  scene.add(lights);
  lights.add(new HemisphereLight(0xfff4e6, 0x6b5a48, 0.75 * LEGACY_LIGHT));

  const sun = new DirectionalLight(0xffffff, 1.05 * LEGACY_LIGHT);

  sun.position.set(2.2, 4, 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -1.5, right: 1.5, top: 2.5, bottom: -0.5, near: 0.5, far: 10 });
  sun.shadow.bias = -0.0004;
  lights.add(sun);

  const fill = new DirectionalLight(0xdfe6ff, 0.35 * LEGACY_LIGHT);

  fill.position.set(-3, 2, -2);
  lights.add(fill);
}

// Soft shadow on the ground, with no visible floor
function addFloor(scene) {
  const floor = new Mesh(new CircleGeometry(2, 64), new ShadowMaterial({ opacity: 0.22 }));

  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
}

// Matte cream body, joints in the green of the site, light stool
function modelMaterials() {
  return {
    body: new MeshStandardMaterial({ color: 0xede6da, roughness: 0.9 }),
    joints: new MeshStandardMaterial({ color: 0x61b5a8, roughness: 0.7 }),
    stool: new MeshStandardMaterial({ color: 0xcfc6b8, roughness: 0.9 })
  };
}

let materials;

function addMesh(parent, mesh, [x, y, z] = [0, 0, 0]) {
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

const sphere = new SphereGeometry(1, 28, 18);

// A part of the body: a sphere stretched along each axis
function part(parent, material, [rx, ry, rz], position) {
  addMesh(parent, new Mesh(sphere, material), position).scale.set(rx, ry, rz);
}

// A joint: the parts and joints added to it turn with it
function joint(parent, [x, y, z] = [0, 0, 0]) {
  const group = new Group();

  group.position.set(x, y, z);
  parent.add(group);
  return group;
}

// The model faces +z. Returns its joints, to pose it, and the natural stance of its posture (radians).
function addModel(scene, hipHeight, posture) {
  materials ??= modelMaterials();

  const { body, joints } = materials;
  const root = joint(scene, [0, hipHeight, 0]);
  const legs = [];

  for (const side of [-1, 1]) {
    const hip = joint(root, [side * 0.095, 0, 0]);
    const knee = joint(hip, [0, -0.44, 0]);
    const ankle = joint(knee, [0, -0.42, 0]);

    part(hip, joints, [0.058, 0.058, 0.058]);
    part(hip, body, [0.068, 0.2, 0.07], [0, -0.22, 0]);
    part(knee, joints, [0.046, 0.046, 0.046]);
    part(knee, body, [0.052, 0.19, 0.054], [0, -0.205, 0]);
    part(ankle, joints, [0.034, 0.034, 0.034]);
    part(ankle, body, [0.046, 0.03, 0.115], [0, -0.058, 0.05]);
    legs.push({ hip, knee, side: LEG_SIDES[legs.length] });
  }

  const pelvis = joint(root);

  part(pelvis, body, [0.17, 0.095, 0.115], [0, 0.035, 0.01]);

  const { vertebrae, top, topHeight, shoulders } = addSpine(pelvis);
  const head = joint(top, [0, topHeight, 0]);

  part(head, body, [0.095, 0.118, 0.105], [0, 0.11, 0.035]);
  part(head, body, [0.02, 0.026, 0.022], [0, 0.095, 0.142]);

  const stance = {
    hips: posture.hips * DEG,
    knees: posture.knees * DEG,
    elbows: RELAXED.elbows * DEG,
    wrists: RELAXED.wrists * DEG,
    spine: Object.fromEntries(Object.entries(posture.spine).map(([zone, angle]) => [zone, angle * DEG]))
  };

  return { legs, pelvis, vertebrae, arms: addArms(shoulders), stance };
}

// Vertebrae, each one in the joint of the one below. Returns them, the top one,
// and the thoracic vertebra that carries the shoulders (T11 from the bottom).
function addSpine(pelvis) {
  const { body, joints } = materials;
  const vertebrae = [];
  let parent = pelvis;
  let previousHeight = 0;
  let shoulders;

  for (const region of SPINE_REGIONS) {
    for (let index = 0; index < region.count; index++) {
      const isFirst = parent === pelvis;
      const segment = joint(parent, isFirst ? [0, 0.115, -0.035] : [0, previousHeight, 0]);
      const { width, depth, offset } = vertebraSize(region.zone, index);
      const height = region.height;

      part(segment, body, [width / 2, height * 0.9, depth / 2], [0, height / 2, offset]);
      // Spinous process, at the back
      part(segment, joints, [0.017, Math.min(0.013, height * 0.42), 0.015], [0, height / 2, region.zone === 'cervical' ? -0.025 : -0.048]);

      if (region.zone === 'thoracic' && index === 10) {
        shoulders = segment;
      }
      vertebrae.push({ segment, region });
      parent = segment;
      previousHeight = height;
    }
  }

  return { vertebrae, top: parent, topHeight: previousHeight, shoulders };
}

// Width, depth and forward offset of a vertebra: the chest widens and deepens in the middle of the back
function vertebraSize(zone, index) {
  if (zone === 'lumbar') {
    return { width: 0.25 - index * 0.003, depth: 0.17, offset: 0.17 / 2 - 0.04 };
  }
  if (zone === 'thoracic') {
    const ratio = index / 11;
    const width = 0.25 + 0.11 * Math.sin((Math.min(1, ratio * 1.35) * Math.PI) / 2) - (ratio > 0.85 ? (ratio - 0.85) * 0.5 : 0);
    const depth = 0.175 + 0.05 * Math.sin(ratio * Math.PI * 0.9);

    return { width, depth, offset: depth / 2 - 0.04 };
  }
  return { width: 0.085, depth: 0.085, offset: 0.015 };
}

function addArms(shoulders) {
  const { body, joints } = materials;
  const arms = [];

  for (const side of [-1, 1]) {
    const shoulder = joint(shoulders, [side * 0.195, 0.02, 0.045]);
    const elbow = joint(shoulder, [0, -0.32, 0]);

    part(shoulder, joints, [0.05, 0.05, 0.05]);
    part(shoulder, body, [0.05, 0.15, 0.052], [0, -0.165, 0]);
    part(elbow, joints, [0.038, 0.038, 0.038]);
    part(elbow, body, [0.04, 0.13, 0.042], [0, -0.145, 0]);

    const wrist = joint(elbow, [0, -0.285, 0]);

    // Hand, flat, the palm toward the thigh
    part(wrist, body, [0.02, 0.06, 0.034], [0, -0.05, 0]);
    arms.push({ shoulder, elbow, wrist, side });
  }

  return arms;
}

// Stool, with no back, under the thighs and the pelvis of the seated model
function addStool(scene, hipHeight) {
  const { stool } = materials;
  const seatTop = hipHeight - 0.07;
  const thickness = 0.04;
  const legHeight = seatTop - thickness;

  addMesh(scene, new Mesh(new BoxGeometry(0.42, thickness, 0.42), stool), [0, seatTop - thickness / 2, 0.06]);
  for (const x of [-0.17, 0.17]) {
    for (const z of [-0.09, 0.21]) {
      addMesh(scene, new Mesh(new CylinderGeometry(0.018, 0.016, legHeight, 16), stool), [x, legHeight / 2, z]);
    }
  }
}

// Bends the spine from the natural curves of the posture, and turns the arms from the vertical. The arms keep their angle to the ground
// whatever the bend of the back, as when the patient holds them still in space.
const parentRotation = new Quaternion();
const armRotation = new Quaternion();
const armEuler = new Euler();

function applyPose(scene, model, { pelvis = 0, spine, arms, elbows = 0, wrists = 0, legs }) {
  const { stance } = model;

  // Turns around the hips: the pelvis and the spine move, the legs keep their angles
  model.pelvis.rotation.x = pelvis;
  model.vertebrae.forEach(({ segment, region }, index) => {
    const curve = (stance.spine[region.zone] + (spine[region.zone] || 0)) / region.count;

    // The first lumbar vertebra also carries the forward tilt of the base of the spine
    segment.rotation.x = curve + (index === 0 ? stance.spine.pelvis : 0);
  });
  // Seated: thighs forward (hips at 90°), shins straight down (knees at 90°), feet flat on the ground
  for (const { hip, knee, side } of model.legs) {
    hip.rotation.x = -(stance.hips + (legs?.[side]?.hip || 0));
    knee.rotation.x = stance.knees + (legs?.[side]?.knee || 0);
  }

  scene.updateMatrixWorld(true);
  for (const { shoulder, elbow, wrist, side } of model.arms) {
    shoulder.parent.getWorldQuaternion(parentRotation);
    armRotation.setFromEuler(armEuler.set(-arms, 0, side * 0.09, 'YXZ'));
    shoulder.quaternion.copy(parentRotation.invert().multiply(armRotation));
    elbow.rotation.x = -(stance.elbows + elbows);
    // Toward the palm, which faces the middle of the body: +x for the right hand, -x for the left one
    wrist.rotation.z = -side * (stance.wrists + wrists);
  }
}
