document.getElementById("settings").addEventListener("click", function () {
  const drawer = document.getElementById("control-drawer");
  drawer.style.right = 0;
});

document.getElementById("close-drawer").addEventListener("click", function () {
  const drawer = document.getElementById("control-drawer");
  drawer.style.right = "-100%";
});

document.getElementById("btn").addEventListener("click", function () {
  const introbody = document.getElementById("intro-body");
  introbody.style.right = "-100%";
});

document.getElementById("toggle").addEventListener("click", function () {
  const btn = document.getElementById("team-list");
  btn.style.display = "block";
});

document.querySelector(".close p").addEventListener("click", function () {
  const btn = document.getElementById("team-list");
  btn.style.display = "none";
});
function startFakeLoader(duration = 3000) {
  // duration in ms
  const progressPath = document.getElementById("progress");
  const countText = document.getElementById("count");
  const loaderContainer = document.getElementById("threeContainer");

  const totalDash = 251.2; // circumference of path (2 * PI * 40)
  let startTime = null;

  function animateLoader(timestamp) {
    if (!startTime) startTime = timestamp;
    const elapsed = timestamp - startTime;
    const progress = Math.min(elapsed / duration, 1); // 0 -> 1

    // Update SVG
    countText.textContent = `${Math.round(progress * 100)}%`;
    progressPath.style.strokeDashoffset = totalDash - totalDash * progress;

    if (progress < 1) {
      requestAnimationFrame(animateLoader);
    } else {
      // fade out loader
      loaderContainer.style.transition = "opacity 0.5s";
      loaderContainer.style.opacity = 0;
      setTimeout(() => (loaderContainer.style.display = "none"), 500);
    }
  }

  requestAnimationFrame(animateLoader);
}

// Start loader (example: 4 seconds)
startFakeLoader(4000);
