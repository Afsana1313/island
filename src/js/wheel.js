import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

//import gsap from 'gsap';
//import { DragControls } from "three/addons/controls/DragControls.js";
// import * as GUI from "dat.gui";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { cloud } from "./cloud";
import { Tree } from "./tree";
import { allSmallTree } from "./smallTree";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
const loadingManager = new THREE.LoadingManager();

// When everything finishes loading
loadingManager.onLoad = () => {
  document.getElementById("loader").style.display = "none";
  console.log("All models fully loaded");
};

// Optional: progress logging
loadingManager.onProgress = (url, loaded, total) => {
  console.log(`Loaded ${loaded} of ${total} files.`);
};

// Create loaders with the manager
const gltfLoader = new GLTFLoader(loadingManager);
const dracoLoader = new DRACOLoader(loadingManager);
dracoLoader.setDecoderPath("../../node_modules/three/examples/jsm/libs/draco/");
gltfLoader.setDRACOLoader(dracoLoader);

const rollerSpeed = 0.004;
const ringInnerRadius = 200;
const rollerRadius = 8;
const shadowCameraArea = 4050;
const rollerSpeedMultiplier = 300;
const mapShadowSize = 12096;
const waterBodyColor = 0xb7d4ff;

const islandY = 50;

const renderer = new THREE.WebGLRenderer();
renderer.alpha;
renderer.shadowMap.enabled = true;
renderer.setSize(window.innerWidth, window.innerHeight);

document.getElementById("drawing-site").appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffa500);
const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  4000
);
const canvas = document.createElement("canvas");
const context = canvas.getContext("2d");
canvas.width = 256; // Adjust the size as needed
canvas.height = 256; // Adjust the size as needed

const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
gradient.addColorStop(0, "skyblue");
gradient.addColorStop(1, "white");

context.fillStyle = gradient;
context.fillRect(0, 0, canvas.width, canvas.height);

const texture = new THREE.CanvasTexture(canvas);
scene.background = texture;
const orbit = new OrbitControls(camera, renderer.domElement);
orbit.minDistance = 300; // closest distance
orbit.maxDistance = 500;

//orbit.enableRotate = true;

camera.position.set(330, 70, 0);

orbit.update();

const ambientLight = new THREE.AmbientLight(0x333333);
scene.add(ambientLight);

const waterBodyGeo = new THREE.CircleGeometry(3000, 300, 3000);
const waterBodyMat = new THREE.MeshStandardMaterial({
  color: waterBodyColor
});
const waterBody = new THREE.Mesh(waterBodyGeo, waterBodyMat);
scene.add(waterBody);
waterBody.rotation.x = -0.5 * Math.PI;
waterBody.position.y = -10;
waterBody.receiveShadow = true;

const textureLoader = new THREE.TextureLoader();

const planeGeo = new THREE.CircleGeometry(300, 300);
const planeMat = new THREE.MeshPhongMaterial({
  color: new THREE.Color(0x5e60fa),
  side: THREE.DoubleSide
});
const plane = new THREE.Mesh(planeGeo, planeMat);
plane.rotation.x = 0.5 * Math.PI;
plane.receiveShadow = true;

const boxGeo = new THREE.BoxGeometry(1, 1);
const boxMat = new THREE.MeshStandardMaterial({});
const centerBox = new THREE.Mesh(boxGeo, boxMat);
const centerBox1 = new THREE.Mesh(boxGeo, boxMat);
const centerIsland = new THREE.Mesh(boxGeo, boxMat);
scene.add(centerIsland);

// const rollerGeo = new THREE.SphereGeometry(rollerRadius, 800);
// const rollerMat = new THREE.MeshStandardMaterial({
//   map: textureLoader.load(earthTexture)
// });
// const roller = new THREE.Mesh(rollerGeo, rollerMat);
// roller.position.x = ringInnerRadius + rollerRadius / 2 ;
// roller.position.y = 8;
// roller.castShadow = true
// centerBox.castShadow = true;

// const ringGeo = new THREE.RingGeometry(
//   ringInnerRadius,
//   ringInnerRadius + rollerRadius + 10,
//   500,
//   500
// );
// const ringMat = new THREE.MeshStandardMaterial({
//   color: 0x707eff,
//   side: THREE.DoubleSide
// });
// const ring = new THREE.Mesh(ringGeo, ringMat);
// ring.rotation.x = -0.5 * Math.PI;
// ring.position.y = 0.5;
// // ring.castShadow = true
// ring.receiveShadow = true;

const directionalLight = new THREE.DirectionalLight(0xffffff, 4.0);
scene.add(directionalLight);
//directionalLight.position.set(40, 50, 40);
directionalLight.position.set(240, 450, 240);

directionalLight.castShadow = true;
directionalLight.shadow.camera.bottom = -shadowCameraArea;
directionalLight.shadow.camera.top = shadowCameraArea;
directionalLight.shadow.camera.left = -shadowCameraArea;
directionalLight.shadow.camera.right = shadowCameraArea;
directionalLight.shadow.camera.far = 4000;
directionalLight.shadow.camera.near = 1;

directionalLight.shadow.mapSize.width = mapShadowSize;
directionalLight.shadow.mapSize.height = mapShadowSize;

const directionalLightHelper = new THREE.DirectionalLightHelper(
  directionalLight,
  20
);
//scene.add(directionalLightHelper);

// const cameraHelper = new THREE.CameraHelper(directionalLight.shadow.camera)
// scene.add(cameraHelper)

// axis
// const axesHelper = new THREE.AxesHelper(4000);
// axesHelper.position.y = 30;
// scene.add(axesHelper);
//const controls = new DragControls([plane], camera, renderer.domElement);

// scene.add( plane, ring);
//scene.add(plane);
//centerBox.add(roller);

let runCyclistMixer, runRoboMixer, runClapperMixer;
let animationActionCyclist, animationActionRobo, animationActionClipper;
// Part - 2
// Note that since Three release 148, you will find the Draco libraries in the `.\node_modules\three\examples\jsm\libs\draco\` folder.
//const dracoLoader = new DRACOLoader();
//dracoLoader.setDecoderPath("../../node_modules/three/examples/jsm/libs/draco/");

// island loader
const islandloader = new GLTFLoader(loadingManager);
islandloader.setDRACOLoader(dracoLoader);
islandloader.load(
  "../island.glb",
  function (gltf) {
    gltf.scene.traverse(function (child) {
      if (child.isMesh) {
        const m = child;
        m.receiveShadow = true;
      }
      if (child.isLight) {
        const l = child;
        l.shadow.mapSize.width = 2048;
        l.shadow.mapSize.height = 2048;
      }
    });

    window.addEventListener("keydown", (e) => {
      if (e.key == "ArrowRight") {
        centerIsland.rotateY(-0.05);
      }
      if (e.key == "ArrowLeft") {
        centerIsland.rotateY(0.05);
      }
    });
    centerIsland.add(gltf.scene);
    gltf.scene.scale.set(20, 20, 20);
    gltf.scene.position.y = islandY;
  },
  (xhr) => {
    console.log((xhr.loaded / xhr.total) * 100 + "% loaded");
  },
  (error) => {
    console.log("errrrrrrr", error);
  }
);
// cyclist loader
// Clock for proper AnimationMixer updates
const clock = new THREE.Clock();

// Cyclist movement variables
let loaderCyclistModel; // global cyclist GLTF
let cyclistAngle = 0; // angle on circular path
const circleRadius = 240;
const cyclistMaxSpeed = 0.4;
const keys = { ArrowLeft: false, ArrowRight: false };

// Key handlers
window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    keys[e.key] = true;
    if (animationActionCyclist) animationActionCyclist.play();
  }
});

window.addEventListener("keyup", (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    keys[e.key] = false;
    if (!keys.ArrowLeft && !keys.ArrowRight && animationActionCyclist)
      animationActionCyclist.stop();
  }
});
const loader = new GLTFLoader(loadingManager);
loader.setDRACOLoader(dracoLoader);
loader.load(
  "../cyclist.glb",
  function (gltf) {
    scene.add(gltf.scene);
    gltf.scene.traverse(function (child) {
      if (child.isMesh) {
        const m = child;
        m.receiveShadow = true;
        m.castShadow = true;
      }
      if (child.isLight) {
        const l = child;
        l.castShadow = true;
        l.shadow.bias = -0.003;
        l.shadow.mapSize.width = 2048;
        l.shadow.mapSize.height = 2048;
      }
      let model = gltf.scene;
      runCyclistMixer = new THREE.AnimationMixer(model);
      animationActionCyclist = runCyclistMixer.clipAction(gltf.animations[0]);
      animationActionCyclist.clampWhenFinished = true;
    });

    gltf.scene.scale.set(8, 8, 8);
    // gltf.scene.position.x = 220 * Math.sin(cameraRotation);
    //  gltf.scene.position.z = 220 * Math.cos(cameraRotation);
    gltf.scene.position.x = 235;
    gltf.scene.position.y = 0 + islandY;
    gltf.scene.rotateY(-30);
  },
  (xhr) => {
    console.log((xhr.loaded / xhr.total) * 100 + "% loaded");
  },
  (error) => {
    console.log("errrrrrrr", error);
  }
);

const clapperloader = new GLTFLoader(loadingManager);
clapperloader.setDRACOLoader(dracoLoader);
clapperloader.load(
  "../clapper.glb",
  function (gltf) {
    gltf.scene.traverse(function (child) {
      if (child.isMesh) {
        const m = child;
        //m.receiveShadow = true;
        m.castShadow = true;
      }
      if (child.isLight) {
        const l = child;
        l.castShadow = true;
        l.shadow.bias = -0.003;
        l.shadow.mapSize.width = 2048;
        l.shadow.mapSize.height = 2048;
      }
      let model = gltf.scene;
      runClapperMixer = new THREE.AnimationMixer(model);
      animationActionClipper = runClapperMixer.clipAction(gltf.animations[0]);
      //console.log(gltf.animations);
      animationActionClipper.play();
    });

    centerIsland.add(gltf.scene);

    gltf.scene.scale.set(30, 30, 30);
    gltf.scene.position.x = 210;
    gltf.scene.position.y = 0 + islandY;
    gltf.scene.rotateY(0);
  },
  (xhr) => {
    console.log((xhr.loaded / xhr.total) * 100 + "% loaded");
  },
  (error) => {
    console.log("errrrrrrr", error);
  }
);

// Load the scooter model
const scooterLoader = new GLTFLoader(loadingManager);
scooterLoader.setDRACOLoader(dracoLoader);

let scooterLady; // global reference
const scooterRadius = 240; // circular path radius
const scooterSpeed = 0.7; // movement speed
const previousPosition = new THREE.Vector3(); // for rotation calculations

scooterLoader.load(
  "../scooter.glb",
  function (gltf) {
    gltf.scene.traverse(function (child) {
      if (child.isMesh) {
        child.castShadow = true;
      }
      if (child.isLight) {
        child.castShadow = true;
        child.shadow.bias = -0.003;
        child.shadow.mapSize.width = 2048;
        child.shadow.mapSize.height = 2048;
      }
    });

    gltf.scene.scale.set(8, 8, 8);
    gltf.scene.position.y = islandY;

    centerBox1.add(gltf.scene);
    scooterLady = gltf.scene;

    // Initialize position on the circle
    scooterLady.position.x = Math.sin(0) * scooterRadius;
    scooterLady.position.z = Math.cos(0) * scooterRadius;
    previousPosition.copy(scooterLady.position);
  },
  (xhr) => console.log((xhr.loaded / xhr.total) * 100 + "% loaded"),
  (error) => console.log("Error loading scooter:", error)
);

const mugloader = new GLTFLoader(loadingManager);
mugloader.setDRACOLoader(dracoLoader);
let mug;
mugloader.load(
  "../mug.glb",
  function (gltf) {
    mug = gltf.scene;
    gltf.scene.traverse(function (child) {
      if (child.isMesh) {
        const m = child;
        //m.receiveShadow = true;
        m.castShadow = true;
      }
      if (child.isLight) {
        const l = child;
        l.castShadow = true;
        l.shadow.bias = -0.003;
        l.shadow.mapSize.width = 2048;
        l.shadow.mapSize.height = 2048;
      }
    });

    centerIsland.add(gltf.scene);

    gltf.scene.scale.set(28, 28, 28);
    gltf.scene.position.x = -130;
    gltf.scene.position.z = -130;
    gltf.scene.position.y = 0 + islandY;
    gltf.scene.rotateY(0);
  },
  (xhr) => {
    console.log((xhr.loaded / xhr.total) * 100 + "% loaded");
  },
  (error) => {
    console.log("errrrrrrr", error);
  }
);

const roboloader = new GLTFLoader(loadingManager);
roboloader.setDRACOLoader(dracoLoader);
roboloader.load(
  "../robo.glb",
  function (gltf) {
    gltf.scene.traverse(function (child) {
      if (child.isMesh) {
        const m = child;
        //m.receiveShadow = true;
        m.castShadow = true;
      }
      if (child.isLight) {
        const l = child;
        l.castShadow = true;
        l.shadow.bias = -0.003;
        l.shadow.mapSize.width = 2048;
        l.shadow.mapSize.height = 2048;
      }
      let model = gltf.scene;
      runRoboMixer = new THREE.AnimationMixer(model);
      animationActionRobo = runRoboMixer.clipAction(gltf.animations[14]);
      //console.log(gltf.animations);
      animationActionRobo.play();
    });

    centerIsland.add(gltf.scene);

    gltf.scene.scale.set(18, 18, 18);
    gltf.scene.position.x = -30;
    gltf.scene.position.z = -190;
    gltf.scene.position.y = 0 + islandY;
    gltf.scene.rotation.y = 9.0;
  },
  (xhr) => {
    console.log((xhr.loaded / xhr.total) * 100 + "% loaded");
  },
  (error) => {
    console.log("errrrrrrr", error);
  }
);

const shirtColor = new THREE.Color();
const shirtPalette = [0xfa6d6d, 0xffffff];
const skinPalette = [0x8d5524, 0xc68642, 0xe0ac69, 0xf1c27d, 0xffdbac];

const manloader = new GLTFLoader(loadingManager);
manloader.setDRACOLoader(dracoLoader);
manloader.load(
  "../man.glb",
  function (gltf) {
    gltf.scene.traverse(function (child) {
      if (child.isMesh) {
        const m = child;
        //m.receiveShadow = true;
        m.castShadow = true;
      }
      if (child.isLight) {
        const l = child;
        l.castShadow = true;
        l.shadow.bias = -0.003;
        l.shadow.mapSize.width = 2048;
        l.shadow.mapSize.height = 2048;
      }
    });
    gltf.scene.getObjectByName("shirt").traverse(function (node) {
      if (node.isMesh) {
        shirtColor.setHex(
          shirtPalette[Math.floor(Math.random() * shirtPalette.length)]
        );
        node.material.color.set(shirtColor).convertSRGBToLinear();
      }
    });
    gltf.scene.getObjectByName("body").traverse(function (node) {
      if (node.isMesh) {
        shirtColor.setHex(
          skinPalette[Math.floor(Math.random() * skinPalette.length)]
        );
        node.material.color.set(shirtColor).convertSRGBToLinear();
      }
    });
    centerIsland.add(gltf.scene);

    gltf.scene.scale.set(18, 18, 18);
    gltf.scene.position.x = -60;
    gltf.scene.position.z = 190;
    gltf.scene.position.y = 0 + islandY;
    gltf.scene.rotation.y = 0.0;
  },
  (xhr) => {
    console.log((xhr.loaded / xhr.total) * 100 + "% loaded");
  },
  (error) => {
    console.log("errrrrrrr", error);
  }
);

const manloader4 = new GLTFLoader(loadingManager);
manloader4.setDRACOLoader(dracoLoader);
manloader4.load(
  "../man.glb",
  function (gltf) {
    gltf.scene.traverse(function (child) {
      if (child.isMesh) {
        const m = child;
        //m.receiveShadow = true;
        m.castShadow = true;
      }
      if (child.isLight) {
        const l = child;
        l.castShadow = true;
        l.shadow.bias = -0.003;
        l.shadow.mapSize.width = 2048;
        l.shadow.mapSize.height = 2048;
      }
    });
    gltf.scene.getObjectByName("shirt").traverse(function (node) {
      if (node.isMesh) {
        shirtColor.setHex(
          shirtPalette[Math.floor(Math.random() * shirtPalette.length)]
        );
        node.material.color.set(shirtColor).convertSRGBToLinear();
      }
    });

    centerIsland.add(gltf.scene);

    gltf.scene.scale.set(18, 18, 18);
    gltf.scene.position.x = -150;
    gltf.scene.position.z = 100;
    gltf.scene.position.y = 0 + islandY;
    gltf.scene.rotation.y = 5.0;
  },
  (xhr) => {
    console.log((xhr.loaded / xhr.total) * 100 + "% loaded");
  },
  (error) => {
    console.log("errrrrrrr", error);
  }
);

const manloader1 = new GLTFLoader(loadingManager);
manloader1.setDRACOLoader(dracoLoader);
manloader1.load(
  "../man.glb",
  function (gltf) {
    gltf.scene.traverse(function (child) {
      if (child.isMesh) {
        const m = child;
        //m.receiveShadow = true;
        m.castShadow = true;
      }
      if (child.isLight) {
        const l = child;
        l.castShadow = true;
        l.shadow.bias = -0.003;
        l.shadow.mapSize.width = 2048;
        l.shadow.mapSize.height = 2048;
      }
    });
    gltf.scene.getObjectByName("shirt").traverse(function (node) {
      if (node.isMesh) {
        shirtColor.setHex(
          shirtPalette[Math.floor(Math.random() * shirtPalette.length)]
        );
        node.material.color.set(shirtColor).convertSRGBToLinear();
      }
    });
    gltf.scene.getObjectByName("body").traverse(function (node) {
      if (node.isMesh) {
        shirtColor.setHex(
          skinPalette[Math.floor(Math.random() * skinPalette.length)]
        );
        node.material.color.set(shirtColor).convertSRGBToLinear();
      }
    });
    centerIsland.add(gltf.scene);

    gltf.scene.scale.set(18, 18, 18);
    gltf.scene.position.x = -160;
    gltf.scene.position.z = 90;
    gltf.scene.position.y = 0 + islandY;
    gltf.scene.rotation.y = 0.0;
  },
  (xhr) => {
    console.log((xhr.loaded / xhr.total) * 100 + "% loaded");
  },
  (error) => {
    console.log("errrrrrrr", error);
  }
);

const manloader2 = new GLTFLoader(loadingManager);
manloader2.setDRACOLoader(dracoLoader);
manloader2.load(
  "../man.glb",
  function (gltf) {
    gltf.scene.traverse(function (child) {
      if (child.isMesh) {
        const m = child;
        //m.receiveShadow = true;
        m.castShadow = true;
      }
      if (child.isLight) {
        const l = child;
        l.castShadow = true;
        l.shadow.bias = -0.003;
        l.shadow.mapSize.width = 2048;
        l.shadow.mapSize.height = 2048;
      }
    });
    gltf.scene.getObjectByName("shirt").traverse(function (node) {
      if (node.isMesh) {
        shirtColor.setHex(
          shirtPalette[Math.floor(Math.random() * shirtPalette.length)]
        );
        node.material.color.set(shirtColor).convertSRGBToLinear();
      }
    });
    gltf.scene.getObjectByName("body").traverse(function (node) {
      if (node.isMesh) {
        shirtColor.setHex(
          skinPalette[Math.floor(Math.random() * skinPalette.length)]
        );
        node.material.color.set(shirtColor).convertSRGBToLinear();
      }
    });
    centerIsland.add(gltf.scene);

    gltf.scene.scale.set(18, 18, 18);
    gltf.scene.position.x = -175;
    gltf.scene.position.z = 95;
    gltf.scene.position.y = 0 + islandY;
    gltf.scene.rotation.y = 0.0;
  },
  (xhr) => {
    console.log((xhr.loaded / xhr.total) * 100 + "% loaded");
  },
  (error) => {
    console.log("errrrrrrr", error);
  }
);
const manloader3 = new GLTFLoader(loadingManager);
manloader3.setDRACOLoader(dracoLoader);
manloader3.load(
  "../man.glb",
  function (gltf) {
    gltf.scene.traverse(function (child) {
      if (child.isMesh) {
        const m = child;
        //m.receiveShadow = true;
        m.castShadow = true;
      }
      if (child.isLight) {
        const l = child;
        l.castShadow = true;
        l.shadow.bias = -0.003;
        l.shadow.mapSize.width = 2048;
        l.shadow.mapSize.height = 2048;
      }
    });
    gltf.scene.getObjectByName("shirt").traverse(function (node) {
      if (node.isMesh) {
        shirtColor.setHex(
          shirtPalette[Math.floor(Math.random() * shirtPalette.length)]
        );
        node.material.color.set(shirtColor).convertSRGBToLinear();
      }
    });
    gltf.scene.getObjectByName("body").traverse(function (node) {
      if (node.isMesh) {
        shirtColor.setHex(
          skinPalette[Math.floor(Math.random() * skinPalette.length)]
        );
        node.material.color.set(shirtColor).convertSRGBToLinear();
      }
    });
    centerIsland.add(gltf.scene);

    gltf.scene.scale.set(18, 18, 18);
    gltf.scene.position.x = -175;
    gltf.scene.position.z = 115;
    gltf.scene.position.y = 0 + islandY;
    gltf.scene.rotation.y = -5.0;
  },
  (xhr) => {
    console.log((xhr.loaded / xhr.total) * 100 + "% loaded");
  },
  (error) => {
    console.log("errrrrrrr", error);
  }
);

const tree1 = new Tree().getTree(2);
centerIsland.add(tree1);
tree1.position.y = 100;
tree1.position.x = 30;
tree1.position.z = 60;

const tree2 = new Tree().getTree(1.5);
centerIsland.add(tree2);
tree2.position.y = 45;
tree2.position.z = 100;

const tree3 = new Tree().getTree(1);
centerIsland.add(tree3);
tree3.position.y = 35;
tree3.position.x = 10;

const tree4 = new Tree().getTree(1.5);
centerIsland.add(tree4);
tree4.position.y = 45;
tree4.position.x = 15;
tree4.position.z = 50;

const tree5 = new Tree().getTree(1.5);
centerIsland.add(tree5);
tree5.position.y = 145;
tree5.position.x = 10;
tree5.position.z = 15;

const tree6 = new Tree().getTree(1);
centerIsland.add(tree6);
tree6.position.y = 35;
tree6.position.x = 100;
tree6.position.z = 70;

const tree7 = new Tree().getTree(2.0);
centerIsland.add(tree7);
tree7.position.y = 135;
tree7.position.x = -23;
tree7.position.z = 25;

const tree8 = new Tree().getTree(1);
centerIsland.add(tree8);
tree8.position.y = 125;
tree8.position.x = -7;
tree8.position.z = 5;

const tree9 = new Tree().getTree(1.5);
centerIsland.add(tree9);
tree9.position.y = 125;
tree9.position.x = 2;
tree9.position.z = -10;

const tree10 = new Tree().getTree(1.5);
centerIsland.add(tree10);
tree10.position.y = 115;
tree10.position.x = 5;
tree10.position.z = 20;

const tree11 = new Tree().getTree(1);
centerIsland.add(tree11);
tree11.position.y = 105;
tree11.position.x = 20;
tree11.position.z = 20;

const tree12 = new Tree().getTree(1);
centerIsland.add(tree12);
tree12.position.y = 75;
tree12.position.x = 100;

// tree out of the rings

const tree13 = new Tree().getTree(1);
centerIsland.add(tree13);
tree13.position.y = 15;
tree13.position.x = 205;
tree13.position.z = 105;

const tree14 = new Tree().getTree(1.5);
centerIsland.add(tree14);
tree14.position.y = 25;
tree14.position.x = 205;
tree14.position.z = 205;

const tree15 = new Tree().getTree(1);
centerIsland.add(tree15);
tree15.position.y = 15;
tree15.position.x = -205;
tree15.position.z = 205;

const tree16 = new Tree().getTree(1.5);
centerIsland.add(tree16);
tree16.position.y = 25;
tree16.position.x = -205;
tree16.position.z = -205;

const cloudList = [];
const cloudCount = 1;
for (var i = 0; i < cloudCount; i++) {
  const singleCloud = new cloud().getCloud();
  singleCloud.position.x =
    Math.random() * 3000 * (Math.random() > 0.5 ? -1 : 1);
  singleCloud.position.z =
    Math.random() * 3000 * (Math.random() > 0.5 ? -1 : 1);
  singleCloud.position.y = Math.random() + 500;
  cloudList.push(singleCloud);
}

//const cloud1 = new cloud().getCloud()
//scene.add(cloud1);
//cloud1.position.y = 10
scene.add(...cloudList);
let cameraRotation = 0;
window.addEventListener("keydown", (e) => {
  if (e.key == "ArrowRight") {
    centerBox.rotateY(rollerSpeed);
    cameraRotation += rollerSpeedMultiplier * rollerSpeed;
    // roller.rotateX(-rollerSpeedMultiplier * rollerSpeed);
  }
  if (e.key == "ArrowLeft") {
    centerBox.rotateY(-rollerSpeed);

    //   roller.rotateX(rollerSpeedMultiplier * rollerSpeed);
    cameraRotation -= rollerSpeedMultiplier * rollerSpeed;
  }
  //   gsap.to(camera.position, {
  //     z: 14,
  //       duration: 1.5,
  //       onUpdate: function () {
  //         camera.lookAt(0,0,0)
  //     }
  //   });
});

//scene.add(...allSmallTree());

function animate() {
  const delta = clock.getDelta();
  const time = Date.now() * 0.0005;

  // Update cloud positions
  for (let i = 0; i < cloudList.length; i++) {
    cloudList[i].position.x += 0.9;
  }

  // Update other animations
  if (runClapperMixer) runClapperMixer.update(delta);
  if (runRoboMixer) runRoboMixer.update(delta);
  if (runCyclistMixer) runCyclistMixer.update(delta);

  // Rotate scooterLady on circular path (optional)
  const time1 = Date.now() * 0.001; // seconds

  if (scooterLady) {
    previousPosition.copy(scooterLady.position);

    // Update position along circular path
    scooterLady.position.x = Math.sin(time * scooterSpeed) * scooterRadius;
    scooterLady.position.z = Math.cos(time * scooterSpeed) * scooterRadius;

    // Compute movement vector
    const movement = new THREE.Vector3(
      scooterLady.position.x - previousPosition.x,
      0,
      scooterLady.position.z - previousPosition.z
    );

    if (movement.lengthSq() > 0.0001) {
      movement.normalize();

      // Angle to face movement (add offset depending on model's forward)
      const angle = Math.atan2(movement.x, movement.z) + Math.PI; // <- check your model's forward
      scooterLady.rotation.y += (angle - scooterLady.rotation.y) * 0.1;
    }
  }

  // Update other animations
  if (runClapperMixer) runClapperMixer.update(0.009);
  if (runRoboMixer) runRoboMixer.update(0.1);
  if (runCyclistMixer) runCyclistMixer.update(0.1);

  centerBox1.rotation.y -= 0.01;

  renderer.render(scene, camera);

  // Cyclist movement based on keys
  if (loaderCyclistModel) {
    if (keys.ArrowRight) cyclistAngle -= cyclistMaxSpeed * 0.1;
    if (keys.ArrowLeft) cyclistAngle += cyclistMaxSpeed * 0.1;

    // Update cyclist position along circular path
    loaderCyclistModel.position.x = Math.sin(cyclistAngle) * circleRadius;
    loaderCyclistModel.position.z = Math.cos(cyclistAngle) * circleRadius;
    loaderCyclistModel.position.y = islandY;

    // Rotate cyclist to face movement direction
    loaderCyclistModel.rotation.y = -cyclistAngle + Math.PI;

    // Camera follow
    const camDistance = 350;
    camera.position.x =
      loaderCyclistModel.position.x + camDistance * Math.sin(cyclistAngle);
    camera.position.z =
      loaderCyclistModel.position.z + camDistance * Math.cos(cyclistAngle);
    camera.position.y = 70;
    camera.lookAt(loaderCyclistModel.position);
  }

  // Mug rotation (optional)
  if (mug) mug.rotation.y -= 0.04;

  // CenterBox rotation (for effect)
  centerBox1.rotation.y -= 0.01;

  renderer.render(scene, camera);
}

// Window resize handling
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

renderer.setAnimationLoop(animate);
