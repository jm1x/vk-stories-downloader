(() => {
  const BUTTON_ID = "vk-stories-download-btn";

  function getCurrentStoryVideo() {
    return document.querySelector(
        "#stories_list .stories_item.active video.stories_video"
      );
  }

  function getCurrentStoryPhoto() {
    return document.querySelector(
        "#stories_list .stories_item.active .stories_photo"
      );
  }

  function getButtonContainer() {
    return document.querySelector(
        "#stories_list .stories_item.active .stories_author_inner"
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

  function extractUrlFromBackgroundImage(backgroundImage) {
    if (!backgroundImage || backgroundImage === "none") return null;

    const match = backgroundImage.match(/^url\((.*)\)$/i);
    if (!match) return null;

    let url = match[1].trim();

    if (
      (url.startsWith('"') && url.endsWith('"')) ||
      (url.startsWith("'") && url.endsWith("'"))
    ) {
      url = url.slice(1, -1);
    }

    return url;
  }

  function getStoryData() {
    const video = getCurrentStoryVideo();
    if (video?.src) {
      return {
        type: "video",
        url: video.src || video.getAttribute("src"),
        filename: `vk-story-${Date.now()}.mp4`
      };
    }

    const photo = getCurrentStoryPhoto();
    if (photo) {
      const bg = window.getComputedStyle(photo).backgroundImage || photo.style.backgroundImage;
      const url = extractUrlFromBackgroundImage(bg);

      if (url) {
        let ext = "jpg";

        if (url.startsWith("data:image/")) {
          const mimeMatch = url.match(/^data:image\/([a-zA-Z0-9+.-]+);/i);
          if (mimeMatch?.[1]) {
            const type = mimeMatch[1].toLowerCase();
            ext = type === "jpeg" ? "jpg" : type;
          }
        } else {
          try {
            const parsed = new URL(url, location.href);
            const pathname = parsed.pathname.toLowerCase();
            const extMatch = pathname.match(/\.([a-z0-9]{3,5})$/i);
            if (extMatch?.[1]) {
              ext = extMatch[1];
            }
          } catch (_) {}
        }

        return {
          type: "photo",
          url,
          filename: `vk-story-${Date.now()}.${ext}`
        };
      }
    }

    return null;
  }

  function downloadUrl(url, filename) {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.target = "_blank";
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function createButton(container) {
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
      background: "rgba(0, 255, 0, 0.55)",
      color: "#fff",
      cursor: "pointer",
      whiteSpace: "nowrap",
      position: "relative",
      zIndex: "999999",
      pointerEvents: "auto",
      userSelect: "none"
    });

    btn.addEventListener("mouseenter", () => {
      btn.style.background = "rgba(0, 255, 0, 0.7)";
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.background = "rgba(0, 255, 0, 0.55)";
    });

    ["pointerdown", "mousedown", "mouseup", "touchstart", "touchend"].forEach((eventName) => {
      btn.addEventListener(eventName, swallowPointerEvent, true);
      btn.addEventListener(eventName, swallowPointerEvent, false);
    });

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();

      const storyData = getStoryData();
      if (!storyData?.url) {
        alert("Data not found");
        return;
      }

      downloadUrl(storyData.url, storyData.filename);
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
    const container = getButtonContainer();
    const storyData = getStoryData();

    if (!container || !storyData?.url) {
      removeOldButton();
      return;
    }

    const existing = document.getElementById(BUTTON_ID);
    if (existing && existing.parentElement === container) {
      return;
    }

    createButton(container);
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