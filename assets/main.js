/* Haoran Ma — fixed-order expanding columns, mobile menu, filters and copy email. */
(function () {
  "use strict";

  var body = document.body;
  var siteShell = document.querySelector(".site");
  var panels = Array.prototype.slice.call(
    document.querySelectorAll(".page-panel")
  );
  var tabLinks = Array.prototype.slice.call(
    document.querySelectorAll("[data-tab]")
  );
  var panelIds = panels.map(function (panel) {
    return panel.getAttribute("data-panel");
  });
  var titles = {
    home: "Home",
    publications: "Publications",
    about: "About me",
    design: "My works",
    contact: "Contact"
  };
  var desktopQuery = window.matchMedia("(min-width: 1081px)");
  var reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  var current = "home";

  /* Section switching ---------------------------------------------- */

  var panelById = function (id) {
    for (var i = 0; i < panels.length; i += 1) {
      if (panels[i].getAttribute("data-panel") === id) {
        return panels[i];
      }
    }
    return null;
  };

  var scrollActivePanelToTop = function (smooth) {
    var panel = panelById(current);
    if (!panel) {
      return;
    }

    var scroller = panel.querySelector(".panel-scroll");
    if (desktopQuery.matches) {
      if (scroller) {
        if (smooth && !reducedMotion) {
          scroller.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          scroller.scrollTop = 0;
        }
      }
    } else if (smooth && !reducedMotion) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.scrollTo(0, 0);
    }
  };

  var setActive = function (id, options) {
    options = options || {};
    if (panelIds.indexOf(id) === -1) {
      id = "home";
    }

    var previous = current;
    current = id;

    if (siteShell && !options.initial) {
      var previousIndex = panelIds.indexOf(previous);
      var nextIndex = panelIds.indexOf(id);
      siteShell.classList.toggle("nav-forward", nextIndex > previousIndex);
      siteShell.classList.toggle("nav-backward", nextIndex < previousIndex);
    }

    panels.forEach(function (panel) {
      var active = panel.getAttribute("data-panel") === id;
      var scroller = panel.querySelector(".panel-scroll");

      panel.classList.toggle("is-active", active);

      if (scroller) {
        scroller.inert = !active;
        if (active) {
          scroller.removeAttribute("aria-hidden");
        } else {
          scroller.setAttribute("aria-hidden", "true");
        }
      }
    });

    tabLinks.forEach(function (link) {
      var active = link.getAttribute("data-tab") === id;
      link.classList.toggle("is-active", active);
      if (active) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    document.title = titles[id] + " — Haoran Ma";

    if (!options.initial) {
      scrollActivePanelToTop(options.smooth);
    }
  };

  var initialId = window.location.hash.replace("#", "");
  if (initialId === "cv") {
    initialId = "about";
  }
  if (panelIds.indexOf(initialId) === -1) {
    initialId = "home";
    try {
      if (window.history.replaceState) {
        window.history.replaceState(null, "", "#home");
      }
    } catch (error) {
      /* Some browsers restrict history changes on file:// previews. */
    }
  }

  body.classList.add("is-booting");
  setActive(initialId, { initial: true });
  if (!desktopQuery.matches) {
    window.scrollTo(0, 0);
  }
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () {
      body.classList.remove("is-booting");
    });
  });

  /* Navigation ----------------------------------------------------- */

  var goTo = function (id, smooth) {
    if (panelIds.indexOf(id) === -1) {
      return;
    }

    if (id === current) {
      scrollActivePanelToTop(smooth !== false);
    } else {
      setActive(id);
      try {
        if (window.history.pushState) {
          window.history.pushState(null, "", "#" + id);
        } else {
          window.location.hash = id;
        }
      } catch (error) {
        window.location.hash = id;
      }
    }
  };

  document.addEventListener("click", function (event) {
    var link = event.target.closest('a[href^="#"]');
    if (!link) {
      return;
    }

    var id = link.getAttribute("href").slice(1);
    if (panelIds.indexOf(id) === -1) {
      return;
    }

    event.preventDefault();
    goTo(id, true);

    if (body.classList.contains("menu-open") && menuToggle) {
      setMenu(false);
      menuToggle.focus({ preventScroll: true });
    }
  });

  var syncFromHash = function () {
    var id = window.location.hash.replace("#", "");
    if (id === "cv") {
      id = "about";
    }
    if (panelIds.indexOf(id) === -1) {
      id = "home";
    }
    if (id !== current) {
      setActive(id, { smooth: false });
      scrollActivePanelToTop(false);
    }
  };

  window.addEventListener("popstate", syncFromHash);
  window.addEventListener("hashchange", syncFromHash);

  /* Mobile menu ---------------------------------------------------- */

  var menu = document.getElementById("site-menu");
  var menuToggle = document.querySelector("[data-menu-toggle]");

  function setMenu(open) {
    if (!menu || !menuToggle) {
      return;
    }

    body.classList.toggle("menu-open", open);
    menu.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-hidden", String(!open));
    menu.inert = !open;
    if (siteShell) {
      siteShell.inert = open;
    }
    var label = menuToggle.querySelector("span");
    if (label) {
      label.textContent = open ? "Close" : "Menu";
    }
    if (open) {
      var firstLink = menu.querySelector("a");
      if (firstLink) {
        firstLink.focus({ preventScroll: true });
      }
    }
  }

  if (menu && menuToggle) {
    menu.inert = true;
    menuToggle.addEventListener("click", function () {
      setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
    });

    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
        menuToggle.focus({ preventScroll: true });
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && body.classList.contains("menu-open")) {
        setMenu(false);
        menuToggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1080 && body.classList.contains("menu-open")) {
        setMenu(false);
      }
    });
  }

  /* Reveal on scroll ----------------------------------------------- */

  var revealItems = document.querySelectorAll(".reveal");
  if (revealItems.length) {
    if (!("IntersectionObserver" in window) || reducedMotion) {
      revealItems.forEach(function (item) {
        item.classList.add("is-visible");
      });
    } else {
      var revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px 20% 0px", threshold: 0.01 }
      );
      revealItems.forEach(function (item) {
        revealObserver.observe(item);
      });
    }
  }

  /* Publication filters -------------------------------------------- */

  var filterBar = document.querySelector("[data-filters]");
  if (filterBar) {
    var filters = filterBar.querySelectorAll("[data-filter]");
    var pubs = Array.prototype.slice.call(
      document.querySelectorAll("[data-pub]")
    );
    var countOutput = document.getElementById("pub-count");
    var emptyState = document.getElementById("pub-empty");

    var applyFilter = function (value) {
      var shown = 0;

      pubs.forEach(function (pub) {
        var role = pub.getAttribute("data-role");
        var type = pub.getAttribute("data-type");
        var visible =
          value === "all" ||
          (value === "first" && role === "first") ||
          (value === "coauthor" && role === "coauthor") ||
          (value === "conference" && type === "conference") ||
          (value === "talk" && type === "talk");

        pub.hidden = !visible;
        if (visible) {
          shown += 1;
        }
      });

      if (countOutput) {
        countOutput.textContent =
          shown + (shown === 1 ? " entry" : " entries");
      }
      if (emptyState) {
        emptyState.hidden = shown !== 0;
      }
    };

    filters.forEach(function (button) {
      button.addEventListener("click", function () {
        filters.forEach(function (other) {
          other.classList.remove("is-active");
          other.setAttribute("aria-pressed", "false");
        });
        button.classList.add("is-active");
        button.setAttribute("aria-pressed", "true");
        applyFilter(button.getAttribute("data-filter"));
      });
    });
  }

  /* Copy email ----------------------------------------------------- */

  var copyButton = document.querySelector("[data-copy-email]");
  if (copyButton) {
    var originalLabel = copyButton.textContent;

    var legacyCopy = function (text) {
      var field = document.createElement("textarea");
      field.value = text;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      try {
        document.execCommand("copy");
      } catch (error) {
        /* Clipboard access can be blocked on file:// previews. */
      }
      document.body.removeChild(field);
    };

    copyButton.addEventListener("click", function () {
      var email = copyButton.getAttribute("data-copy-email");

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(
          function () {
            copyButton.textContent = "Copied";
          },
          function () {
            legacyCopy(email);
            copyButton.textContent = "Copied";
          }
        );
      } else {
        legacyCopy(email);
        copyButton.textContent = "Copied";
      }

      window.setTimeout(function () {
        copyButton.textContent = originalLabel;
      }, 2200);
    });
  }


  /* Event photo lightbox ------------------------------------------- */

  var lightbox = document.getElementById("event-lightbox");
  var photoLinks = Array.prototype.slice.call(
    document.querySelectorAll(".event-media a[data-lightbox]")
  );

  if (lightbox && photoLinks.length) {
    var lightboxImage = lightbox.querySelector("[data-lightbox-image]");
    var lightboxCaption = lightbox.querySelector("[data-lightbox-caption]");
    var lightboxCount = lightbox.querySelector("[data-lightbox-count]");
    var lightboxClose = lightbox.querySelector("[data-lightbox-close]");
    var lightboxPrev = lightbox.querySelector("[data-lightbox-prev]");
    var lightboxNext = lightbox.querySelector("[data-lightbox-next]");
    var photoIndex = 0;
    var activePhotos = photoLinks;
    var lastPhotoTrigger = null;

    var renderPhoto = function (index) {
      photoIndex = (index + activePhotos.length) % activePhotos.length;
      var link = activePhotos[photoIndex];
      var image = link.querySelector("img");
      var item = link.closest(".event-item");
      var eventDate = item
        ? item.querySelector(".event-date").textContent.trim().replace(/\s+/g, " ")
        : "";
      var eventName = item
        ? item.querySelector(".event-name").textContent.trim()
        : "Event photo";

      if (lightboxImage) {
        lightboxImage.src = link.getAttribute("href");
        lightboxImage.alt = image ? image.alt : "Event photo";
      }
      if (lightboxCaption) {
        lightboxCaption.textContent = eventDate + " · " + eventName;
      }
      if (lightboxCount) {
        lightboxCount.textContent =
          photoIndex + 1 + " / " + activePhotos.length;
      }
    };

    var closePhoto = function () {
      if (typeof lightbox.close === "function" && lightbox.open) {
        lightbox.close();
      } else {
        lightbox.removeAttribute("open");
        body.classList.remove("lightbox-open");
        if (lastPhotoTrigger) {
          lastPhotoTrigger.focus({ preventScroll: true });
        }
      }
    };

    var openPhoto = function (trigger) {
      lastPhotoTrigger = trigger;
      var media = trigger.closest(".event-media");
      var group = media
        ? media.querySelectorAll("a[data-lightbox]")
        : photoLinks;
      activePhotos = Array.prototype.slice.call(group);
      var index = activePhotos.indexOf(trigger);
      renderPhoto(index < 0 ? 0 : index);
      body.classList.add("lightbox-open");
      if (typeof lightbox.showModal === "function") {
        if (!lightbox.open) {
          lightbox.showModal();
        }
      } else {
        lightbox.setAttribute("open", "");
      }
      if (lightboxClose) {
        lightboxClose.focus({ preventScroll: true });
      }
    };

    photoLinks.forEach(function (link) {
      link.addEventListener("click", function (event) {
        event.preventDefault();
        openPhoto(link);
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener("click", closePhoto);
    }
    if (lightboxPrev) {
      lightboxPrev.addEventListener("click", function () {
        renderPhoto(photoIndex - 1);
      });
    }
    if (lightboxNext) {
      lightboxNext.addEventListener("click", function () {
        renderPhoto(photoIndex + 1);
      });
    }

    document.addEventListener("keydown", function (event) {
      if (!lightbox.open) {
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        renderPhoto(photoIndex - 1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        renderPhoto(photoIndex + 1);
      }
    });

    lightbox.addEventListener("click", function (event) {
      if (
        event.target === lightbox ||
        (event.target.classList &&
          event.target.classList.contains("lightbox-shell"))
      ) {
        closePhoto();
      }
    });

    lightbox.addEventListener("close", function () {
      body.classList.remove("lightbox-open");
      if (lastPhotoTrigger) {
        lastPhotoTrigger.focus({ preventScroll: true });
      }
    });
  }

  /* Footer year ---------------------------------------------------- */

  document.querySelectorAll("[data-year]").forEach(function (node) {
    node.textContent = new Date().getFullYear();
  });
})();
