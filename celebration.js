export function celebration() {
  const display = document.createElement("span");
  display.className = "topic-celebration";
  display.setAttribute("aria-hidden", "true");

  for (let burstIndex = 0; burstIndex < 4; burstIndex += 1) {
    const burst = document.createElement("span");
    burst.className = "topic-celebration-burst";

    for (let rayIndex = 0; rayIndex < 8; rayIndex += 1) {
      const ray = document.createElement("span");
      ray.className = "topic-celebration-ray";
      ray.style.setProperty("--ray-angle", `${rayIndex * 45 + burstIndex * 16}deg`);
      burst.append(ray);
    }

    display.append(burst);
  }

  return display;
}
