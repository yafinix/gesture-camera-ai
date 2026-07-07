import "./style.css";

import {
  FilesetResolver,
  HandLandmarker,
} from "@mediapipe/tasks-vision";

document.querySelector("#app").innerHTML = `
  <div class="container">
    <h1>🤖 Gesture Camera AI</h1>

    <div class="camera-wrapper">
  <video id="camera" autoplay playsinline></video>

  <canvas id="canvas"></canvas>
</div>

    <p id="status">
      Menunggu kamera...
    </p>
  </div>
`;

const video = document.getElementById("camera");
const status = document.getElementById("status");

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let handLandmarker;

async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
    });

    video.srcObject = stream;

video.onloadeddata = () => {
  video.play();
  detectHands();
};

status.textContent = "✅ Kamera aktif";
  } catch (err) {
    status.textContent = "❌ Kamera gagal diakses";
    console.error(err);
  }
}


async function createHandLandmarker() {

  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm"
  );

  handLandmarker = await HandLandmarker.createFromOptions(
    vision,
    {
      baseOptions: {
        modelAssetPath:
          "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
      },

      runningMode: "VIDEO",

      numHands: 2,
    }
  );

  console.log("🤖 AI Ready!");
}

async function init() {
  await createHandLandmarker();
  await startCamera();
}

function detectHands() {

  if (!handLandmarker) {
    requestAnimationFrame(detectHands);
    return;
  }

  if (video.readyState < 2) {
    requestAnimationFrame(detectHands);
    return;
  }

  const results = handLandmarker.detectForVideo(
  video,
  performance.now()
);

canvas.width = video.videoWidth;
canvas.height = video.videoHeight;

ctx.clearRect(0, 0, canvas.width, canvas.height);

if (results.landmarks.length > 0) {

  const hand = results.landmarks[0];

const indexFinger = hand[8];
const middleFinger = hand[12];
const ringFinger = hand[16];
const pinky = hand[20];

const indexUp = hand[8].y < hand[6].y;

const middleUp = hand[12].y < hand[10].y;

const ringUp = hand[16].y < hand[14].y;

const pinkyUp = hand[20].y < hand[18].y;

const isPeace =
  indexUp &&
  middleUp &&
  !ringUp &&
  !pinkyUp;

  if (isPeace) {

  status.textContent = "✌️ PEACE DETECTED";

  video.classList.add("blur");

} else {

  status.textContent = "👋 Tidak Peace";

  video.classList.remove("blur");

}

  for (const landmark of results.landmarks[0]) {

    ctx.beginPath();

    ctx.arc(
      landmark.x * canvas.width,
      landmark.y * canvas.height,
      5,
      0,
      Math.PI * 2
    );

    ctx.fillStyle = "red";

    ctx.fill();

  }

}

//console.clear();

console.log("Video ReadyState :", video.readyState);
console.log("Video Width :", video.videoWidth);
console.log("Video Height :", video.videoHeight);


  

  //console.log(results);
  //console.log(results);

  requestAnimationFrame(detectHands);
}

init();