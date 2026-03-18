(() => {
  const BUTTON_ID = "vk-stories-download-btn";

  function getCurrentStoryVideo() {
    return document.querySelector(
        "#stories_list .stories_item.active video.stories_video"
      );
  }

  function getButtonContainer() {
    return document.querySelector(
        "#stories_list .stories_item.active .stories_header .stories_author_inner"
      );
  }

  function removeOldButton() {
    document.getElementById(BUTTON_ID)?.remove();
  }

  function swallowPointerEvent(e) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
  }

  function openVideoUrl(video) {
    const src = video?.src || video?.getAttribute("src");
    if (!src) {
      alert("src not found in video");
      return;
    }

    window.open(src, "_blank");
  }

  function createButton(video, container) {
    removeOldButton();

    const btn = document.createElement("button");
    btn.id = BUTTON_ID;
    btn.type = "button";
    btn.textContent = "⬇";

    Object.assign(btn.style, {
      marginLeft: "auto",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "6px 10px",
      fontSize: "16px",
      lineHeight: "1",
      border: "none",
      borderRadius: "8px",
      background: "rgba(0, 0, 0, 0.55)",
      color: "#fff",
      cursor: "pointer",
      whiteSpace: "nowrap",
      position: "relative",
      zIndex: "999999",
      pointerEvents: "auto",
      userSelect: "none"
    });

    btn.addEventListener("mouseenter", () => {
      btn.style.background = "rgba(0, 0, 0, 0.7)";
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.background = "rgba(0, 0, 0, 0.55)";
    });

    ["pointerdown", "mousedown", "mouseup", "touchstart", "touchend"].forEach((eventName) => {
      btn.addEventListener(eventName, swallowPointerEvent, true);
      btn.addEventListener(eventName, swallowPointerEvent, false);
    });

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      openVideoUrl(video);
    });

    const computed = window.getComputedStyle(container);
    if (computed.display !== "flex") {
      container.style.display = "flex";
    }

    container.style.alignItems = "center";
    container.style.gap = "8px";
    container.style.position = "relative";
    container.style.zIndex = "999998";
    container.style.pointerEvents = "auto";

    container.appendChild(btn);
  }

  function updateButton() {
    const video = getCurrentStoryVideo();
    const container = getButtonContainer();

    if (!video?.src || !container) {
      removeOldButton();
      return;
    }

    const existing = document.getElementById(BUTTON_ID);
    if (existing && existing.parentElement === container) {
      return;
    }

    createButton(video, container);
  }

  const observer = new MutationObserver(updateButton);

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true
  });

  setInterval(updateButton, 1000);
  updateButton();
})();