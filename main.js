(() => {
  // node_modules/@simpligen/plugin-toolkit/dist/index.js
  var ToolkitError = class extends Error {
    /** One of ErrorCodes, or a code from a newer SimpliGen. */
    code;
    constructor(code, message) {
      super(message);
      this.name = "ToolkitError";
      this.code = code;
    }
  };
  function isToolkitError(err, code) {
    if (typeof err !== "object" || err === null) return false;
    const e = err;
    if (e.name !== "ToolkitError" || typeof e.code !== "string" || typeof e.message !== "string") return false;
    return code === void 0 || e.code === code;
  }
  var CALL_FAILED = "The call failed.";
  function bridge() {
    const w = globalThis.window;
    return w && w.simpligenBridge ? w.simpligenBridge : null;
  }
  function isInSimpliGen() {
    return bridge() !== null;
  }
  function callBridge(method, args) {
    const b = bridge();
    if (!b) return Promise.reject(new ToolkitError("no_bridge", "This page is not running inside SimpliGen."));
    let pending;
    try {
      pending = b.call(method, args === void 0 ? {} : args);
    } catch {
      return Promise.reject(new ToolkitError("internal", CALL_FAILED));
    }
    return pending.then(
      (reply) => {
        if (reply && reply.ok === true) return reply.value;
        const e = reply && reply.ok === false && reply.error ? reply.error : null;
        throw new ToolkitError(e ? e.code : "internal", e ? e.message : CALL_FAILED);
      },
      () => {
        throw new ToolkitError("internal", CALL_FAILED);
      }
    );
  }
  function onBridgeEvent(event, fn) {
    const b = bridge();
    return b ? b.on(event, fn) : () => {
    };
  }
  var ErrorCodes = Object.freeze({
    // The bridge, before any call runs.
    UNKNOWN_PLUGIN: "unknown_plugin",
    UNKNOWN_METHOD: "unknown_method",
    PERMISSION_DENIED: "permission_denied",
    BAD_ARGS: "bad_args",
    INTERNAL: "internal",
    // The toolkit itself, outside SimpliGen.
    NO_BRIDGE: "no_bridge",
    HOST_TOO_OLD: "host_too_old",
    // The calls.
    NEEDS_CLICK: "needs_click",
    NOT_SHOWN: "not_shown",
    BUSY: "busy",
    HOST_TIMEOUT: "host_timeout",
    NOT_READY: "not_ready",
    TOO_MANY: "too_many",
    NOT_FOUND: "not_found",
    TOO_LARGE: "too_large",
    BAD_NAME: "bad_name",
    BAD_URL: "bad_url",
    STORAGE_FULL: "storage_full",
    MEDIA_FAILED: "media_failed",
    MODEL_MISSING: "model_missing",
    // queue.submit.
    NOT_INSTALLED: "not_installed",
    NO_LOCAL_PATH: "no_local_path",
    PLUGIN_UPDATED: "plugin_updated",
    NEEDS_PROMPT: "needs_prompt",
    NEEDS_IMAGE: "needs_image",
    NEEDS_VIDEO: "needs_video",
    NEEDS_AUDIO: "needs_audio",
    NEEDS_REFERENCES: "needs_references",
    // queue.submit in the cloud.
    CLOUD_UNAVAILABLE: "cloud_unavailable",
    DECLINED: "declined"
  });
  var ERROR_MEANINGS = Object.freeze({
    unknown_plugin: "This plugin is not installed, or it is switched off in SimpliGen. Switch it on or install it again, then reopen it.",
    unknown_method: "The SimpliGen on this PC does not know this call. Updating SimpliGen usually fixes it.",
    permission_denied: "The plugin made a call it never declared, or an update changed its permissions. This is a problem in the plugin: installing it again will not help.",
    bad_args: "SimpliGen refused what this call was given: a value the plugin sent, a file that is not a plain picture, clip or sound, a file that changed while it was saved, or a job that would reach a file it was not given. The details say which.",
    internal: "Something went wrong inside SimpliGen. Try again, and if it keeps happening, report it with the details.",
    no_bridge: "This page is not running inside SimpliGen. Open it from the Plugins page in SimpliGen.",
    needs_click: "This only works right after a click. Click the button again.",
    not_shown: "This only works while the plugin page is open. Open the plugin and try again.",
    busy: "A picker of this plugin is already open, the plugin has too many media tasks (clip tools, cut-outs, deletes) waiting, or the plugin already has 5 cloud runs waiting for an answer. Finish or wait, then try again.",
    host_timeout: "SimpliGen did not answer in time. Try again in a moment.",
    not_ready: "SimpliGen is still starting. Try again in a moment.",
    too_many: "The plugin reached a limit on how much it does at once. Wait a moment and try again.",
    not_found: "That file, job, preset or Gallery item no longer exists. Pick it again.",
    too_large: "That file is too large for this. Use a smaller file.",
    bad_name: "That file name is not allowed. Use a plain name without folders or special characters.",
    bad_url: "Only public http and https links can be opened.",
    storage_full: "There is no room left: the plugin storage is full or this PC is low on disk space. Free some space and try again.",
    media_failed: "SimpliGen could not process that picture or clip. Try another file.",
    model_missing: "The background removal model is not downloaded yet. Download it first, then try again.",
    not_installed: "A model this preset needs is not installed on this PC, so the job was not queued. Install the preset first.",
    no_local_path: "This preset cannot run on this PC with the engine asked for. Choose another engine or preset.",
    plugin_updated: "The plugin was updated while the job was being made, so it was not queued. Try again once the update is done.",
    needs_prompt: "This preset needs a prompt. Enter one and try again.",
    needs_image: "This preset needs a source image. Add one and try again.",
    needs_video: "This preset needs a driving video. Add one and try again.",
    needs_audio: "This preset needs an audio track. Add one and try again.",
    needs_references: "This preset needs more reference files. Add them and try again.",
    cloud_unavailable: "This run cannot go to the cloud right now. The details say why.",
    declined: "The cloud run was not approved, so nothing was charged.",
    host_too_old: "Update SimpliGen to use this."
  });
  var JobErrorCodes = Object.freeze({
    FAILED: "failed",
    CANCELLED: "cancelled"
  });
  var JOB_ERROR_MEANINGS = Object.freeze({
    failed: "The job did not finish. SimpliGen's queue shows why.",
    cancelled: "The job was cancelled before it finished. Run it again if you still want it."
  });
  var STORE_PRESETS_HOST = "1.3.0";
  var asked = null;
  function hostVersion() {
    const bridge2 = globalThis.window?.simpligenBridge;
    if (asked && asked.bridge === bridge2) return asked.version;
    const version = callBridge("app.info").then((info) => String(info?.toolkitVersion ?? ""));
    const read = { bridge: bridge2, version };
    asked = read;
    version.catch(() => {
      if (asked === read) asked = null;
    });
    return version;
  }
  function isBelow(version, min) {
    const have = version.split(".").map((n) => parseInt(n, 10) || 0);
    const need = min.split(".").map((n) => parseInt(n, 10) || 0);
    for (let i = 0; i < 3; i += 1) {
      if ((have[i] ?? 0) !== need[i]) return (have[i] ?? 0) < need[i];
    }
    return false;
  }
  async function requireHost(min = STORE_PRESETS_HOST) {
    if (isBelow(await hostVersion(), min)) throw new ToolkitError("host_too_old", ERROR_MEANINGS.host_too_old);
  }
  function guardOlderHost(call2) {
    return call2.catch(async (err) => {
      if (isToolkitError(err, "not_found")) {
        await requireHost().catch((old) => {
          if (isToolkitError(old, "host_too_old")) throw old;
        });
      }
      throw err;
    });
  }
  var call = (method, args) => callBridge(method, args);
  var presetCall = (method, args) => guardOlderHost(call(method, args));
  var newHostCall = (method, args) => requireHost().then(() => call(method, args));
  var simpligen = {
    app: {
      info: () => call("app.info"),
      /** Tells SimpliGen the page has drawn, so it can drop its loading veil. */
      ready: () => call("app.ready"),
      /**
       * Needs a click. Puts plain text (at most 4000 characters) on the clipboard: a plugin page cannot
       * write the clipboard itself. Errors: `needs_click`, `bad_args`.
       */
      copyText: (args) => call("app.copyText", args)
    },
    ui: {
      toast: (args) => call("ui.toast", args),
      openExternal: (args) => call("ui.openExternal", args)
    },
    cloud: {
      /**
       * Opens SimpliGen's own sign in or top up, what its Generate screen offers for a cloud side that is
       * `blocked` with that `fix`. The plugin never sees the account. Needs the `cloud` permission and a click
       * on the plugin's page. Since 1.4.0.
       */
      openAccount: (args) => call("cloud.openAccount", args)
    },
    storage: {
      get: (args) => call("storage.get", args),
      set: (args) => call("storage.set", args),
      delete: (args) => call("storage.delete", args),
      /** `data` is base64. */
      writeFile: (args) => call("storage.writeFile", args),
      /** Resolves the file as base64. */
      readFile: (args) => call("storage.readFile", args),
      listFiles: () => call("storage.listFiles"),
      deleteFile: (args) => call("storage.deleteFile", args)
    },
    files: {
      /** Needs a click. Resolves null when the user cancels. */
      pick: (args) => call("files.pick", args),
      info: (args) => call("files.info", args)
    },
    gallery: {
      save: (args) => call("gallery.save", args),
      delete: (args) => call("gallery.delete", args)
    },
    presets: {
      list: () => call("presets.list"),
      readiness: (args) => presetCall("presets.readiness", args),
      /** Needs a click. */
      install: (args) => presetCall("presets.install", args),
      pause: (args) => presetCall("presets.pause", args),
      /** Needs a click. */
      resume: (args) => presetCall("presets.resume", args),
      estimate: (args) => presetCall("presets.estimate", args),
      /** Starts presets.view events for the preset. */
      watch: (args) => presetCall("presets.watch", args),
      unwatch: (args) => presetCall("presets.unwatch", args),
      /** Starts presets.runView events for a run of the preset with these inputs. Call again when they change. Since 1.3.0. */
      watchRun: (args) => newHostCall("presets.watchRun", args),
      unwatchRun: (args) => newHostCall("presets.unwatchRun", args)
    },
    queue: {
      /** With `backend` it needs toolkit 1.3.0, and `cloud` resolves only once the user answers SimpliGen's card. */
      submit: (args) => args.backend === void 0 ? presetCall("queue.submit", args) : newHostCall("queue.submit", args),
      /** Starts queue.progress events for the job. */
      watch: (args) => call("queue.watch", args),
      status: (args) => call("queue.status", args),
      cancel: (args) => call("queue.cancel", args)
    },
    /**
     * A plugin's media calls run one at a time, in the order they are made: a call made while one runs
     * waits its turn (its time limit starts when it runs). Up to 8 wait; the next is refused with `busy`.
     */
    media: {
      probe: (args) => call("media.probe", args),
      trim: (args) => call("media.trim", args),
      /** Scene cut times in seconds. */
      cuts: (args) => call("media.cuts", args),
      /**
       * `count` 1 to 120 (default 60), `height` 16 to 512 px (default 48). The strip is one
       * JPEG at most 65,535 px wide: when `count` tiles of that height do not fit, it holds as
       * many as fit, and `frames` says how many. Resolves null when the clip has no frames.
       */
      filmstrip: (args) => call("media.filmstrip", args),
      delete: (args) => call("media.delete", args),
      /**
       * Cuts the background out of a picture and resolves a new PNG at the picture's size: the subject
       * on plain light grey (#EBEBEB), with no transparency. It is held for the plugin like the other
       * media results. The user's picture is never changed. The handle must be a picture the plugin
       * holds. Install the model first. Errors: `bad_args` (not a held picture, a clip, or a picture
       * over 64 million pixels), `not_found`, `busy`, `storage_full`, `model_missing`, `media_failed`.
       */
      removeBackground: (args) => call("media.removeBackground", args),
      /**
       * Whether the background removal model is installed, its size in bytes, and the download state.
       * Calling it also starts media.backgroundModel events for this plugin. Errors: `media_failed`.
       */
      removeBackgroundModel: () => call("media.removeBackgroundModel"),
      /**
       * Needs a click. Resolves at once with `{ started: true }`: the download then runs on its own.
       * Completion and failure show only in media.backgroundModel events (a failed download shows as
       * `downloading` back to false with `installed` still false). Errors: `needs_click`.
       */
      installRemoveBackgroundModel: () => call("media.installRemoveBackgroundModel")
    },
    characters: {
      list: () => call("characters.list"),
      /** Needs a click. Resolves null when the user cancels. */
      pick: () => call("characters.pick"),
      sheet: (args) => call("characters.sheet", args)
    },
    /** Listen for a host event. Returns the unsubscribe. */
    on(event, fn) {
      return onBridgeEvent(event, fn);
    }
  };
  var INSTALL_BUTTON_TAG = "simpligen-install-button";
  var ACTION_LABEL = {
    install: "Install",
    pause: "Pause",
    resume: "Resume",
    retry: "Retry"
  };
  function defineInstallButton() {
    const g = globalThis;
    if (!g.customElements || !g.HTMLElement || g.customElements.get(INSTALL_BUTTON_TAG)) return;
    class InstallButton extends g.HTMLElement {
      #off = null;
      #ref = null;
      #view = null;
      #error = "";
      #root = null;
      #actionKey = "";
      #parts = null;
      connectedCallback() {
        const presetId = this.getAttribute("preset");
        if (!presetId) return;
        const mediaType = this.getAttribute("media-type");
        this.#ref = mediaType ? { presetId, mediaType } : { presetId };
        const ref = this.#ref;
        this.#off = simpligen.on("presets.view", (e) => {
          if (e.id !== ref.presetId || ref.mediaType && e.mediaType !== ref.mediaType) return;
          this.#view = e.view;
          this.#error = "";
          this.#draw();
        });
        simpligen.presets.watch(ref).catch((err) => this.#fail(err));
        this.#draw();
      }
      disconnectedCallback() {
        if (this.#off) this.#off();
        this.#off = null;
        if (this.#ref) simpligen.presets.unwatch(this.#ref).catch(() => {
        });
        this.#ref = null;
      }
      #fail(err) {
        this.#error = err instanceof Error ? err.message : "Something went wrong.";
        this.#draw();
      }
      // Runs inside the click handler with no await before the call: installing needs the click.
      #act(action2) {
        const ref = this.#ref;
        if (!ref) return;
        const run2 = action2 === "pause" ? simpligen.presets.pause(ref) : action2 === "resume" ? simpligen.presets.resume(ref) : simpligen.presets.install(ref);
        run2.catch((err) => this.#fail(err));
      }
      // Updates the parts in place. Buttons are rebuilt only when the action set changes: a view
      // arrives on every progress step, and a button replaced between mousedown and mouseup
      // would lose the click.
      #draw() {
        const doc = this.ownerDocument;
        if (!this.#parts) {
          const root2 = doc.createElement("div");
          const label2 = doc.createElement("div");
          label2.className = "sg-label";
          const detail2 = doc.createElement("div");
          detail2.className = "sg-detail";
          const bar22 = doc.createElement("progress");
          bar22.setAttribute("max", "100");
          const actions2 = doc.createElement("div");
          actions2.className = "sg-actions";
          const error2 = doc.createElement("div");
          error2.className = "sg-error";
          error2.setAttribute("role", "alert");
          this.#parts = { label: label2, detail: detail2, bar: bar22, actions: actions2, error: error2 };
          this.replaceChildren(root2);
          this.#root = root2;
        }
        const { label, detail, bar: bar2, actions, error } = this.#parts;
        const root = this.#root;
        const view = this.#view;
        const place = (node, show) => {
          if (show && node.parentNode !== root) root.appendChild(node);
          else if (!show && node.parentNode === root) root.removeChild(node);
        };
        place(label, view !== null);
        place(detail, view !== null && view.detail !== "");
        place(bar2, view !== null && view.progress !== null);
        place(actions, view !== null && view.actions.length > 0);
        place(error, this.#error !== "");
        if (view) {
          label.textContent = view.label;
          detail.textContent = view.detail;
          if (view.progress !== null) bar2.setAttribute("value", String(view.progress));
          const key = view.actions.join(",");
          if (key !== this.#actionKey) {
            this.#actionKey = key;
            actions.replaceChildren();
            for (const action2 of view.actions) {
              const b = doc.createElement("button");
              b.setAttribute("type", "button");
              b.setAttribute("data-action", action2);
              b.textContent = ACTION_LABEL[action2];
              b.addEventListener("click", () => this.#act(action2));
              actions.appendChild(b);
            }
          }
        }
        error.textContent = this.#error;
      }
    }
    g.customElements.define(INSTALL_BUTTON_TAG, InstallButton);
  }
  defineInstallButton();
  function pickRunnable(ids, views) {
    const first = (ok) => ids.find((id) => {
      const view = views.get(id);
      return view !== void 0 && ok(view);
    });
    return first((v) => v.local.offered || v.cloud.offered) ?? first((v) => v.local.blocked === true || v.cloud.blocked === true) ?? ids.find((id) => views.has(id)) ?? null;
  }
  var isShownSide = (side) => side.offered || side.blocked === true;
  var pages = /* @__PURE__ */ new WeakMap();
  var mayShare = (a, b) => a.presetId === b.presetId && (a.mediaType === void 0 || b.mediaType === void 0 || a.mediaType === b.mediaType);
  function holdRunWatch(page, ref) {
    const held = pages.get(page) ?? /* @__PURE__ */ new Set();
    pages.set(page, held);
    const own = { ...ref };
    held.add(own);
    return () => held.delete(own) && ![...held].some((other) => mayShare(own, other));
  }
  var RUN_BUTTON_TAG = "simpligen-run-button";
  var RUN_INPUTS_DEBOUNCE_MS = 300;
  var SIDES = [["local", "This PC"], ["cloud", "Cloud"]];
  var STATE_LABEL = { install: "", installing: "Installing", ready: "", unavailable: "Not available" };
  var FIX_LABEL = { "sign-in": "Sign in", "top-up": "Buy tokens" };
  var isFix = (name) => Object.prototype.hasOwnProperty.call(FIX_LABEL, name);
  var messageOf = (err) => err instanceof Error ? err.message : "Something went wrong.";
  function defineRunButton() {
    const g = globalThis;
    if (!g.customElements || !g.HTMLElement || g.customElements.get(RUN_BUTTON_TAG)) return;
    class RunButton extends g.HTMLElement {
      #inputs;
      #timer = null;
      #off = null;
      #refs = [];
      #releases = [];
      #views = /* @__PURE__ */ new Map();
      #mediaTypes = /* @__PURE__ */ new Map();
      #watchErrors = /* @__PURE__ */ new Map();
      #error = "";
      // A refused run stays on screen through new views, until the next click or inputs change.
      #runError = "";
      #picked = null;
      #shown = null;
      #submitting = false;
      // The shown side is blocked: Run is drawn disabled, and a click on it (a disabled button can still be
      // clicked from script) does nothing.
      #runBlocked = false;
      #actionKey = "";
      #parts = null;
      get inputs() {
        return this.#inputs;
      }
      set inputs(value) {
        this.#inputs = value;
        if (!this.#off) return;
        if (this.#runError) {
          this.#runError = "";
          this.#draw();
        }
        this.#clearTimer();
        this.#timer = setTimeout(() => {
          this.#timer = null;
          this.#watch();
        }, RUN_INPUTS_DEBOUNCE_MS);
      }
      connectedCallback() {
        const ids = (this.getAttribute("preset") ?? "").split(/\s+/).filter(Boolean);
        if (ids.length === 0) return;
        const mediaType = this.getAttribute("media-type");
        this.#refs = ids.map((presetId) => mediaType ? { presetId, mediaType } : { presetId });
        this.#views.clear();
        this.#watchErrors.clear();
        this.#error = "";
        this.#runError = "";
        this.#releases = this.#refs.map((ref) => holdRunWatch(this.ownerDocument, ref));
        this.#off = simpligen.on("presets.runView", (e) => {
          if (!ids.includes(e.id) || mediaType && e.mediaType !== mediaType) return;
          this.#views.set(e.id, e.view);
          this.#mediaTypes.set(e.id, e.mediaType);
          this.#watchErrors.delete(e.id);
          this.#error = "";
          this.#draw();
        });
        requireHost().catch((err) => this.#fail(err));
        this.#watch();
        this.#draw();
      }
      disconnectedCallback() {
        this.#clearTimer();
        if (this.#off) this.#off();
        this.#off = null;
        this.#refs.forEach((ref, i) => {
          if (this.#releases[i]()) simpligen.presets.unwatchRun(ref).catch(() => {
          });
        });
        this.#refs = [];
        this.#releases = [];
        this.#shown = null;
      }
      #clearTimer() {
        if (this.#timer !== null) clearTimeout(this.#timer);
        this.#timer = null;
      }
      #watch() {
        const inputs = this.#inputs;
        for (const ref of this.#refs) {
          simpligen.presets.watchRun(inputs === void 0 ? ref : { ...ref, inputs }).catch((err) => {
            this.#watchErrors.set(ref.presetId, messageOf(err));
            this.#draw();
          });
        }
      }
      #fail(err) {
        this.#error = messageOf(err);
        this.#draw();
      }
      #emit(name, detail) {
        this.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));
      }
      // Runs inside the click handler with no await before the call: installing needs the click.
      #install() {
        if (!this.#shown) return;
        this.#error = "";
        this.#runError = "";
        this.#draw();
        simpligen.presets.install(this.#shown.ref).catch((err) => this.#fail(err));
      }
      // Runs inside the click handler with no await before the call: SimpliGen opens it only from a click.
      #openAccount(action2) {
        this.#error = "";
        this.#runError = "";
        this.#draw();
        simpligen.cloud.openAccount({ action: action2 }).catch((err) => this.#fail(err));
      }
      // One run at a time: a cloud run is answered only after SimpliGen's card, and a second click
      // would ask for a second one.
      #run() {
        const shown = this.#shown;
        if (!shown || this.#submitting) return;
        this.#submitting = true;
        this.#error = "";
        this.#runError = "";
        this.#draw();
        const args = { presetId: shown.ref.presetId, mediaType: shown.mediaType, inputs: this.#inputs, backend: shown.side };
        simpligen.queue.submit(args).then(
          (job) => this.#emit("simpligen-submitted", { jobId: job.jobId }),
          // Saying no to the card is an answer, not an error.
          (err) => {
            if (isToolkitError(err, "declined")) this.#emit("simpligen-declined");
            else this.#runError = messageOf(err);
          }
        ).finally(() => {
          this.#submitting = false;
          this.#draw();
        });
      }
      #build() {
        const doc = this.ownerDocument;
        const make = (className) => {
          const node = doc.createElement("div");
          node.className = className;
          return node;
        };
        const parts = {
          root: doc.createElement("div"),
          label: make("sg-label"),
          sides: make("sg-backend"),
          time: make("sg-time"),
          price: make("sg-price"),
          reason: make("sg-reason"),
          actions: make("sg-actions"),
          error: make("sg-error")
        };
        parts.error.setAttribute("role", "alert");
        for (const [side, text] of SIDES) {
          const b = doc.createElement("button");
          b.setAttribute("type", "button");
          b.setAttribute("data-backend", side);
          b.textContent = text;
          b.addEventListener("click", () => {
            this.#picked = side;
            this.#runError = "";
            this.#draw();
          });
          parts.sides.appendChild(b);
        }
        this.replaceChildren(parts.root);
        return parts;
      }
      // Updates the parts in place. Buttons are rebuilt only when the action set changes, so a new
      // view between mousedown and mouseup does not lose the click.
      #draw() {
        if (!this.#off) return;
        this.#parts ??= this.#build();
        const { root, label, sides, time, price, reason, actions, error } = this.#parts;
        const ids = this.#refs.map((ref) => ref.presetId);
        const id = pickRunnable(ids, this.#views);
        const view = id === null ? null : this.#views.get(id);
        const both = view !== null && isShownSide(view.local) && isShownSide(view.cloud);
        const side = view === null ? "local" : both && this.#picked ? this.#picked : view.chosen;
        this.#shown = view === null ? null : { ref: this.#refs[ids.indexOf(id)], mediaType: this.#mediaTypes.get(id), side };
        const chosen = view === null ? null : view[side];
        const names = [];
        if (view?.state === "install") names.push("install");
        const blocked = chosen !== null && !chosen.offered && chosen.blocked === true;
        if (chosen?.offered || blocked) names.push("run");
        if (blocked && chosen.fix && isFix(chosen.fix)) names.push(chosen.fix);
        const failed = this.#runError || this.#error || (view === null ? [...this.#watchErrors.values()][0] ?? "" : this.#watchErrors.get(id) ?? "");
        const state = view === null ? failed ? "" : "Checking" : blocked && view.state === "unavailable" ? "" : STATE_LABEL[view.state];
        const texts = [
          [label, state],
          [time, chosen?.minutes === void 0 ? "" : `usually ${chosen.minutes} min`],
          [price, chosen?.credits === void 0 ? "" : `${chosen.credits} ${chosen.credits === 1 ? "credit" : "credits"}`],
          [reason, chosen && !chosen.offered ? chosen.reason ?? "" : ""],
          [error, failed]
        ];
        for (const [node, text] of texts) node.textContent = text;
        for (const b of Array.from(sides.children)) b.setAttribute("aria-pressed", String(b.getAttribute("data-backend") === side));
        const wanted = [label, sides, time, price, reason, actions, error].filter((node) => node === sides ? both : node === actions ? names.length > 0 : node.textContent !== "");
        for (const node of Array.from(root.children)) if (!wanted.includes(node)) root.removeChild(node);
        wanted.forEach((node, i) => {
          if (root.children[i] !== node) root.insertBefore(node, root.children[i] ?? null);
        });
        const key = names.join(",");
        if (key !== this.#actionKey) {
          this.#actionKey = key;
          actions.replaceChildren();
          for (const name of names) {
            const b = this.ownerDocument.createElement("button");
            b.setAttribute("type", "button");
            b.setAttribute("data-action", name);
            b.textContent = name === "install" ? "Install" : isFix(name) ? FIX_LABEL[name] : "Run";
            b.addEventListener("click", () => {
              if (name === "install") this.#install();
              else if (isFix(name)) this.#openAccount(name);
              else if (!this.#runBlocked) this.#run();
            });
            actions.appendChild(b);
          }
        }
        this.#runBlocked = blocked;
        const run2 = actions.querySelector('[data-action="run"]');
        if (run2 && (this.#submitting || blocked)) run2.setAttribute("disabled", "");
        else if (run2) run2.removeAttribute("disabled");
      }
    }
    g.customElements.define(RUN_BUTTON_TAG, RunButton);
  }
  defineRunButton();

  // ui25.js
  var $ = (id) => document.getElementById(id);
  var live = isInSimpliGen();
  var say = (t) => $("status").textContent = t;
  var el = (tag, t) => {
    let e = document.createElement(tag);
    if (t) e.textContent = t;
    return e;
  };
  var modes = ["zt", "sdxl", "mini-edit", "prism-t2v", "prism-i2v", "prism-ref2v"];
  var moves = "No added motion|Locked off|Dolly in|Dolly out|Slow zoom|Dolly zoom|Orbit left|Orbit right|Side tracking|Follow from behind|Pan left|Pan right|Whip pan|Tilt up|Tilt down|Crane up|Crane down|Handheld|Steadicam|Low drone flight|360\xB0 roll|Rack focus|Slow motion|POV|Robot arm|Helicopter shot|Tracking shot|Pedestal up|Pedestal down|Truck left|Truck right|Crash zoom|FPV drone|Arc shot|Boom reveal|Snorricam|Whip tilt|Push through";
  var fields = {
    genre: ["Genre", "Auto|Action|Drama|Comedy|Horror|Sci-fi|Documentary|Romance|Fantasy|Thriller|Western|Film noir|Adventure|Commercial|Survival"],
    era: ["Era", "Auto|1890s|1900s|1910s|1920s|1930s|1940s|1950s|1960s|1970s|1980s|1990s|2000s|2010s|2020s|Near future"],
    subject: ["Character name", "text"],
    appearance: ["Appearance and wardrobe", "text"],
    location: ["Location", "text"],
    emotion: ["Performance", "Auto|Joy|Trust|Fear|Surprise|Sadness|Disgust|Anger|Anticipation|Calm|Awe"],
    tint: ["Light color", "color"],
    brightness: ["Brightness %", "number"],
    diffusion: ["Diffusion %", "number"],
    azimuth: ["Light angle \xB0", "number"],
    track: ["Audio track", "On|Off"],
    "01   /   Generation": null,
    mode: ["Model and input", "Z-Image Turbo \xB7 Text to image|SDXL \xB7 Text to image|H3 \xB7 Image editing|H3 \xB7 Text to video|H3 \xB7 First and last frames|H3 \xB7 References to video", 1],
    ratio: ["Aspect ratio", "16:9|21:9|9:16|1:1|4:3|3:4"],
    seed: ["Seed \xB7 blank for random", "number"],
    duration: ["Seconds", "5|3|4|6|8|10"],
    tempo: ["Pacing", "Auto|Single shot|Calm|Dynamic|Chaotic|Continuous shot|Slow cuts|Moderate pace|Quick cuts|Fast montage"],
    "02   /   Camera and optics": null,
    camera: ["Camera", "Auto|Modern|Digital cinema|35 mm film|Super 16 mm|Super 8 mm|DV camcorder|Large format"],
    lens: ["Lens", "Auto|Clean sharp|Vintage anamorphic|Petzval|Sharp spherical|Anamorphic|Soft vintage|Macro|Fisheye|Tilt-shift"],
    focal: ["Focal length", "Auto|35 mm|14 mm|18 mm|24 mm|28 mm|50 mm|65 mm|85 mm|100 mm|135 mm|200 mm"],
    iris: ["Aperture", "Auto|f/4|f/1.4|f/2|f/2.8|f/5.6|f/8|f/11|f/16"],
    size: ["Framing", "Medium shot|Extreme wide shot|Wide shot|Full shot|Cowboy shot|Close-up|Extreme close-up|Insert shot|Over the shoulder"],
    angle: ["Angle", "Eye level|High angle|Low angle|Overhead|Worm\u2019s eye|Dutch angle|Point of view|Aerial"],
    "03   /   Photography": null,
    light: ["Lighting", "Auto|Manual|Silhouette|Practicals|Overhead fall|Contre-jour|Soft cross|Soft daylight|Golden hour|Blue hour|Chiaroscuro|Backlight|Window light|Night neon|Volumetric|Rembrandt|Candlelight|Hard sunlight"],
    look: ["Color", "Auto|Film colors|Black gloss|Candy pink|Lime jam|Nostalgic blue|Muted olive|Faded burgundy|Lavender mist|Desert ochre|Ice blue|Deep emerald|Kodachrome reds|Dusty peach|Neon violet|Copper shadows|Amber haze|Muted cyan|Steel grey|Sepia|Blue monochrome|Warm ivory|Rose gold|Forest green|Ocean turquoise|Bleach bypass|Silver gelatin|Cross processed|Technicolor|Crimson shadows|Indigo dusk|Soft coral|Honey gold|Sage green|Pale mint|Midnight blue|Rust and charcoal|Violet and gold|Cyan and magenta|Earth tones|Matte blacks|Vintage postcard|Cold chrome|Faded denim|Soft lilac|Sand and sky|Warm tungsten|Neutral|Teal and orange|Pastel|Black and white|Cool desaturated|Warm film|High contrast"],
    continuity: ["Continuity \xB7 wardrobe, location and details", "text", 1],
    "04   /   Motion and sound": null,
    move: ["Movement 1", moves],
    speed: ["Speed", "Normal|Very slow|Slow|Fast|Accelerating"],
    second: ["Movement 2", moves],
    third: ["Movement 3", moves],
    sound: ["Ambience and dialogue", "text", 1]
  };
  var keys = Object.keys(fields).filter((k) => fields[k]);
  var videoKeys = ["duration", "tempo", "move", "speed", "second", "third", "sound"];
  var list = [];
  var idx = 0;
  var busy = false;
  var stop = false;
  var jobId;
  var visible;
  var watcher;
  var storeRows = globalThis.planoCatalog.rows;
  var classicLoras = {
    zt: [
      { key: "lora_1", label: "Pastel Pinup", file: "ZImageTurbo_PastelPinup_kkpinup_r7.safetensors" },
      { key: "lora_2", label: "Realistic Snapshot v3.5", file: "RealisticSnapShotz-Image-TurboV3.5.safetensors" },
      { key: "lora_3", label: "Flow DPO Enhancer", file: "zit_fdpo_v1.safetensors" }
    ],
    "mini-edit": [
      { key: "lora_1", label: "Dragonball Anime Style", file: "DBStyle_MMH3_V3.safetensors" },
      { key: "lora_2", label: "Anime Flat Style", file: "Minimax Image - Flat Style.safetensors" },
      { key: "lora_3", label: "Hyperdetailed Colored Pencil", file: "HyperDetailedPencil_H3.safetensors" },
      { key: "lora_4", label: "80s Fantasy Movie", file: "80sFantasyMovieMiniMaxH3Image.safetensors" },
      { key: "lora_5", label: "60s Psychedelic Movie", file: "60sPsychadelicMiniMaxH3Image.safetensors" },
      { key: "lora_6", label: "30s Technicolor Movie", file: "30sTechnicolorMovie_minimaxh3_3339408_epoch_10.safetensors" },
      { key: "lora_7", label: "Studio Biederer", file: "bierderMiniMaxH3Image.safetensors" }
    ]
  };
  var classic = [
    ["Z-Image Turbo \xB7 Text to image", 0],
    ["SDXL \xB7 Text to image", 0],
    ["MiniMax H3 \xB7 Image editing", 4],
    ["MiniMax H3 Open \xB7 Text to Video", 0],
    ["MiniMax H3 Open \xB7 Image to Video", 2],
    ["MiniMax H3 Open \xB7 Reference to Video", 4]
  ].map(([name, max], i) => ({ name, id: modes[i], media: i < 3 ? "image" : "video", min: max ? 1 : 0, max, classic: true, loras: classicLoras[modes[i]] }));
  var profiles = [...classic.slice(0, 3), ...storeRows.sort((a, b) => a.name.localeCompare(b.name))];
  var byID = new Map(profiles.map((p) => [p.id, p]));
  var profile = (s) => byID.get(s.mode);
  function withImage(s, count = 1) {
    const p = profile(s);
    const candidates = profiles.filter((x) => x.media === "video" && x.pack === p.pack && x.max >= count && x.min <= count);
    return candidates.find((x) => x.file === p.file && x.firstLast)?.id || candidates.find((x) => x.file === p.file && x.id.endsWith("-i2v"))?.id || candidates.find((x) => x.file === p.file)?.id;
  }
  var minimum = (s) => profile(s)?.min || 0;
  var mode = (s) => !video(s) ? limit(s) ? 2 : 0 : s.mode.endsWith("i2v") ? 4 : s.mode.endsWith("ref2v") ? 5 : 3;
  var video = (s) => profile(s)?.media === "video";
  var limit = (s) => profile(s)?.max || 0;
  var current = () => list[idx];
  var modelModal = el("dialog");
  modelModal.id = "modelModal";
  var mmHead = el("div");
  mmHead.className = "mmHead";
  var mmTitle = el("h2", "Image Models & Store Presets");
  mmTitle.id = "mmTitle";
  var mmClose = btn("\xD7", () => modelModal.close());
  mmClose.id = "mmClose";
  mmClose.setAttribute("aria-label", "Close");
  mmHead.append(mmTitle, mmClose);
  var modelBox = el("div");
  modelBox.id = "modelBox";
  var mmTabs = el("div");
  mmTabs.id = "mmTabs";
  mmTabs.setAttribute("role", "tablist");
  var activeModelTab = "installed";
  var activeChip = "All";
  var tabBtns = {};
  for (const key of ["installed", "cloud", "all"]) {
    const tb = btn("", () => {
      browsing = false;
      activeModelTab = key;
      matches.scrollTop = 0;
      statusFilter.value = key === "installed" ? "Ready" : key === "cloud" ? "Cloud" : "All models";
      drawModels();
    });
    tb.dataset.tab = key;
    tb.setAttribute("role", "tab");
    tabBtns[key] = tb;
    mmTabs.append(tb);
  }
  var mmSearchRow = el("div");
  mmSearchRow.id = "mmSearchRow";
  var mmSearchWrap = el("div");
  mmSearchWrap.className = "mmSearchWrap";
  var mmSearchIcon = el("span");
  mmSearchIcon.className = "mmSearchIcon";
  mmSearchIcon.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  var findModel = el("input");
  findModel.type = "search";
  findModel.placeholder = "Search checkpoints\u2026";
  mmSearchWrap.append(mmSearchIcon, findModel);
  var filterModel = el("select");
  filterModel.title = "Filter by input";
  filterModel.hidden = true;
  for (let [t, v] of [["All inputs", ""], ["Text only", "text"], ["With references", "ref"]]) filterModel.add(new Option(t, v));
  var statusFilter = el("select");
  statusFilter.title = "Model status";
  statusFilter.id = "availability";
  statusFilter.hidden = true;
  for (const t of ["All models", "Ready", "Cloud", "Needs files", "Reload required", "Unavailable"]) statusFilter.add(new Option(t, t));
  var checkBtn = btn("\u21BB Refresh", () => checkFiles(true));
  checkBtn.id = "mmRefresh";
  var mmChips = el("div");
  mmChips.id = "mmChips";
  var matches = el("div");
  var caption = el("p");
  caption.hidden = true;
  matches.id = "modelMatches";
  var unavailable = el("details");
  var excluded = planoCatalog.excluded || [];
  var onlyHost = el("details");
  onlyHost.id = "onlyHost";
  onlyHost.append(el("summary", "Use SimpliGen Generate for these presets (" + excluded.length + ")"));
  for (const [n, why] of excluded) onlyHost.append(el("p", n + " \xB7 " + why.replace("node_not_allowed", "Unsupported node")));
  var imageSkip = planoCatalog.skip.filter(([name]) => !excluded.some(([n]) => n === name));
  var summary = el("summary", "Unsupported presets (" + imageSkip.length + ")");
  unavailable.id = "unsupported";
  unavailable.append(summary);
  for (const [name, why] of imageSkip) unavailable.append(el("p", name + " \xB7 " + why.replace("node_not_allowed", "Unsupported node")));
  mmSearchRow.append(mmSearchWrap, checkBtn);
  modelBox.append(mmTabs, mmSearchRow, mmChips, matches, unavailable, onlyHost, filterModel, statusFilter, caption);
  var mmFoot = el("div");
  mmFoot.id = "mmFoot";
  var mmFootInfo = el("div");
  mmFootInfo.className = "mmFootInfo";
  var mmFootTop = el("div");
  mmFootTop.className = "mmFootTop";
  var mmSelName = el("strong");
  mmSelName.id = "mmSelName";
  var mmFootRefresh = btn("\u21BB", () => checkFiles(true));
  mmFootRefresh.id = "mmFootRefresh";
  mmFootRefresh.title = "Refresh availability";
  mmFootTop.append(mmSelName, mmFootRefresh);
  var mmSelStatus = el("div");
  mmSelStatus.id = "mmSelStatus";
  var mmFootNote = el("p");
  mmFootNote.id = "mmFootNote";
  mmFootInfo.append(mmFootTop, mmSelStatus, mmFootNote);
  var mmFootActions = el("div");
  mmFootActions.className = "mmFootActions";
  var mmSeedWrap = el("label", "Seed");
  mmSeedWrap.className = "mmSeedWrap";
  var mmSeedInput = el("input");
  mmSeedInput.type = "number";
  mmSeedInput.id = "mmSeed";
  mmSeedInput.placeholder = "Random";
  mmSeedInput.oninput = () => {
    current().seed = mmSeedInput.value;
    $("seed").value = mmSeedInput.value;
    update();
  };
  mmSeedWrap.append(mmSeedInput);
  var mmDone = btn("Done", () => modelModal.close());
  mmDone.id = "mmDone";
  mmFootActions.append(mmSeedWrap, mmDone);
  mmFoot.append(mmFootInfo, mmFootActions);
  modelModal.append(mmHead, modelBox, mmFoot);
  modelModal.addEventListener("click", (e) => {
    if (e.target === modelModal) modelModal.close();
  });
  modelModal.addEventListener("close", () => {
    if (openGroup === "model") {
      openGroup = "";
      sync();
    }
  });
  var LORA_CATS = ["Anime", "Character", "Style", "Cinematic", "Realism", "Turbo", "Utility"];
  function loraCategory(l) {
    const t = (l.label + " " + l.file).toLowerCase();
    if (/niji|anime|ova|dragonball/.test(t)) return "Anime";
    if (/character|portrait2char|pose studio/.test(t)) return "Character";
    if (/fantasy movie|noir film|psychedelic movie|technicolor movie|afterlight/.test(t)) return "Cinematic";
    if (/ultrareal|realism|realistic|vintage photo/.test(t)) return "Realism";
    if (/8-?step|turbo|dmd|ref2va-acc|fl2v/.test(t)) return "Turbo";
    if (/enhancer|unchained|unlocked|outpaint|textfusion|fdpo/.test(t)) return "Utility";
    return "Style";
  }
  var loraModal = el("dialog");
  loraModal.id = "loraModal";
  var lmHead = el("div");
  lmHead.className = "mmHead";
  var lmTitle = el("h2", "Model LoRAs");
  lmTitle.id = "lmTitle";
  var lmClose = btn("\xD7", () => loraModal.close());
  lmClose.id = "lmClose";
  lmClose.setAttribute("aria-label", "Close");
  lmHead.append(lmTitle, lmClose);
  var lmBody = el("div");
  lmBody.id = "lmBody";
  var lmSubRow = el("div");
  lmSubRow.id = "lmSubRow";
  var lmSub = el("div");
  lmSub.id = "lmSub";
  var lmClear = btn("Clear all", () => {
    const s = current(), avail = profile(s)?.loras || [];
    if (s.loras) for (const l of avail) delete s.loras[l.file];
    sync();
  });
  lmClear.id = "lmClear";
  lmSubRow.append(lmSub, lmClear);
  var lmCloudWarn = el("p", "Cloud is selected \u2014 switch to PC to apply local LoRAs.");
  lmCloudWarn.className = "loraCloudWarn";
  lmCloudWarn.hidden = true;
  var lmSearchWrap = el("div");
  lmSearchWrap.className = "mmSearchWrap";
  var lmSearchIcon = el("span");
  lmSearchIcon.className = "mmSearchIcon";
  lmSearchIcon.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  var lmSearch = el("input");
  lmSearch.type = "search";
  lmSearch.id = "lmSearch";
  lmSearch.placeholder = "Filter LoRAs by name, style, or trigger...";
  lmSearchWrap.append(lmSearchIcon, lmSearch);
  var lmChips = el("div");
  lmChips.id = "lmChips";
  var activeLoraChip = "All";
  var lmList = el("div");
  lmList.id = "lmList";
  lmBody.append(lmSubRow, lmCloudWarn, lmSearchWrap, lmChips, lmList);
  var lmFoot = el("div");
  lmFoot.id = "lmFoot";
  var lmNote = el("p");
  lmNote.id = "lmNote";
  lmNote.innerHTML = "Stack multiple local LoRAs from your <code>loras</code> folder and adjust each weight independently. Disabled LoRAs run at 0 strength with zero overhead.";
  var lmDone = btn("Done", () => loraModal.close());
  lmDone.id = "lmDone";
  lmFoot.append(lmNote, lmDone);
  loraModal.append(lmHead, lmBody, lmFoot);
  loraModal.addEventListener("click", (e) => {
    if (e.target === loraModal) loraModal.close();
  });
  loraModal.addEventListener("close", () => {
    if (openGroup === "loras") {
      openGroup = "";
      sync();
    }
  });
  lmSearch.oninput = () => drawLorasModal();
  function drawLorasModal() {
    const s = current(), p = profile(s), avail = p?.loras || [];
    if (!s.loras) s.loras = {};
    const act = activeLoraEntries(s);
    lmSub.textContent = p.name + " \xB7 " + avail.length + " local " + (avail.length === 1 ? "LoRA" : "LoRAs") + (act.length ? " \xB7 " + act.length + " active" : "");
    lmClear.hidden = !act.length;
    lmCloudWarn.hidden = effectiveBackend(s) !== "cloud";
    const present = LORA_CATS.filter((c) => avail.some((l) => loraCategory(l) === c));
    const chips = ["All", ...present];
    if (!chips.includes(activeLoraChip)) activeLoraChip = "All";
    lmChips.replaceChildren(...chips.map((c) => {
      const b = btn(c, () => {
        activeLoraChip = c;
        lmList.scrollTop = 0;
        drawLorasModal();
      });
      b.className = "mmChip";
      b.setAttribute("aria-pressed", String(activeLoraChip === c));
      return b;
    }));
    lmChips.hidden = present.length < 2;
    const q = lmSearch.value.trim().toLowerCase();
    const filtered = avail.filter((l) => {
      const cat = loraCategory(l);
      if (activeLoraChip !== "All" && cat !== activeLoraChip) return false;
      return (l.label + " " + l.file + " " + cat).toLowerCase().includes(q);
    });
    lmList.replaceChildren(...filtered.map((l) => {
      const cat = loraCategory(l), val = Number(s.loras[l.file]) || 0, on = val > 0;
      const row = el("div");
      row.className = "loraRow" + (on ? " on" : "");
      const toggleBtn = btn("", () => {
        if (on) delete s.loras[l.file];
        else s.loras[l.file] = 0.8;
        sync();
      });
      toggleBtn.className = "loraToggle";
      toggleBtn.setAttribute("aria-pressed", String(on));
      const box = el("span", on ? "\u2713" : "");
      box.className = "loraBox";
      const info = el("div");
      info.className = "loraInfo";
      const top = el("div");
      top.className = "loraTopLine";
      top.append(el("strong", l.label), Object.assign(el("span", cat), { className: "loraTag" }));
      const sub = el("small", l.file);
      sub.className = "loraFile";
      info.append(top, sub);
      toggleBtn.append(box, info);
      row.append(toggleBtn);
      if (on) {
        const ctrl = el("div");
        ctrl.className = "loraSliderWrap";
        const slider = el("input");
        slider.type = "range";
        slider.min = "0.05";
        slider.max = "1.5";
        slider.step = "0.05";
        slider.value = String(val);
        const readout = el("span", val.toFixed(2));
        readout.className = "loraVal";
        slider.oninput = () => {
          const n = Number(slider.value);
          s.loras[l.file] = n;
          readout.textContent = n.toFixed(2);
          const count = activeLoraEntries(s).length;
          lorasBtn.textContent = "LoRAs (" + count + ")";
          lmSub.textContent = p.name + " \xB7 " + avail.length + " local " + (avail.length === 1 ? "LoRA" : "LoRAs") + " \xB7 " + count + " active";
        };
        ctrl.append(slider, readout);
        row.append(ctrl);
      }
      return row;
    }));
    if (!filtered.length) lmList.append(el("p", "No matching LoRAs for this model."));
  }
  var checks = /* @__PURE__ */ new Map();
  var checking = false;
  var lastCheck = { image: 0, video: 0 };
  var isModalOpen = () => modelModal.open;
  var FAMILIES = ["Krea", "MOSS", "FLUX", "Ideogram", "MiniMax", "Qwen", "Z-Image", "Ming", "SenseNova", "SDXL"];
  var FAMILY_THUMB = { Krea: "still1.jpg", MOSS: "still3.jpg", FLUX: "still0.jpg", Ideogram: "still11.jpg", MiniMax: "still7.jpg", Qwen: "still4.jpg", "Z-Image": "still2.jpg", Ming: "still10.jpg", SenseNova: "still8.jpg", SDXL: "still9.jpg", Other: "still5.jpg" };
  function imageFamily(x) {
    const t = (x.name + " " + (x.pack || "")).toLowerCase();
    if (/z-image/.test(t)) return "Z-Image";
    if (/krea|kroma/.test(t)) return "Krea";
    if (/moss/.test(t)) return "MOSS";
    if (/flux/.test(t)) return "FLUX";
    if (/ideogram/.test(t)) return "Ideogram";
    if (/minimax|h3/.test(t)) return "MiniMax";
    if (/qwen|chatr|noct q/.test(t)) return "Qwen";
    if (/ming/.test(t)) return "Ming";
    if (/sensenova/.test(t)) return "SenseNova";
    if (/sdxl|animagine|illustrious|noobai/.test(t)) return "SDXL";
    return "Other";
  }
  function videoKindChip(x) {
    if (x.firstLast || x.id.endsWith("-i2v")) return "I2V \xB7 FL2V";
    if (x.id.endsWith("-ref2v")) return "Ref2V";
    return "T2V";
  }
  function modelBadges(x) {
    const out = [];
    if (x.media === "video") {
      out.push(x.firstLast ? "I2V \xB7 FL2V" : x.id.endsWith("-i2v") ? "I2V" : x.id.endsWith("-ref2v") ? "Ref2V" : "T2V");
      if (/prism|turbo|8-step|8 step|fast/i.test(x.name)) out.push("8-Step");
      if (x.hasCloud) out.push("\u2601 Cloud");
    } else {
      const n = x.name;
      if (/nvfp4/i.test(n)) out.push("NVFP4");
      else if (/int8/i.test(n)) out.push("INT8");
      else if (/fp8/i.test(n)) out.push("FP8");
      else if (/bf16/i.test(n)) out.push("BF16");
      if (/16 mp/i.test(n)) out.push("16 MP");
      else if (/4mp/i.test(n)) out.push("4MP");
      if (x.max > 0) out.push(x.min === x.max ? x.max + " img" : x.min + "\u2013" + x.max + " img");
      if (x.hasCloud) out.push("Store \xB7 Cloud");
    }
    return out.slice(0, 3);
  }
  function isInstalledModel(x, s) {
    const st = checks.get(targetID(x, s));
    if (st === "Ready") return true;
    if (st === "Needs files" || st === "Reload required" || st === "Unavailable") return false;
    if (x.id === "sdxl") return false;
    return x.onDisk !== false;
  }
  function targetID(x, s) {
    const v = { ...s, mode: x.id };
    if (x.res && !x.res.includes(v.res)) v.res = x.res[0];
    if (!x.hasSound) v.track = "On";
    return storeID(v);
  }
  async function timedCheck(task, ms = 15e3) {
    let t;
    try {
      return await Promise.race([task, new Promise((_, fail) => {
        t = setTimeout(() => fail(Error("Timeout")), ms);
      })]);
    } finally {
      clearTimeout(t);
    }
  }
  function visibleModels(s, kind) {
    const q = findModel.value.trim().toLowerCase();
    return profiles.filter((x) => x.media === kind && [x.name, x.file, x.pack].join(" ").toLowerCase().includes(q) && (activeChip === "All" || (kind === "video" ? videoKindChip(x) === activeChip : imageFamily(x) === activeChip)) && (!filterModel.value || filterModel.value === "ref" === !!x.max));
  }
  async function checkFiles(force = false) {
    if (checking || !live) return;
    const shot = { ...current(), refs: [...current().refs] }, kind = profile(shot).media, isVideo = kind === "video";
    const freshScan = force || Date.now() - lastCheck[kind] > 3e5;
    const hasFilter = Boolean(findModel.value.trim() || filterModel.value || activeChip !== "All");
    const pool = isVideo && !force ? [profile(shot)] : hasFilter ? visibleModels(shot, kind) : profiles.filter((x) => x.media === kind);
    const needsRetry = (x) => {
      const st = checks.get(targetID(x, shot));
      return !st || !isVideo && st !== "Ready";
    };
    const jobs = pool.filter((x) => x && x.media === kind && (force || freshScan || needsRetry(x))).sort((a, b) => Number(b.id === shot.mode) - Number(a.id === shot.mode));
    if (!jobs.length) return;
    checking = true;
    checkBtn.disabled = mmFootRefresh.disabled = true;
    checkBtn.textContent = isVideo ? "\u21BB Verifying\u2026" : "\u21BB Checking\u2026";
    let completedAll = false;
    try {
      const registered = await timedCheck(simpligen.presets.list(), 2e4).catch(() => null);
      const ids = Array.isArray(registered) ? new Set(registered.map((r) => r.id)) : null;
      let count = 0, total = jobs.length;
      const timeoutMs = isVideo ? 18e4 : 2e4;
      const setCardBadge = (id, label) => {
        if (!isModalOpen() || profile(current()).media !== kind) return;
        for (const card of matches.children) if (card.dataset.model === id) {
          const badge = card.querySelector(".availability");
          if (badge) {
            badge.textContent = label === "Ready" ? "Installed" : label;
            badge.dataset.ready = label === "Ready";
          }
        }
      };
      async function worker() {
        while (jobs.length && isModalOpen() && profile(current()).media === kind) {
          const x = jobs.shift(), id = targetID(x, shot);
          setCardBadge(id, isVideo ? "Verifying\u2026" : "Checking\u2026");
          try {
            if (ids && !ids.has(id)) checks.set(id, "Reload required");
            else {
              const r = await timedCheck(simpligen.presets.readiness({ presetId: id, mediaType: x.media }), timeoutMs);
              checks.set(id, r.ready ? "Ready" : "Needs files");
            }
          } catch (e) {
            checks.set(id, e.message === "Timeout" ? "Timed out" : "Unavailable");
          }
          checkBtn.textContent = "\u21BB " + ++count + " / " + total;
          setCardBadge(id, checks.get(id));
          if (isModalOpen() && profile(current()).media === kind && (count === 1 || count % 5 === 0)) drawModels();
        }
      }
      await Promise.all(isVideo ? [worker()] : [worker(), worker(), worker()]);
      completedAll = !jobs.length && !hasFilter && (!isVideo || force);
      if (completedAll) lastCheck[kind] = Date.now();
    } finally {
      checking = false;
      checkBtn.disabled = mmFootRefresh.disabled = false;
      checkBtn.textContent = "\u21BB Refresh";
      if (isModalOpen()) {
        drawModels();
        if (profile(current()).media !== kind) checkFiles();
      }
    }
  }
  statusFilter.onchange = () => {
    activeModelTab = statusFilter.value === "Ready" ? "installed" : statusFilter.value === "Cloud" ? "cloud" : "all";
    drawModels();
  };
  function normalizeShot(s) {
    const p = profile(s);
    if (!p) return;
    if (p.res && !p.res.includes(s.res)) s.res = p.res[0];
    if (p.seconds && !p.seconds.includes(+s.duration)) s.duration = String(p.seconds[0]);
    if (p.media === "video" && !p.hasSound) s.track = "On";
    const ratios = (p.byTier?.[s.res] || p.ratios || []).filter((x) => /^\d+:\d+$/.test(x));
    const allowed = ratios.length ? ratios : fields.ratio[1].split("|");
    if (!allowed.includes(s.ratio)) s.ratio = allowed.includes("16:9") ? "16:9" : allowed[0];
    return allowed;
  }
  function optionsFor(s) {
    if (!profile(s)) s.mode = /^(h3-|prism-)/.test(s.mode || "") && byID.has(modes[3]) ? modes[3] : "zt";
    const p = profile(s), isVideo = video(s);
    const rows = profiles.filter((x) => x.media === p.media);
    $("mode").replaceChildren(...rows.map((x) => new Option(x.name, x.id)));
    $("mode").value = s.mode;
    const ratios = normalizeShot(s);
    $("ratio").replaceChildren(...ratios.map((r) => new Option(r, r)));
    const tiers = p.res || ["480p", "720p", "768p"];
    if (isVideo && !tiers.includes(s.res)) s.res = tiers.includes("768p") ? "768p" : "480p";
    $("res").replaceChildren(...tiers.map((x) => new Option(x, x)));
    const seconds = p.seconds || [3, 4, 5, 6, 8, 10];
    if (!seconds.includes(+s.duration)) s.duration = "5";
    $("duration").replaceChildren(...seconds.map((x) => new Option(x + " s", String(x))));
    $("quality").hidden = isVideo || !p.classic;
    $("quality").style.display = $("quality").hidden ? "none" : "";
    $("mediaAdd").hidden = !(p.clips || p.sounds);
    $("mediaAdd").children[0].hidden = !p.clips;
    $("mediaAdd").children[1].hidden = !p.sounds;
    $("mediaList").replaceChildren(...(profile(s).clips || profile(s).sounds ? s.guides || [] : []).map((r, i) => btn(r.kind + " \xB7 " + r.name + " \xD7", () => {
      s.guides = s.guides.filter((_, j) => i !== j);
      render();
    })));
  }
  var disk = planoCatalog.disk || [];
  var browsing = false;
  var browse = btn("", () => {
    matches.scrollTop = 0;
    browsing = !browsing;
    findModel.value = "";
    activeChip = "All";
    drawModels();
    findModel.focus();
  });
  browse.id = "browseDisk";
  mmSearchRow.insertBefore(browse, checkBtn);
  function drawDisk(s, q) {
    const items = disk.filter((d) => [d.file, ...d.packs].join(" ").toLowerCase().includes(q)).sort((a, b) => Number(b.linked) - Number(a.linked));
    mmChips.hidden = true;
    matches.replaceChildren(...items.map((d) => {
      const variants = profiles.filter((x) => x.media === "video" && x.file === d.file);
      const card = el("div");
      card.className = "diskCard";
      const title = el("strong", d.file);
      card.append(title);
      if (variants.length) {
        const choose = btn("View " + variants.length + " preset" + (variants.length === 1 ? "" : "s") + " \u2192", () => {
          matches.scrollTop = 0;
          browsing = false;
          activeModelTab = "all";
          statusFilter.value = "All models";
          findModel.value = d.file;
          drawModels();
        });
        card.append(choose);
      } else {
        card.append(el("small", d.registered ? "Use SimpliGen \u2192 Generate" : "Install from Preset Store"), el("span", d.file.includes("viggle") ? "Viggle Animate - Character Swap" : d.packs.join(" / ") || "Find the corresponding MiniMax H3 pack"));
      }
      if (d.copies > 1) card.append(el("small", d.copies + " copies \xB7 See Manager/Report.txt"));
      return card;
    }));
    if (!items.length) matches.append(el("p", "No matching checkpoints. Run Update models.cmd to scan your model folders."));
  }
  function drawModels() {
    const s = current(), p = profile(s), q = findModel.value.trim().toLowerCase();
    const all = profiles.filter((x) => x.media === p.media);
    const isVideo = p.media === "video";
    const state = (x) => checks.get(targetID(x, s)) || (isInstalledModel(x, s) ? "Ready" : "Needs files");
    mmTitle.textContent = (isVideo ? "Video" : "Image") + " Models & Store Presets";
    unavailable.hidden = isVideo || !imageSkip.length;
    onlyHost.hidden = !isVideo || !excluded.length;
    browse.hidden = !isVideo;
    browse.textContent = browsing ? "\u2190 Presets" : "Checkpoints (" + disk.length + ")";
    checkBtn.hidden = browsing;
    findModel.placeholder = isVideo ? "Search MiniMax H3 & SimpliGen Store video presets\u2026" : "Search " + all.length + " image checkpoints (Krea, FLUX, MOSS, Qwen, Z-Image, Ideogram\u2026)";
    const installedList = all.filter((x) => isInstalledModel(x, s));
    const cloudList = all.filter((x) => x.hasCloud);
    tabBtns.installed.textContent = "\u2713  Installed (" + installedList.length + ")";
    tabBtns.cloud.textContent = "\u2601  Store & Cloud (" + cloudList.length + ")";
    tabBtns.all.textContent = (isVideo ? "\u25A4  All Video (" : "\u25EB  All Local (") + all.length + ")";
    for (const [k, tb] of Object.entries(tabBtns)) tb.setAttribute("aria-selected", String(!browsing && activeModelTab === k));
    mmSelName.textContent = p.name;
    const pState = checks.get(targetID(p, s)) || (isInstalledModel(p, s) ? "Ready" : "Needs files");
    mmSelStatus.textContent = pState === "Ready" ? p.hasCloud ? "Installed locally \xB7 Also available in SimpliGen Cloud." : "Installed and ready locally." : p.hasCloud ? "Available in SimpliGen Cloud (or install locally)." : pState === "Needs files" ? "Model weights not downloaded locally." : pState;
    mmSelStatus.dataset.ready = String(pState === "Ready" || !!p.hasCloud);
    mmFootNote.textContent = isVideo ? "Store video presets can run directly in SimpliGen Cloud without downloading, or be installed to your PC in 1 click." : "SimpliGen Store presets stay updated automatically and run on This PC or SimpliGen Cloud (with a SimpliGen price-approval card before spending).";
    mmSeedInput.value = s.seed || "";
    if (isVideo && browsing) return drawDisk(s, q);
    const basePool = activeModelTab === "installed" ? installedList : activeModelTab === "cloud" ? cloudList : all;
    const chipSource = isVideo ? ["All", "T2V", "I2V \xB7 FL2V", "Ref2V"] : ["All", ...FAMILIES.filter((f) => basePool.some((x) => imageFamily(x) === f))];
    if (!chipSource.includes(activeChip)) activeChip = "All";
    mmChips.hidden = chipSource.length <= 2;
    mmChips.replaceChildren(...chipSource.map((c) => {
      const cb = btn(c, () => {
        activeChip = c;
        matches.scrollTop = 0;
        drawModels();
      });
      cb.className = "mmChip";
      cb.setAttribute("aria-pressed", String(activeChip === c));
      return cb;
    }));
    const results = basePool.filter((x) => [x.name, x.file, x.pack].join(" ").toLowerCase().includes(q) && (activeChip === "All" || (isVideo ? videoKindChip(x) === activeChip : imageFamily(x) === activeChip)) && (!filterModel.value || filterModel.value === "ref" === !!x.max));
    matches.replaceChildren(...results.map((x) => {
      const st = state(x), ready = st === "Ready", selected = x.id === s.mode;
      const row = btn("", () => {
        s.mode = x.id;
        render();
      });
      row.className = "choiceModel mmRow" + (isVideo ? " mmVidRow" : " mmImgRow");
      row.dataset.model = targetID(x, s);
      row.setAttribute("aria-pressed", String(selected));
      if (isVideo) {
        const dot = el("span");
        dot.className = "mmDot";
        dot.dataset.state = ready ? "ready" : x.hasCloud ? "cloud" : "missing";
        row.append(dot);
      } else {
        const thumb = el("img");
        thumb.className = "mmThumb";
        thumb.alt = "";
        thumb.src = FAMILY_THUMB[imageFamily(x)] || "still5.jpg";
        row.append(thumb);
      }
      const info = el("div");
      info.className = "mmInfo";
      const topLine = el("div");
      topLine.className = "mmTopLine";
      topLine.append(el("strong", x.name));
      for (const tag of modelBadges(x)) {
        const pill = el("span", tag);
        pill.className = "mmPill" + (tag.includes("Cloud") ? " cloud" : "");
        topLine.append(pill);
      }
      const descText = isVideo ? (ready ? "Installed & ready locally" : x.hasCloud ? "Available in SimpliGen Cloud" : "Needs files") + (x.file ? " \xB7 " + x.file : "") : [x.note || "", x.max ? x.min === x.max ? x.max + " image" + (x.max === 1 ? "" : "s") : x.min + "\u2013" + x.max + " images" : "Text-to-image", x.pack ? x.pack.replace(/^community--/, "") : "Local"].filter(Boolean).join(" \xB7 ");
      const sub = el("div", descText);
      sub.className = "mmSub";
      info.append(topLine, sub);
      row.append(info);
      const right = el("div");
      right.className = "mmRight";
      if (isVideo) {
        const chev = el("span", selected ? "\u2713" : "\u203A");
        chev.className = "mmChev" + (selected ? " sel" : "");
        right.append(chev);
      } else {
        const badge = el("span", ready ? "Installed" : x.hasCloud ? "\u2601 Cloud" : st);
        badge.className = "availability";
        badge.dataset.ready = String(ready);
        badge.dataset.cloud = String(!ready && !!x.hasCloud);
        right.append(badge);
        if (selected) {
          const chk = el("span", "\u2713");
          chk.className = "mmCheck";
          right.append(chk);
        }
      }
      row.append(right);
      return row;
    }));
    if (!results.length) matches.append(el("p", activeModelTab === "installed" ? checking ? "Checking installed models\u2026" : "No installed models match your filter. Switch to Store & Cloud or All to browse." : "No matching presets. Try another search or filter."));
  }
  findModel.oninput = () => {
    matches.scrollTop = 0;
    drawModels();
  };
  filterModel.onchange = drawModels;
  var runViews = /* @__PURE__ */ new Map();
  var watchedRun = null;
  var runWatchTimer = null;
  var lastRunWatchKey = "";
  var backendSwitch = el("div");
  backendSwitch.id = "backendSwitch";
  backendSwitch.hidden = true;
  var pcBtn = btn("PC", () => {
    current().backend = "local";
    syncRunUI();
  });
  pcBtn.dataset.backend = "local";
  var cloudBtn = btn("\u2601 Cloud", () => {
    current().backend = "cloud";
    syncRunUI();
  });
  cloudBtn.dataset.backend = "cloud";
  backendSwitch.append(pcBtn, cloudBtn);
  var cloudNotice = el("div");
  cloudNotice.id = "cloudNotice";
  cloudNotice.hidden = true;
  var cloudMeta = el("span");
  cloudMeta.id = "cloudMeta";
  var cloudFixBtn = el("button");
  cloudFixBtn.id = "cloudFix";
  cloudFixBtn.hidden = true;
  cloudFixBtn.onclick = () => {
    const action2 = cloudFixBtn.dataset.fix;
    if (!action2 || !live) return;
    simpligen.cloud.openAccount({ action: action2 }).catch((e) => say(e.message));
  };
  cloudNotice.append(cloudMeta, cloudFixBtn);
  function runWatchTarget(s) {
    const p = profile(s);
    if (!p) return null;
    const mediaType = video(s) ? "video" : "image";
    if (p.storePreset) return { presetId: p.storePreset, mediaType, isStore: true };
    return { presetId: storeID(s), mediaType, isStore: false };
  }
  function currentRunView(s) {
    const t = runWatchTarget(s);
    return t ? runViews.get(t.presetId + "|" + t.mediaType) || null : null;
  }
  function effectiveBackend(s) {
    const p = profile(s);
    if (!p?.storePreset) return "local";
    const v = currentRunView(s);
    if (v) {
      if (!isShownSide(v.cloud)) return "local";
      if (!isShownSide(v.local)) return "cloud";
      return s.backend === "cloud" || !s.backend && v.chosen === "cloud" ? "cloud" : "local";
    }
    return p.hasCloud && s.backend === "cloud" ? "cloud" : "local";
  }
  function activeLoraEntries(s) {
    const p = profile(s), avail = p?.loras || [], chosen = s.loras || {};
    return avail.filter((l) => Number(chosen[l.file]) > 0).map((l) => ({ ...l, strength: Number(chosen[l.file]) }));
  }
  function buildInputs(s, forSubmit = false, shotNum = idx + 1, forCloud = false) {
    const p = profile(s);
    const inputs = { prompt: prompt(s), options: { aspectRatio: s.ratio, seed: s.seed === "" ? forSubmit ? Math.floor(Math.random() * 2147483647) : 0 : +s.seed } };
    if (!forCloud) {
      for (const l of activeLoraEntries(s)) inputs.options[l.key] = l.strength;
    }
    if (video(s)) {
      const seconds = Number(s.duration);
      if (forSubmit && (!Number.isFinite(seconds) || seconds <= 0 || !p.seconds?.includes(seconds))) throw Error("Select a valid duration for shot " + shotNum + ".");
      if (Number.isFinite(seconds) && seconds > 0) {
        inputs.options.durationSeconds = seconds;
        inputs.options.duration = seconds;
      }
      if (p.storePreset && Array.isArray(p.res)) {
        inputs.options.sizeStep = s.res;
      }
    }
    if (video(s) && p?.hasSound && s.track === "On" && s.dialogue?.trim()) inputs.dialogue = s.dialogue.trim();
    if ((p?.clips || p?.sounds) && s.guides?.length) {
      const clips = s.guides.filter((x) => x.kind === "video").map(({ handle }) => ({ handle, soundtrack: "own" }));
      const audio = s.guides.filter((x) => x.kind === "audio").map(({ handle }) => ({ handle }));
      if (clips.length) inputs.referenceVideos = clips;
      if (audio.length) {
        inputs.audio = audio[0];
        inputs.referenceAudios = audio;
      }
    }
    if (s.refs.length) inputs.references = s.refs.map(({ handle }) => ({ handle }));
    return inputs;
  }
  function syncRunUI() {
    const s = current(), p = profile(s);
    if (!p) return;
    const view = currentRunView(s);
    const hasCloudSide = Boolean(p.storePreset && view && isShownSide(view.cloud));
    const hasLocalSide = Boolean(!view || isShownSide(view.local));
    const showSwitch = live && (hasCloudSide || p.storePreset && p.hasCloud);
    const side = effectiveBackend(s);
    backendSwitch.hidden = !showSwitch;
    pcBtn.hidden = hasCloudSide && !hasLocalSide;
    pcBtn.setAttribute("aria-pressed", String(side === "local"));
    cloudBtn.setAttribute("aria-pressed", String(side === "cloud"));
    $("host").textContent = live ? side === "cloud" ? "SimpliGen \xB7 Cloud" : "SimpliGen \xB7 Local" : "Preview";
    const chosenView = view ? view[side] : null;
    const blocked = Boolean(chosenView && !chosenView.offered && chosenView.blocked === true);
    const parts = [];
    if (side === "cloud") {
      if (chosenView?.credits != null) parts.push("\u2601 " + chosenView.credits + (chosenView.credits === 1 ? " credit" : " credits"));
      else if (showSwitch) parts.push("\u2601 Cloud");
    }
    if (chosenView?.minutes != null) parts.push("~" + chosenView.minutes + " min");
    if (blocked && chosenView.reason) parts.push(chosenView.reason);
    cloudMeta.textContent = parts.join(" \xB7 ");
    const fix = blocked && chosenView?.fix;
    cloudFixBtn.hidden = !fix;
    if (fix) {
      cloudFixBtn.dataset.fix = fix;
      cloudFixBtn.textContent = fix === "sign-in" ? "Sign in" : "Buy tokens";
    }
    cloudNotice.hidden = !live || !cloudMeta.textContent;
    $("run").disabled = !live || busy || blocked;
    $("batch").disabled = !live || busy || blocked;
    const rb = $("install").querySelector("simpligen-run-button");
    if (rb && s) rb.inputs = buildInputs(s, false, idx + 1, true);
  }
  function scheduleRunWatch(s) {
    if (!live) return;
    const t = runWatchTarget(s);
    if (!t || !t.isStore) {
      if (watchedRun) {
        simpligen.presets.unwatchRun(watchedRun).catch(() => {
        });
        watchedRun = null;
        lastRunWatchKey = "";
      }
      syncRunUI();
      return;
    }
    const inputs = buildInputs(s, false, idx + 1, true);
    const watchKey = t.presetId + "|" + t.mediaType + "|" + JSON.stringify(inputs);
    if (watchKey === lastRunWatchKey) {
      syncRunUI();
      return;
    }
    lastRunWatchKey = watchKey;
    const prev = watchedRun;
    if (prev && (prev.presetId !== t.presetId || prev.mediaType !== t.mediaType)) {
      simpligen.presets.unwatchRun(prev).catch(() => {
      });
      watchedRun = null;
    }
    clearTimeout(runWatchTimer);
    runWatchTimer = setTimeout(() => {
      watchedRun = { presetId: t.presetId, mediaType: t.mediaType };
      simpligen.presets.watchRun({ presetId: t.presetId, mediaType: t.mediaType, inputs }).catch(() => {
      });
    }, RUN_INPUTS_DEBOUNCE_MS);
    syncRunUI();
  }
  async function watchExternalJob(extJobId, target) {
    if (busy) return;
    busy = true;
    stop = false;
    jobId = extJobId;
    render();
    for (let id of ["del", "add", "dup", "split"]) $(id).disabled = true;
    try {
      const inputs = buildInputs(target, false);
      let end = new Promise((resolve) => {
        watcher = resolve;
        watcher.target = target;
      });
      check(await simpligen.queue.watch({ jobId: extJobId }));
      let result = await end;
      watcher = null;
      jobId = null;
      if (stop) {
        say("Sequence stopped");
        return;
      }
      if (!result.results?.length) {
        const reason = result.error?.message || result.status;
        throw Error("Shot " + (list.indexOf(target) + 1) + " \xB7 " + reason + " \xB7 Job " + extJobId);
      }
      let made = result.results.map((r) => ({ ...r, prompt: inputs.prompt, seed: inputs.options.seed }));
      target.takes.push(...made);
      historyList.unshift(...made);
      render();
      say("Ready. Select a take to save it to the gallery.");
    } catch (e) {
      say(e.message);
    } finally {
      busy = false;
      watcher = null;
      jobId = null;
      for (let id of ["del", "add", "dup", "split"]) $(id).disabled = false;
      render();
    }
  }
  var lorasBtn = btn("LoRAs", () => toggle("loras"));
  lorasBtn.id = "lorasBtn";
  lorasBtn.title = "Stackable local LoRAs";
  function setupCatalog() {
    document.body.append(modelModal, loraModal);
    mmFootInfo.insertBefore($("install"), mmFootNote);
    $("copies").before(backendSwitch, lorasBtn);
    document.querySelector(".composer").append(cloudNotice);
    const row = el("div");
    row.className = "row";
    row.id = "mediaAdd";
    const list2 = el("div");
    list2.id = "mediaList";
    list2.className = "row";
    for (const kind of ["video", "audio"]) row.append(btn("+ Reference " + kind, async () => {
      let s = current();
      if (!live) return say("Open in SimpliGen to add references.");
      if ((s.guides || []).filter((x) => x.kind === kind).length >= (kind === "audio" ? profile(s).sounds : profile(s).clips)) return say("Reference limit reached for this model.");
      try {
        let file = await pickMedia(kind);
        if (file) {
          s.guides = [...s.guides || [], file];
          render();
        }
      } catch (e) {
        say(e.message);
      }
    }));
    $("reference").append(row, list2);
  }
  function storeID(s) {
    if (!profile(s).classic) return "plano-store:" + s.mode + (video(s) ? "-" + s.res + (s.track === "Off" ? "-silent" : "") + (profile(s).firstLast && s.refs.length === 2 ? "-last" : "") : "");
    return legacyID(s);
  }
  function action(id, fn) {
    $(id).onclick = async () => {
      try {
        await fn();
      } catch (e) {
        say(e.message);
      }
    };
  }
  for (const [k, v] of Object.entries(fields)) {
    if (!v) {
      let h = el("h3", k);
      if (k.startsWith("04")) h.id = "motion";
      $("controls").append(h);
      continue;
    }
    let [title, opts, wide] = v, l = el("label", title), a = el(opts.includes("|") ? "select" : "input");
    a.id = k;
    if (a.tagName === "SELECT") opts.split("|").forEach((x, i) => a.add(new Option(x, k === "mode" ? modes[i] : x)));
    else a.type = opts;
    if (wide) l.className = "wide";
    l.append(a);
    $("controls").append(l);
  }
  function fresh(base = {}) {
    let s = { tint: "#ffe6bc", brightness: "75", diffusion: "50", azimuth: "45", copies: "1", res: "480p", scene: "", refs: [], takes: [], loras: {}, ...base };
    for (let k of keys) s[k] ??= $(k).value;
    s.mode = s.mode?.replace(/^h3-open-/, "prism-");
    s.loras = s.loras && typeof s.loras === "object" ? { ...s.loras } : {};
    return s;
  }
  function prompt(s) {
    let motion = [s.move, s.second, s.third].filter((x) => x !== moves.split("|")[0]);
    const named = s.subject || s.refs.find((r) => r.actor)?.actor || "Main character";
    const pick = (x) => x && x !== "Auto" ? x : "";
    return [
      profile(s)?.prefixText,
      s.scene.trim(),
      s.continuity,
      s.subject || s.appearance || pick(s.emotion) ? [named, s.appearance, pick(s.emotion)].filter(Boolean).join(", ") : "",
      s.location && "Location: " + s.location,
      s.refs.length && limit(s) && mode(s) !== 4 ? s.refs.map((r, i) => "<Picture " + (i + 1) + "> " + (r.actor || "visual reference")).join(", ") : "",
      ...[s.genre, s.era, s.size, s.angle, s.camera, s.lens, s.focal, s.iris].map(pick),
      s.light === "Manual" ? "Key light " + s.tint + ", brightness " + s.brightness + "%, diffusion " + s.diffusion + "%, angle " + s.azimuth + " degrees" : pick(s.light) && "Light: " + s.light,
      pick(s.look) && "Color: " + s.look,
      video(s) ? [pick(s.tempo), motion.length ? "Camera: " + motion.join(" \u2192 ") + ", speed " + s.speed : "", s.track === "On" ? s.sound : ""].filter(Boolean).join(". ") : ""
    ].filter(Boolean).join(". ");
  }
  function btn(t, fn) {
    let b = el("button", t);
    b.onclick = fn;
    return b;
  }
  function media(r, controls = false) {
    let m = el(r.kind === "video" ? "video" : "img");
    m.src = r.url;
    if (m.tagName === "VIDEO") {
      m.controls = controls;
      m.playsInline = true;
      if (controls) m.setAttribute("controlsList", "nofullscreen");
    }
    return m;
  }
  function bindExpand(m, r) {
    m.classList.add("expandable");
    m.title = r.kind === "video" ? "Click video to enlarge" : "Click image to enlarge";
    m.addEventListener("click", (e) => {
      if (m.tagName === "VIDEO") {
        const rect = m.getBoundingClientRect();
        if (rect.bottom - e.clientY <= 44) return;
        e.preventDefault();
      }
      openLightbox(r, m);
    });
    return m;
  }
  function deleteTake(r) {
    const histIdx = historyList.indexOf(r);
    const removedFrom = list.map((shot) => ({ shot, i: shot.takes.indexOf(r) })).filter((x) => x.i >= 0);
    if (histIdx >= 0) historyList.splice(histIdx, 1);
    for (const { shot, i } of removedFrom) shot.takes.splice(i, 1);
    if (pop.open && pop.classList.contains("lightbox")) pop.close();
    render();
    say("Take deleted.");
    $("status").append(btn("Undo", () => {
      if (histIdx >= 0) historyList.splice(Math.min(histIdx, historyList.length), 0, r);
      for (const { shot, i } of removedFrom) shot.takes.splice(Math.min(i, shot.takes.length), 0, r);
      render();
      say("Take restored");
    }));
  }
  function screen(r) {
    visible = r;
    showViewer(!!r);
    if (!r) {
      $("picture").replaceChildren(el("div", "Shot monitor"));
      return;
    }
    const m = bindExpand(media(r, true), r);
    const expandBtn = btn("\u2922", () => openLightbox(r, m));
    expandBtn.className = "expandCorner";
    expandBtn.title = "Expand preview";
    expandBtn.setAttribute("aria-label", "Expand preview");
    $("picture").replaceChildren(m, expandBtn);
  }
  function update() {
    sync();
    let s = current();
    $("prompt").textContent = finalText(s);
    let [w, h] = s.ratio.split(":").map(Number);
    $("frame").style.cssText = "aspect-ratio:" + w + "/" + h + ";width:min(100cqw," + 100 * w / h + "cqh)";
    $("slate").textContent = "P" + String(idx + 1).padStart(2, "0") + "  /  " + s.ratio + "  /  " + s.focal + "  " + s.iris;
    $("count").textContent = list.length + " shots \xB7 " + list.reduce((n, x) => n + (video(x) ? +x.duration : 0), 0) + " s of video";
  }
  function render() {
    let s = current();
    optionsFor(s);
    for (let k of [...keys, "scene"]) $(k).value = s[k];
    for (let k of videoKeys) $(k).parentElement.hidden = !video(s);
    $("motion").hidden = !video(s);
    $("shots").replaceChildren(...list.map((x, i) => {
      let b = btn(i + 1 + "  \xB7  " + (video(x) ? x.duration + " s" : "Photo"), () => {
        idx = i;
        render();
      });
      if (i === idx) b.className = "active";
      return b;
    }));
    $("limit").textContent = profile(s).firstLast ? "First frame required \xB7 last frame optional" : limit(s) ? minimum(s) + " to " + limit(s) + " images \xB7 " + (profile(s).labels || []).join(" / ") : "Choose an image to switch modes";
    $("refs").replaceChildren(...s.refs.map((r, i) => {
      let b = btn((mode(s) === 4 ? ["First", "Final"][i] || "Extra" : r.actor || i + 1) + " \xD7", () => {
        s.refs.splice(i, 1);
        render();
      });
      b.prepend(media(r));
      return b;
    }));
    $("takes").replaceChildren(...s.takes.map((r, i) => {
      let b = btn("Take " + (i + 1), () => screen(r));
      b.prepend(media(r));
      return b;
    }));
    if (s.takes.length) {
      $("takes").append(btn("Save to gallery", async () => {
        try {
          if (!s.takes.includes(visible)) return;
          await simpligen.gallery.save({ handle: visible.handle, details: { prompt: visible.prompt, title: "Shot " + (idx + 1) } });
          say("Saved to gallery");
        } catch (e) {
          say(e.message);
        }
      }));
      if (s.takes.some((r) => r.kind === "image")) $("takes").append(btn("Animate image", () => {
        if (visible?.kind !== "image") return;
        insert(fresh({ ...s, mode: modes[4], refs: [visible], takes: [], guides: [], dialogue: "", dialogueOpen: false }));
      }));
      const delTake = btn("Delete", () => {
        if (s.takes.includes(visible)) deleteTake(visible);
      });
      delTake.className = "dangerBtn";
      $("takes").append(delTake);
    }
    screen(s.takes.at(-1) || s.refs[0]);
    update();
    for (let k of ["run", "batch", "pick", "actor"]) $(k).disabled = !live || busy;
    syncRunUI();
    $("cancel").hidden = !busy;
  }
  function insert(s) {
    list.splice(++idx, 0, s);
    render();
  }
  for (let k of [...keys, "scene"]) $(k).oninput = () => {
    current()[k] = $(k).value;
    ["mode", "track"].includes(k) ? render() : update();
  };
  action("add", () => insert(fresh({ ...current(), refs: [], takes: [], guides: [], loras: {}, scene: "" })));
  action("dup", () => insert({ ...current(), refs: [...current().refs], loras: { ...current().loras }, takes: [] }));
  action("del", () => {
    if (list.length === 1) return say("Keep at least one shot.");
    let [old] = list.splice(idx, 1);
    idx = Math.min(idx, list.length - 1);
    render();
    say("Shot removed.");
    $("status").append(btn("Undo", () => {
      insert(old);
      say("Shot restored");
    }));
  });
  action("prev", () => {
    idx = Math.max(0, idx - 1);
    render();
  });
  action("next", () => {
    idx = Math.min(list.length - 1, idx + 1);
    render();
  });
  action("lines", () => $("grid").hidden = !$("grid").hidden);
  action("split", () => {
    let s = current(), lines = s.scene.split(/\n/).map((x) => x.trim()).filter(Boolean);
    if (lines.length < 2) return say("Enter at least two lines of action.");
    list.splice(idx, 1, ...lines.map((scene, i) => ({ ...s, scene, size: ["Wide shot", "Medium shot", "Close-up", "Insert shot"][i % 4], refs: [...s.refs], loras: { ...s.loras || {} }, takes: i ? [] : s.takes })));
    render();
  });
  var recoveryKey = "pendingFileSelection";
  var cleanupPick;
  async function pickMedia(kind) {
    clearTimeout(cleanupPick);
    const picked = simpligen.files.pick({ from: ["computer", "gallery"], kinds: [kind] });
    const shots = list.map(({ refs, guides, takes, ...shot }) => shot);
    const value = { time: Date.now(), shots, idx };
    if (kind === "image" && video(current()) && !limit(current())) value.shots[idx].mode = withImage(current()) || current().mode;
    const saveOp = simpligen.storage.set({ key: recoveryKey, value }).then(() => true, () => false);
    try {
      return await picked;
    } finally {
      if (await saveOp) cleanupPick = setTimeout(() => simpligen.storage.delete({ key: recoveryKey }).catch(() => {
      }), 3e3);
    }
  }
  function attach(r) {
    if (!r) return;
    let s = current();
    if (!limit(s)) {
      if (video(s)) {
        const target = withImage(s);
        if (!target) return say("Select an image or reference preset for this checkpoint first.");
        s.mode = target;
      } else if (!profile(s).classic) return say("Select a reference or editing preset first.");
      else s.mode = video(s) ? modes[4] : modes[2];
    }
    if (s.refs.length >= limit(s)) return say("Remove a reference before adding another.");
    s.refs.push(r);
    if (r.actor) {
      s.subject = r.actor;
      if (s.scene.endsWith("@")) s.scene += r.actor + " ";
    }
    render();
  }
  action("pick", async () => attach(await pickMedia("image")));
  action("actor", async () => {
    let c = await simpligen.characters.pick();
    if (c?.sheet) attach({ ...c.sheet, actor: c.name });
    else if (c) say("This character has no reference sheet.");
  });
  action("copy", async () => {
    let text = finalText(current());
    if (live) {
      if (text.length > 4e3) return say("Prompt exceeds 4,000 characters. Open Inspect to copy manually.");
      await simpligen.app.copyText({ text });
    } else await navigator.clipboard.writeText(text);
    say("Prompt copied");
  });
  action("save", async () => {
    let value = list.map(({ refs, takes, guides, ...s }) => s);
    if (live) await simpligen.storage.set({ key: "guion", value });
    else localStorage.setItem("guion", JSON.stringify(value));
    say("Script saved. Reattach references when reopening. Save takes to the gallery.");
  });
  function check(j) {
    if (!watcher || j.jobId !== jobId) return;
    if (j.results?.length || j.error || /failed|cancel|complete|success|done/i.test(j.status)) {
      watcher(j);
      return;
    }
    say("Shot " + (list.indexOf(watcher.target) + 1) + " \xB7 " + j.status + " " + (j.progress?.percent ?? "") + (j.progress?.percent != null ? "%" : ""));
  }
  async function run(all) {
    if (busy) return;
    for (const shot of all ? list : [current()]) normalizeShot(shot);
    let tasks = (all ? list : [current()]).flatMap((target) => Array.from({ length: +target.copies }, (_, n) => ({ target, s: { ...target, seed: target.seed === "" ? "" : String((+target.seed + n) % 2147483648), refs: [...target.refs] } })));
    for (let { target, s } of tasks) {
      if (profile(s)?.clips || profile(s)?.sounds) {
        for (const k of ["video", "audio"]) if ((s.guides || []).filter((g) => g.kind === k).length > (k === "audio" ? profile(s).sounds : profile(s).clips)) return say("Remove extra references for this preset.");
      }
      const shotNum = list.indexOf(target) + 1;
      if (!profile(s)) return say("Shot " + shotNum + ": select a valid model.");
      if (!s.scene.trim() && !profile(s).optional) return say("Shot " + shotNum + ": enter a scene description.");
      if (s.refs.length < minimum(s)) return say("Shot " + shotNum + ": add at least " + minimum(s) + " reference image" + (minimum(s) === 1 ? "" : "s") + " for this model.");
      if (s.refs.length > limit(s)) return say("Shot " + shotNum + ": remove extra reference images (max " + limit(s) + ").");
      if (s.seed !== "" && (!Number.isInteger(+s.seed) || +s.seed < 0 || +s.seed > 2147483647)) return say("Shot " + shotNum + ": seed must be an integer between 0 and 2147483647.");
    }
    busy = true;
    stop = false;
    render();
    for (let id of ["del", "add", "dup", "split"]) $(id).disabled = true;
    try {
      for (let { s, target } of tasks) {
        if (stop) break;
        const useCloud = effectiveBackend(s) === "cloud" && Boolean(profile(s).storePreset);
        if (useCloud) continue;
        let presetId = storeID(s), mediaType = video(s) ? "video" : "image";
        say("Verifying model files for shot " + (list.indexOf(target) + 1) + (video(s) ? " (first check of a 20 GB checkpoint may take ~1 min)\u2026" : "\u2026"));
        const readyRes = await simpligen.presets.readiness({ presetId, mediaType });
        if (stop) break;
        checks.set(presetId, readyRes.ready ? "Ready" : "Needs files");
        if (!readyRes.ready) {
          idx = list.indexOf(target);
          openGroup = "model";
          render();
          throw Error("Install the model for shot " + (list.indexOf(target) + 1) + " before generating.");
        }
      }
      let declined = false;
      for (let { s, target } of tasks) {
        if (stop) break;
        const useCloud = effectiveBackend(s) === "cloud" && Boolean(profile(s).storePreset);
        const presetId = useCloud ? profile(s).storePreset : storeID(s);
        const mediaType = video(s) ? "video" : "image";
        let inputs = buildInputs(s, true, list.indexOf(target) + 1, useCloud);
        say(useCloud ? "Approve cloud run in SimpliGen for shot " + (list.indexOf(target) + 1) + "\u2026" : "Submitting shot " + (list.indexOf(target) + 1) + "\u2026");
        let j;
        try {
          const submitArgs = { presetId, mediaType, inputs };
          if (useCloud) submitArgs.backend = "cloud";
          j = await simpligen.queue.submit(submitArgs);
        } catch (e) {
          if (isToolkitError(e, "declined")) {
            declined = true;
            break;
          }
          throw e;
        }
        jobId = j.jobId;
        if (stop) {
          await simpligen.queue.cancel({ jobId });
          break;
        }
        let end = new Promise((resolve) => {
          watcher = resolve;
          watcher.target = target;
        });
        check(j);
        if (!j.results?.length && !j.error) check(await simpligen.queue.watch({ jobId }));
        let result = await end;
        watcher = null;
        jobId = null;
        if (stop) break;
        if (!result.results?.length) {
          const reason = result.error?.message || result.status;
          throw Error("Shot " + (list.indexOf(target) + 1) + " \xB7 " + (video(s) ? inputs.options.durationSeconds + " s \xB7 " : "") + reason + " \xB7 Job " + j.jobId);
        }
        let made = result.results.map((r) => ({ ...r, prompt: inputs.prompt, seed: inputs.options.seed }));
        target.takes.push(...made);
        historyList.unshift(...made);
        render();
      }
      say(declined ? "Cloud run cancelled." : stop ? "Sequence stopped" : "Ready. Select a take to save it to the gallery.");
    } finally {
      busy = false;
      watcher = null;
      jobId = null;
      for (let id of ["del", "add", "dup", "split"]) $(id).disabled = false;
      render();
    }
  }
  action("thirty", () => {
    if (busy || !video(current())) return;
    let s = current();
    s.duration = "10";
    s.copies = "1";
    list.splice(idx + 1, 0, ...["Wide shot", "Close-up"].map((size) => ({ ...s, size, refs: [...s.refs], takes: [] })));
    render();
    say("Three 10-second shots prepared. Edit each shot before generating the sequence.");
  });
  action("run", () => run(false));
  action("batch", () => run(true));
  action("cancel", async () => {
    stop = true;
    if (jobId) {
      let id = jobId;
      await simpligen.queue.cancel({ jobId: id });
      if (id === jobId) watcher?.({});
    }
  });
  async function init() {
    list = [fresh({ mode: modes[0] })];
    render();
    if (live) {
      simpligen.on("queue.progress", check);
      simpligen.on("sendTo", ({ file }) => attach(file));
      simpligen.on("presets.runView", ({ id, mediaType, view }) => {
        runViews.set(id + "|" + mediaType, view);
        syncRunUI();
      });
      $("host").textContent = "SimpliGen \xB7 Local";
    }
    let saved = null, pending = null, recovered = false;
    try {
      saved = live ? await simpligen.storage.get({ key: "guion" }).catch(() => null) : JSON.parse(localStorage.getItem("guion") || "null");
      pending = live ? await simpligen.storage.get({ key: recoveryKey }).catch(() => null) : null;
      recovered = pending?.shots?.length && Date.now() - pending.time < 6e5;
      if (recovered) {
        saved = pending.shots;
        idx = Math.min(pending.idx, saved.length - 1);
      }
      if (pending) await simpligen.storage.delete({ key: recoveryKey }).catch(() => {
      });
      if (saved?.length) {
        list = saved.map((old) => {
          for (let k of keys) if ($(k).tagName === "SELECT") old[k] = legacy[old[k]] || old[k];
          return fresh(old);
        });
        render();
      }
    } finally {
      if (live) await simpligen.app.ready().catch(() => {
      });
    }
    library = live ? await simpligen.storage.get({ key: "projects" }).catch(() => null) || [] : JSON.parse(localStorage.getItem("projects") || "[]");
    savedFilms = live ? await simpligen.storage.get({ key: "favoriteFilms" }).catch(() => null) || [] : JSON.parse(localStorage.getItem("favoriteFilms") || "[]");
    drawShelf();
    say(recovered ? "Draft restored after reload. Select your reference again from the same folder." : "");
  }
  var groups = {
    framing: ["Framing", "size angle"],
    projects: ["Projects", ""],
    history: ["My generations", ""],
    stars: ["Favorites", ""],
    cast: ["My elements", "subject appearance location emotion"],
    optics: ["Camera", "camera lens focal iris size angle genre era light look tint brightness diffusion azimuth"],
    reference: ["References", "subject appearance location emotion"],
    setup: ["Film setup", "genre era tempo"],
    cam: ["Camera", "camera lens focal iris size angle move speed second third"],
    palette: ["Color palette", "look"],
    lighting: ["Lighting", "light tint brightness diffusion azimuth"],
    model: ["Model and generation", "seed"],
    loras: ["LoRAs", ""],
    sound: ["Motion and sound", "move speed second third tempo track sound"],
    plan: ["Sequence", "continuity"]
  };
  var openGroup = "";
  var lastInstallKey = "";
  var svg = (d) => '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">' + d + "</svg>";
  $("photo").insertAdjacentHTML("afterbegin", svg('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="15" cy="9" r="1.5"/><path d="M3 16l6-6 11 11"/>'));
  $("film").insertAdjacentHTML("afterbegin", svg('<rect x="2" y="5" width="14" height="14" rx="2"/><path d="M16 10l6-4v12l-6-4z"/>'));
  for (let id of ["reference", "setup", "cam", "palette", "lighting", "framing"]) {
    let b = btn("", () => toggle(id === "cam" && !video(current()) ? "optics" : id));
    b.id = "card" + id;
    b.innerHTML = '<i class="' + id + '"></i><span>' + groups[id][0] + "</span><strong></strong>";
    $("cards").append(b);
  }
  for (let [key, to] of [["ratio", "format"], ["duration", "time"]]) {
    let l = $(key).parentElement;
    l.firstChild.remove();
    $(key).title = key === "ratio" ? "Aspect ratio" : "Duration in seconds";
    $(to).append(l);
  }
  for (let o of $("duration").options) o.textContent = o.value + " s";
  function toggle(id) {
    if (id === "model") {
      matches.scrollTop = 0;
      browsing = false;
      findModel.value = "";
      filterModel.value = "";
      activeChip = "All";
      activeModelTab = "installed";
      statusFilter.value = "Ready";
    }
    if (id === "loras") {
      lmList.scrollTop = 0;
      lmSearch.value = "";
      activeLoraChip = "All";
    }
    galleryKey = "";
    openGroup = openGroup === id ? "" : id;
    sync();
    if (openGroup && openGroup !== "model" && openGroup !== "loras") $("panel").scrollIntoView({ block: "nearest" });
  }
  function sync() {
    let s = current(), v = video(s);
    imageUI(s, v);
    syncQuick(s, v);
    const tab = ["stars", "history", "cast"].includes(openGroup) ? openGroup : "explore";
    for (let id of ["explore", "history", "cast", "stars"]) $(id).classList.toggle("selected", tab === id);
    if (onlySaved !== (tab === "stars")) {
      onlySaved = tab === "stars";
      drawShelf();
    }
    $("shelf").hidden = ["history", "cast"].includes(tab);
    $("searchFilms").hidden = $("shelf").hidden;
    const anchor = tab === "explore" ? $("collection") : $("shelf");
    if ($("panel").nextElementSibling !== anchor) anchor.before($("panel"));
    $("film").classList.toggle("active", v);
    $("photo").classList.toggle("active", !v);
    $("time").hidden = !v;
    $("motionBtn").hidden = !v || !profile(s).hasSound;
    $("kind").textContent = v ? "\u2726  Video" : "\u2726  Image";
    $("model").textContent = "\u2726  " + profile(s).name.replace("MiniMax H3 ", "H3 ").replace(" (PRISM DMAD PDMD int8)", " \xB7 PRISM") + "  \u203A";
    $("model").title = profile(s).name;
    const wantModelModal = openGroup === "model";
    const wantLoraModal = openGroup === "loras";
    if (wantModelModal && !modelModal.open) modelModal.showModal();
    else if (!wantModelModal && modelModal.open) modelModal.close();
    if (wantLoraModal && !loraModal.open) loraModal.showModal();
    else if (!wantLoraModal && loraModal.open) loraModal.close();
    const pActive = profile(s), useRunBtn = Boolean(pActive?.storePreset);
    const targetInstallPreset = useRunBtn ? pActive.storePreset : storeID(s);
    const installKey = live && wantModelModal ? targetInstallPreset + "|" + (v ? "video" : "image") + "|" + (useRunBtn ? "run" : "inst") : "";
    if (installKey !== lastInstallKey) {
      lastInstallKey = installKey;
      $("install").replaceChildren();
      if (installKey) {
        let a = el(useRunBtn ? "simpligen-run-button" : "simpligen-install-button");
        a.setAttribute("preset", targetInstallPreset);
        a.setAttribute("media-type", v ? "video" : "image");
        if (useRunBtn) {
          a.inputs = buildInputs(s, false, idx + 1, true);
          a.addEventListener("simpligen-submitted", (e) => {
            modelModal.close();
            watchExternalJob(e.detail.jobId, current());
          });
          a.addEventListener("simpligen-declined", () => say("Cloud run cancelled."));
        }
        $("install").append(a);
      }
    }
    scheduleRunWatch(s);
    if (wantModelModal) {
      drawModels();
      checkFiles();
    }
    const availLoras = profile(s)?.loras || [], actLoras = activeLoraEntries(s);
    lorasBtn.hidden = !availLoras.length;
    lorasBtn.textContent = actLoras.length ? "LoRAs (" + actLoras.length + ")" : "LoRAs";
    lorasBtn.classList.toggle("activeLoras", actLoras.length > 0 || openGroup === "loras");
    if (wantLoraModal) drawLorasModal();
    $("sequence").textContent = "Shots " + (idx + 1) + "/" + list.length;
    $("motionBtn").textContent = "\u266B " + s.track;
    let values = [s.refs.length + "/" + (limit(s) || (v ? 2 : 4)), s.genre, s.camera, s.look, s.light, s.size];
    Array.from($("cards").children).forEach((b, i) => {
      b.lastChild.textContent = values[i];
      b.classList.toggle("chosen", b.id === "card" + openGroup || b.id === "cardcam" && openGroup === "optics");
    });
    $("panel").hidden = !openGroup || wantModelModal || wantLoraModal;
    $("view").hidden = !visible || !$("viewer").hidden;
    if (!openGroup || wantModelModal || wantLoraModal) return;
    let [title, items] = groups[openGroup];
    $("heading").textContent = title;
    for (let id of ["reference", "plan"]) $(id).hidden = openGroup !== id;
    for (let k of keys) if (!["ratio", "duration"].includes(k)) $(k).parentElement.hidden = !items.split(" ").includes(k) || !v && videoKeys.includes(k) || ["tint", "brightness", "diffusion", "azimuth"].includes(k) && s.light !== "Manual" || k === "sound" && s.track === "Off";
    extras(s);
  }
  function showViewer(on) {
    $("viewer").hidden = !on;
    $("hero").hidden = on;
    $("view").hidden = on || !visible;
  }
  var genres = ["Action", "Thriller", "Survival", "Fantasy", "Sci-fi", "Western", "Horror", "Film noir", "Drama", "Romance", "Adventure", "Comedy"];
  var genreLabel = (i) => i === 4 ? "Science Fiction" : genres[i];
  var ideas = [
    ["NIGHT RUN", "A silver sports car speeds through a rain-soaked industrial district at midnight. Red taillights streak across the wet pavement.", "Cold chrome", "Side tracking"],
    ["AFTERGLOW", "A woman looks back over her shoulder as a burst of red light catches her hair. Electric blue shadows frame her eyes against the dark city.", "Cyan and magenta", "Dolly in"],
    ["ASHFALL", "A lone traveler with a backpack faces a line of fire in thick orange smoke. Embers drift across the silhouette.", "Amber haze", "Dolly out"],
    ["THORN", "An elven scout emerges from the ferns of an ancient forest. Green light catches her eyes as the branches part around a hidden path.", "Forest green", "Dolly in"],
    ["ORBIT IX", "Two astronauts face one another on a rust-colored planet. A distress signal blinks in their mirrored visors as a dust storm rises behind them.", "Desert ochre", "Orbit right"],
    ["OUTLAW", "A lone rider gallops across a sunlit frontier, leaving a plume of orange dust trailing behind the horse.", "Amber haze", "Side tracking"],
    ["HOLLOW", "A figure stands under a flickering streetlamp on a deserted forest road. The fog thickens as a second shadow appears.", "Muted olive", "Slow zoom"],
    ["ALIBI", "A detective in a long coat waits beside a rain-streaked city window. Headlights pass across the glass in stark monochrome.", "Black and white", "Pan left"],
    ["ECHO", "A solitary figure turns toward two distant amber lights in a dark hall, hesitant to step into the light.", "Warm tungsten", "Dolly in"],
    ["SUNDOWN", "Two lovers walk hand in hand along the shoreline as the last light of sunset glows on the waves.", "Dusty peach", "Dolly out"],
    ["SUMMIT", "Clouds drift apart to reveal a remote fortress on a forested mountain ridge at dawn.", "Film colors", "Helicopter shot"],
    ["OFFBEAT", "A grinning traveler in bright blue sunglasses leans into a wide-angle camera and strikes an absurd pose for a vacation selfie.", "Technicolor", "Crash zoom"]
  ];
  var savedFilms = [];
  var onlySaved = false;
  var positions = [51, 39, 46, 38, 41, 52, 50, 42, 42, 46, 51, 37];
  function drawShelf() {
    const query = $("searchFilms").value.trim().toLowerCase();
    const row = $("shelf");
    row.replaceChildren();
    for (const i of [0, 4, 3, 5, 1, 2, 7, 9, 6, 8, 10, 11]) {
      const name = ideas[i][0], genre = genreLabel(i);
      if (onlySaved && !savedFilms.includes(i) || !(name + " " + genre).toLowerCase().includes(query)) continue;
      const card = el("article"), load = btn("", () => {
        useFilm(i);
        $("hero").scrollIntoView({ block: "start" });
      });
      load.className = "posterLink";
      load.title = "Use " + name + " scene";
      load.style.backgroundImage = "linear-gradient(transparent 30%,#020512e8),url(still" + i + ".jpg)";
      load.style.backgroundPosition = "center " + positions[i] + "%";
      load.append(el("span", genre), el("strong", name.toLowerCase()));
      const heart = btn(savedFilms.includes(i) ? "\u2665" : "\u2661", async () => {
        const next = savedFilms.includes(i) ? savedFilms.filter((n) => n !== i) : [...savedFilms, i];
        try {
          if (live) await simpligen.storage.set({ key: "favoriteFilms", value: next });
          else localStorage.setItem("favoriteFilms", JSON.stringify(next));
          savedFilms = next;
          drawShelf();
        } catch (e) {
          say(e.message);
        }
      });
      heart.className = "heart";
      heart.title = "Favorite " + name;
      heart.setAttribute("aria-pressed", String(savedFilms.includes(i)));
      card.append(load, heart);
      row.append(card);
    }
    if (!row.children.length) row.append(el("p", query ? "No matching scenes." : "Use the heart on a scene to save it here."));
  }
  function useFilm(i) {
    if (busy) return;
    const [, scene, look, move] = ideas[i], sample = { scene, look, move, genre: genres[i] }, s = current();
    openGroup = "";
    galleryKey = "";
    if (s.scene || s.refs.length || s.takes.length) insert({ ...s, ...sample, refs: [], takes: [], guides: [], loras: { ...s.loras || {} }, dialogue: "", dialogueOpen: false });
    else {
      Object.assign(s, sample, { guides: [], dialogue: "", dialogueOpen: false });
      render();
    }
    $("scene").focus({ preventScroll: true });
  }
  action("explore", () => {
    onlySaved = false;
    toggle("");
    drawShelf();
  });
  $("searchFilms").oninput = drawShelf;
  $("host").textContent = live ? "Local engine" : "Preview";
  $("toolsHelp").onclick = () => $("helpSheet").showModal();
  $("dismiss").onclick = () => $("helpSheet").close();
  drawShelf();
  for (let [id, g] of [["model", "model"], ["motionBtn", "sound"], ["sequence", "plan"], ["close", ""]]) action(id, () => toggle(g));
  for (let [id, v] of [["film", true], ["photo", false]]) action(id, () => {
    let s = current();
    if (video(s) === v) return;
    s[video(s) ? "lastVideo" : "lastImage"] = s.mode;
    const last = s[v ? "lastVideo" : "lastImage"];
    s.mode = byID.has(last) ? last : modes[v ? s.refs.length ? 5 : 3 : s.refs.length ? 2 : 0];
    if (s.refs.length > limit(s)) s.mode = v ? withImage(s, s.refs.length) || profiles.find((x) => x.media === "video" && x.max >= s.refs.length && x.min <= s.refs.length)?.id || modes[5] : s.refs.length > 4 ? profiles.find((x) => x.media === "image" && x.max >= s.refs.length)?.id || modes[2] : modes[2];
    openGroup = "";
    render();
  });
  action("home", () => showViewer(false));
  action("view", () => showViewer(true));
  action("plus", () => $("pick").click());
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
      if (galleryKey) leaveGallery();
      else toggle("");
    }
  });
  var legacy = { "Sin movimiento a\xF1adido": "No added motion", "Fija": "Locked off", "Acercamiento dolly": "Dolly in", "Retroceso dolly": "Dolly out", "Zoom lento": "Slow zoom", "Dolly zoom": "Dolly zoom", "\xD3rbita izquierda": "Orbit left", "\xD3rbita derecha": "Orbit right", "Seguimiento lateral": "Side tracking", "Seguimiento trasero": "Follow from behind", "Paneo izquierdo": "Pan left", "Paneo derecho": "Pan right", "Barrido r\xE1pido": "Whip pan", "Inclinaci\xF3n arriba": "Tilt up", "Inclinaci\xF3n abajo": "Tilt down", "Gr\xFAa ascendente": "Crane up", "Gr\xFAa descendente": "Crane down", "C\xE1mara en mano": "Handheld", "Steadicam": "Steadicam", "Dron rasante": "Low drone flight", "Giro de 360\xB0": "360\xB0 roll", "Cambio de foco": "Rack focus", "C\xE1mara lenta": "Slow motion", "Generaci\xF3n": "Generation", "Modelo y entrada": "Model and input", "Texto a imagen": "Text to image", "Editar con im\xE1genes": "Image editing", "Texto a video": "Text to video", "Inicio y final": "First and last frames", "Referencias a video": "References to video", "Formato": "Aspect ratio", "Semilla \xB7 vac\xEDa al azar": "Seed \xB7 blank for random", "Segundos": "Seconds", "Ritmo": "Pacing", "Toma continua": "Continuous shot", "Cortes lentos": "Slow cuts", "Ritmo moderado": "Moderate pace", "Cortes r\xE1pidos": "Quick cuts", "Montaje fren\xE9tico": "Fast montage", "C\xE1mara y \xF3ptica": "Camera and optics", "C\xE1mara": "Camera", "Cine digital": "Digital cinema", "Pel\xEDcula de 35 mm": "35 mm film", "Videoc\xE1mara DV": "DV camcorder", "Gran formato": "Large format", "Objetivo": "Lens", "Esf\xE9rico n\xEDtido": "Sharp spherical", "Anam\xF3rfico": "Anamorphic", "Vintage suave": "Soft vintage", "Ojo de pez": "Fisheye", "Distancia focal": "Focal length", "Apertura": "Aperture", "Encuadre": "Framing", "Plano medio": "Medium shot", "Gran plano general": "Extreme wide shot", "Plano general": "Wide shot", "Plano entero": "Full shot", "Plano americano": "Cowboy shot", "Primer plano": "Close-up", "Primer\xEDsimo primer plano": "Extreme close-up", "Plano detalle": "Insert shot", "Sobre el hombro": "Over the shoulder", "\xC1ngulo": "Angle", "A la altura de los ojos": "Eye level", "Picado": "High angle", "Contrapicado": "Low angle", "Cenital": "Overhead", "Nadir": "Worm\u2019s eye", "Holand\xE9s": "Dutch angle", "Subjetivo": "Point of view", "A\xE9reo": "Aerial", "Fotograf\xEDa": "Photography", "Iluminaci\xF3n": "Lighting", "Natural difusa": "Soft daylight", "Hora dorada": "Golden hour", "Hora azul": "Blue hour", "Claroscuro": "Chiaroscuro", "Contraluz": "Backlight", "Luz de ventana": "Window light", "Ne\xF3n nocturno": "Night neon", "Volum\xE9trica": "Volumetric", "Luz de velas": "Candlelight", "Sol duro": "Hard sunlight", "Neutro": "Neutral", "\xC1mbar y turquesa": "Teal and orange", "Blanco y negro": "Black and white", "Fr\xEDo desaturado": "Cool desaturated", "C\xE1lido anal\xF3gico": "Warm film", "Alto contraste": "High contrast", "Continuidad \xB7 vestuario, lugar y detalles": "Continuity \xB7 wardrobe, location and details", "Movimiento y sonido": "Motion and sound", "Movimiento": "Movement", "Velocidad": "Speed", "Muy lenta": "Very slow", "Lenta": "Slow", "R\xE1pida": "Fast", "Acelerada": "Accelerating", "Ambiente y di\xE1logo": "Ambience and dialogue", "referencia visual": "visual reference", "Luz:": "Light:", "velocidad": "speed", "Visor de plano": "Shot monitor", " planos \xB7 ": " shots \xB7 ", " s de video": " s of video", "Foto": "Photo", "Inicio obligatorio \xB7 final opcional": "First frame required \xB7 last frame optional", "1 a ": "1 to ", " im\xE1genes": " images", "Selecciona una imagen para cambiar de modo": "Choose an image to switch modes", "Inicio": "First", "Toma ": "Take ", "Guardar en galer\xEDa": "Save to gallery", "Guardado en galer\xEDa": "Saved to gallery", "Animar imagen": "Animate image", "Conserva al menos un plano.": "Keep at least one shot.", "Plano retirado.": "Shot removed.", "Deshacer": "Undo", "Plano restaurado": "Shot restored", "Escribe dos o m\xE1s l\xEDneas de acci\xF3n.": "Enter at least two lines of action.", "Quita una referencia antes de a\xF1adir otra.": "Remove a reference before adding another.", "El personaje no tiene ficha visual.": "This character has no reference sheet.", "Prompt copiado": "Prompt copied", "Guion guardado. Al volver a abrirlo, a\xF1ade las referencias de nuevo. Guarda las tomas en la galer\xEDa.": "Script saved. Reattach references when reopening. Save takes to the gallery.", "revisa escena, referencias y semilla": "check the scene, references and seed", "Instala el modelo del plano ": "Install the model for shot ", " antes de generar.": " before generating.", "Enviando plano ": "Submitting shot ", "Secuencia detenida": "Sequence stopped", "Listo. Selecciona una toma para guardarla en la galer\xEDa.": "Ready. Select a take to save it to the gallery.", "Abre en SimpliGen para generar.": "Open in SimpliGen to generate.", "Referencias": "References", "Pel\xEDcula": "Film setup", "Paleta de color": "Color palette", "Modelo y generaci\xF3n": "Model and generation", "Secuencia": "Sequence", "Duraci\xF3n en segundos": "Duration in seconds", "Imagen": "Image", "Edici\xF3n": "Edit", "Texto": "Text", "Fotogramas": "Frames", "Planos": "Shots", "Sonido": "Sound", "MAREA": "TIDE", "REFUGIO": "SHELTER", "BRUMA": "MIST", "Una ola rompe en mar abierto bajo una tormenta.": "A wave breaks in the open ocean during a storm.", "Una caba\xF1a solitaria se refleja en el lago entre monta\xF1as al amanecer.": "A solitary cabin is reflected in a mountain lake at sunrise.", "La niebla se desliza entre las colinas al amanecer.": "Fog drifts between rolling hills at dawn.", "Usar escena de ejemplo": "Use sample scene", "Ver ejemplo": "View example", "DA VIDA A TUS HISTORIAS": "BRING YOUR STORIES TO LIFE", "Cuadr\xEDcula": "Grid", "Inspiraci\xF3n": "Inspiration", "Describe tu escena\u2026 Usa @ para a\xF1adir un personaje.": "Describe your scene\u2026 Use @ to insert a Library card.", "A\xF1adir imagen": "Add image", "A\xF1adir personaje": "Add character", "GENERAR": "GENERATE", "Planificador local": "Local planner", "Detener": "Stop", "Ver toma": "View take", "Cerrar": "Close", "Imagen o galer\xEDa": "Image or gallery", "Personaje": "Character", "Duplicar": "Duplicate", "Quitar": "Remove", "Crear secuencia por l\xEDneas": "Create shots from lines", "Guardar guion": "Save script", "Generar secuencia": "Generate sequence", "Instrucciones para el modelo": "Model prompt", "Copiar prompt": "Copy prompt" };
  function legacyID(s) {
    return "plano-local:" + s.mode + (video(s) ? (s.res === "480p" ? "" : "-" + s.res) + (s.track === "Off" ? "-silent" : "") : s.quality !== "native" ? "-2k" : "");
  }
  function imageUI(s, v) {
    document.body.classList.toggle("imageMode", !v);
    $("scene").placeholder = v ? "Describe your scene\u2026 Use @ to insert a Library card." : "Describe what you want to create...";
    $("thirty").hidden = !v;
    $("res").hidden = !v;
    $("res").value = s.res;
    $("copies").value = s.copies;
    $("run").title = "Generate " + s.copies + " variation(s)";
    $("quality").value = s.quality || "2k";
    $("lensName").textContent = s.lens === "Auto" && s.focal === "Auto" ? "Lens \xB7 Auto" : s.lens + " \xB7 " + s.focal;
    $("sequence").title = "Shots and script";
    if (!v) $("sequence").textContent = "Shots " + (idx + 1) + "/" + list.length;
    $("character").lastChild.textContent = s.refs.find((r) => r.actor)?.actor || "CHARACTER";
    $("character").title = "Character and references";
  }
  $("quality").onchange = () => {
    current().quality = $("quality").value;
    render();
  };
  action("character", () => toggle("reference"));
  action("cameraTile", () => toggle("optics"));
  var library = [];
  var historyList = [];
  for (let id of ["projects", "history", "stars", "cast"]) action(id, () => toggle(id));
  for (let id of ["copies", "res"]) $(id).onchange = () => {
    current()[id] = $(id).value;
    render();
  };
  for (let id of ["brightness", "azimuth", "diffusion"]) {
    let a = $(id);
    a.min = 0;
    a.max = id === "azimuth" ? 360 : 100;
    a.onchange = () => {
      a.value = Math.max(0, Math.min(+a.max, +a.value));
      current()[id] = a.value;
      update();
    };
  }
  var remember = async (value) => {
    if (live) await simpligen.storage.set({ key: "projects", value });
    else localStorage.setItem("projects", JSON.stringify(value));
    library = value;
    sync();
  };
  function extras(s) {
    visualGuide(s);
    let body = $("libraryBody"), wheel = $("wheel"), hint = $("hint");
    body.replaceChildren();
    wheel.replaceChildren();
    hint.textContent = { projects: "Projects save shot settings and scripts. Reattach files after reopening.", history: "Session takes. Save a take to the SimpliGen gallery to keep it.", stars: "Favorites for this session.", cast: "Save character descriptions and locations for reuse. For visual identity, attach a character sheet under References.", reference: "Click a reference to remove it. Character direction applies to the named performer.", model: "Each variation runs a separate local job. A fixed seed increases by one per variation.", loras: "Stackable local LoRAs apply when running on This PC (SimpliGen Cloud runs without local LoRAs).", plan: "Each line becomes a separate shot. Assemble the resulting clips in Video Studio." }[openGroup] || "Creative settings guide the model through the prompt. Auto leaves the choice to the model.";
    if (["cast", "reference"].includes(openGroup)) {
      for (let [i, opt] of Array.from($("emotion").options).entries()) {
        let b = btn(opt.value, () => {
          s.emotion = opt.value;
          $("emotion").value = s.emotion;
          update();
        });
        b.style.borderBottom = "3px solid hsl(" + i * 33 + " 70% 58%)";
        b.classList.toggle("active", s.emotion === opt.value);
        wheel.append(b);
      }
    }
    if (["projects", "cast"].includes(openGroup)) {
      let type = openGroup, input = el("input");
      input.placeholder = type === "cast" ? "Element name" : "Project name";
      let save = btn("Save as new", async () => {
        let name = input.value.trim();
        if (!name) return say("Enter a name first.");
        let data = type === "cast" ? { subject: s.subject, appearance: s.appearance, location: s.location, emotion: s.emotion } : list.map(({ refs, takes, guides, ...item }) => item);
        try {
          await remember([{ name, type, data }, ...library]);
          say("Saved " + name);
        } catch (e) {
          say(e.message);
        }
      });
      let search = el("input");
      search.placeholder = "Search saved items";
      let rows = el("div");
      rows.className = "row";
      body.append(input, save, search, rows);
      search.oninput = () => {
        rows.replaceChildren();
        for (let item of library.filter((x) => x.type === type && x.name.toLowerCase().includes(search.value.toLowerCase()))) {
          rows.append(btn((type === "cast" ? "Apply " : "Append ") + item.name, () => {
            if (busy) return;
            if (type === "cast") {
              if (item.data.scene) s.scene = [s.scene, item.data.scene].filter(Boolean).join(" ");
              else Object.assign(s, item.data);
            } else {
              let start = list.length;
              list.push(...item.data.map((x) => fresh(x)));
              idx = start;
              openGroup = "plan";
            }
            render();
          }));
        }
      };
      search.oninput();
    }
    if (["history", "stars"].includes(openGroup)) {
      for (let r of historyList.filter((x) => openGroup === "history" || x.star)) {
        let tile = el("div"), wrap = el("div"), m = bindExpand(media(r, true), r);
        wrap.className = "mediaWrap";
        const expandCorner = btn("\u2922", () => openLightbox(r, m));
        expandCorner.className = "expandCorner";
        expandCorner.title = "Expand";
        expandCorner.setAttribute("aria-label", "Expand");
        wrap.append(m, expandCorner);
        const delBtn = btn("Delete", () => deleteTake(r));
        delBtn.className = "dangerBtn";
        tile.append(wrap, el("p", "Seed " + r.seed), btn("\u2922 Expand", () => openLightbox(r, m)), btn(r.star ? "\u2605 Favorite" : "\u2606 Favorite", () => {
          r.star = !r.star;
          sync();
        }), btn("Use prompt", () => {
          insert(fresh({ ...s, scene: r.prompt, refs: [], takes: [] }));
          toggle("");
        }), btn("Save to gallery", async () => {
          try {
            await simpligen.gallery.save({ handle: r.handle, details: { prompt: r.prompt } });
            say("Saved to gallery");
          } catch (e) {
            say(e.message);
          }
        }), delBtn);
        body.append(tile);
      }
      if (!body.children.length) body.append(el("p", "No takes yet."));
    }
  }
  var art = { "genre": "1117132 210019 1040880 774909 1482476 373543 208831 1024960 3408744 u5 u0 167964 672358 190819 672358", "era": "164938 l02 l11 l22 l32 l42 l52 u4 1389429 935835 942317 u8 442576 267350 313782 256150", "tempo": "257904 1619317 1525041 u12 207353 672358 417074 2901209 120049 u10" };
  var galleryKey = "";
  var cues = {
    genre: ["Let the scene set the tone", "Speed and momentum", "Intimate character study", "Playful expressions", "Shadows and dread", "Futuristic technology", "Wildlife observation", "Intimate silhouettes", "Otherworldly skies", "Tension after dark", "Frontier landscapes", "High-contrast silhouettes", "Exploration and scale", "Product detail", "Against the elements"],
    era: ["Follow the scene", "Victorian fashion", "Horse-drawn city streets", "Early motoring", "Tailored suits", "Dust Bowl skies", "Wartime industry", "Classic cars", "Vinyl culture", "Sunset silhouettes", "Neon signs", "Retro gaming", "Console culture", "Mobile life", "Modern skyline", "Sculptural architecture"],
    tempo: ["Let the scene decide", "One uninterrupted view", "Room to breathe", "Energetic changes", "Irregular bursts", "Follow the subject without cuts", "Long holds", "Steady rhythm", "Short beats", "Rapid sequence"]
  };
  var rhythm = [[1, 1, 1], [1], [4, 3], [3, 1, 2, 1], [1, 3, 1, 1, 2, 1, 1], [1], [4, 4, 4], [2, 2, 2, 2], [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1, 1]];
  function leaveGallery() {
    const key = galleryKey;
    galleryKey = "";
    update();
    const card = $("visuals").querySelector('[data-control="' + key + '"]');
    card?.focus({ preventScroll: true });
    $("panel").scrollIntoView({ block: "nearest" });
  }
  function visualGuide(s) {
    const box = $("visuals"), keys2 = openGroup === "framing" ? ["size", "angle"] : openGroup === "setup" ? video(s) ? ["genre", "era", "tempo"] : ["genre", "era"] : openGroup === "palette" ? ["look"] : openGroup === "lighting" ? ["light"] : openGroup === "optics" ? [...opticsKeys, "genre", "era", "look", "light"] : openGroup === "cam" ? [...opticsKeys, ...motionKeys] : openGroup === "sound" ? [...motionKeys, "tempo"] : [];
    for (const k of keys2) $(k).parentElement.hidden = true;
    if (["cast", "reference"].includes(openGroup)) $("emotion").parentElement.hidden = true;
    $("hint").hidden = keys2.length > 0;
    $("controls").hidden = !!galleryKey || !$("controls").querySelector("label:not([hidden])");
    box.hidden = !keys2.length;
    if (!keys2.length) return;
    if (!keys2.includes(galleryKey)) galleryKey = "";
    const selected = (k) => Math.max(0, $(k).selectedIndex);
    const stamp = JSON.stringify([keys2, keys2.map(selected), galleryKey, s.tint, s.brightness, s.diffusion, s.azimuth]);
    if (box.dataset.stamp === stamp) return;
    box.dataset.stamp = stamp;
    const row = el("div");
    row.className = "guideRow" + (keys2.includes("camera") || keys2.includes("move") ? " opticalGrid" : "");
    function tile(k, i, mini) {
      let value = $(k).options[i].value;
      let b = btn("", () => {
        if (mini) {
          galleryKey = k;
          visualGuide(current());
          const chosen = box.querySelector("[aria-pressed=true]");
          chosen?.focus({ preventScroll: true });
          chosen?.scrollIntoView({ block: "nearest" });
          $("panel").scrollIntoView({ block: "nearest" });
          return;
        }
        $(k).selectedIndex = i;
        current()[k] = value;
        if (keys2.length === 1) {
          let pos = box.querySelector(".choices").scrollTop;
          update();
          box.querySelector(".choices").scrollTop = pos;
          box.querySelector("[aria-pressed=true]").focus({ preventScroll: true });
          if (value === "Manual") $("controls").scrollIntoView({ block: "nearest" });
        } else leaveGallery();
      });
      b.className = "sample";
      b.dataset.control = k;
      b.title = (mini ? "Browse " : "Select ") + fields[k][0] + " \xB7 " + value;
      b.setAttribute(mini ? "aria-expanded" : "aria-pressed", String(mini ? galleryKey === k : selected(k) === i));
      if (k === "look" || k === "light") return toneTile(b, k, i, mini, s);
      if (!art[k]) return opticTile(b, k, i, mini);
      let photo = el("img");
      photo.alt = "";
      photo.src = k === "genre" && genres.includes(value) ? "still" + genres.indexOf(value) + ".jpg" : "refs/" + art[k].split(" ")[i] + ".jpg";
      let name = el("strong", value);
      let sub = el("span", cues[k][i]);
      b.classList.add("optic");
      let holder = el("div");
      holder.className = "opticScene";
      holder.append(photo);
      if (mini) holder.append(Object.assign(el("div", fields[k][0]), { className: "opticLabel" }));
      b.append(holder, name, sub);
      if (k === "tempo" && i) {
        let strip = el("div");
        strip.className = "cuts";
        for (let n of rhythm[i]) {
          let mark = el("div");
          mark.style.flex = n;
          strip.append(mark);
        }
        holder.append(strip);
      }
      return b;
    }
    if (keys2.length === 1) {
      const key = keys2[0], gallery = el("div");
      gallery.className = "choices directGallery";
      Array.from($(key).options).forEach((_, i) => gallery.append(tile(key, i, false)));
      box.replaceChildren(gallery);
      const chosen = gallery.querySelector("[aria-pressed=true]");
      if (chosen) gallery.scrollTop = chosen.offsetTop - gallery.offsetTop - 4;
      return;
    }
    if (!galleryKey) for (let k of keys2) row.append(tile(k, selected(k), true));
    box.replaceChildren(row);
    if (galleryKey) {
      box.replaceChildren();
      let bar2 = el("div");
      bar2.className = "row pickerBar";
      bar2.append(btn("\u2190 Back", leaveGallery), el("b", fields[galleryKey][0]), el("span", $(galleryKey).options.length + " options"));
      let gallery = el("div");
      gallery.className = "choices";
      Array.from($(galleryKey).options).forEach((_, i) => gallery.append(tile(galleryKey, i, false)));
      gallery.setAttribute("aria-label", fields[galleryKey][0]);
      box.append(bar2, gallery);
    }
  }
  var opticsKeys = ["camera", "lens", "focal", "iris", "size", "angle"];
  var motionKeys = ["move", "speed", "second", "third"];
  var cameraHints = {
    camera: "Scene-driven look|Clear contemporary color|Rich shadows|Warm film contrast|Grainy and intimate|Home movie texture|Tape and scan lines|Fine tonal detail",
    lens: "Let the scene decide|Crisp edges|Warm widescreen flare|Soft edges|Natural proportions|Horizontal flare|Gentle contrast|Tiny details|Curved wide view|Narrow focus band",
    focal: "Scene-driven view|Everyday wide|Ultra wide|Very wide|Wide landscape|Environmental|Natural perspective|Narrower view|Portrait range|Distant detail|Tight telephoto|Long telephoto",
    iris: "Scene-driven focus|Gentle separation|Strong background blur|Soft background|Shallow focus|More context|Deeper focus|Deep focus|Maximum depth",
    size: "Waist up|Subject in landscape|Room around subject|Head to toe|Mid-thigh up|Face and shoulders|Facial detail|Object detail|Past the shoulder",
    angle: "At subject height|Looking down|Looking up|Straight down|From the ground|Tilted horizon|Through their eyes|From high above",
    speed: "Steady pace|Barely moving|Gentle glide|Rapid travel|Building speed",
    move: "No direction specified|Fixed position|Move closer|Move away|Tighten the lens|Opposing zoom and travel|Circle to the left|Circle to the right|Move alongside|Follow the subject|Turn left|Turn right|Fast horizontal sweep|Rotate upward|Rotate downward|Rise in an arc|Descend in an arc|Natural shake|Smooth walking shot|Skim the terrain|Rotate the horizon|Near to far focus|Stretch time|Through their eyes|Precise robotic sweep|High aerial pass|Match subject speed|Lift vertically|Lower vertically|Slide left|Slide right|Sudden magnification|Immersive flight|Curve around subject|Lift past foreground|Subject stays centered|Fast vertical sweep|Pass through a gap"
  };
  var motionSigns = "\xB7|\u25A3|\u2192 \u25CF \u2190|\u2190 \u25CF \u2192|\u2295|\u21C6 \u2296|\u21B6|\u21B7|\u25CF \u27F6|\u2191 \u25CF|\u21B6 \u2190|\u2192 \u21B7|\u21C9|\u2934|\u2935|\u2197|\u2198|\u3030|\u27F6|\u2197 \u2197|\u27F3|\u25CE \u2192 \u25CB|\u25F7|\u2316|\u21B1|\u21B7 \u2193|\u25CF \u2192|\u2191|\u2193|\u27F5|\u27F6|\u2295 !|\u219D|\u21B7|\u2197 \u25C7|\u2299|\u21C8|\u2192 \u25C7 \u2192".split("|");
  function opticTile(b, key, i, mini) {
    const k = ["second", "third"].includes(key) ? "move" : key;
    const value = $(key).options[i].value;
    const note = cameraHints[k].split("|")[i];
    const stack = el("div");
    stack.className = "opticScene";
    const picture = el("img");
    picture.alt = "";
    let src = { camera: "2901209", lens: "u10", focal: "672358", iris: "672358", size: "672358", angle: "672358", move: "210019", speed: "120049" }[k];
    if (k === "size") src = ["672358", "u0", "672358", "672358", "672358", "774909", "774909", "190819", "672358"][i];
    if (k === "angle") src = ["1040880", "210019", "256150", "1389429", "313782", "u5", "1619317", "313782"][i];
    if (k === "move") src = [1117132, 1619317, 672358, 672358, 1619317, 672358, 210019, 210019, 120049, 672358, "u0", "u0", "u10", 256150, 256150, 313782, 313782, 935835, 774909, 417074, "u5", 672358, 207353, 1619317, 190819, 313782, 210019, 256150, 256150, "u4", "u4", 208831, "u10", 210019, 672358, 774909, "u5", 2901209][i];
    if (k === "lens" && [3, 6, 7, 9].includes(i)) src = { 3: 774909, 6: 1024960, 7: 190819, 9: 313782 }[i];
    picture.src = "refs/" + src + ".jpg";
    stack.append(picture);
    const sign = (t) => {
      let tag = el("div", t);
      tag.className = "motionSign";
      stack.append(tag);
    };
    const zoom = (z, x = 50, y = 50) => {
      picture.style.transformOrigin = x + "% " + y + "%";
      picture.style.transform = "scale(" + z + ")";
    };
    if (k === "camera") {
      picture.style.filter = ["none", "saturate(1.35) contrast(1.08)", "contrast(1.35) brightness(.82)", "sepia(.36) contrast(1.15)", "sepia(.45) saturate(.75)", "sepia(.8) contrast(.88) blur(.6px)", "saturate(.55) contrast(1.35)", "brightness(1.13) contrast(.95)"][i];
      if (i === 6) stack.classList.add("tape");
      if (i === 4 || i === 5) stack.classList.add("filmGate");
    }
    if (k === "lens") {
      if ([2, 5].includes(i)) stack.classList.add("flare");
      if ([2, 6].includes(i)) picture.style.filter = "sepia(.5) brightness(1.15)";
      if ([1, 4].includes(i)) picture.style.filter = "contrast(1.25)";
      if (i === 8) {
        stack.classList.add("roundLens");
        picture.style.borderRadius = "50%";
      }
      if (i === 7) zoom(2);
      if ([3, 9].includes(i)) {
        let sharp = picture.cloneNode();
        picture.style.filter = "blur(3px)";
        sharp.style.maskImage = i === 3 ? "radial-gradient(circle,black 18%,transparent 70%)" : "linear-gradient(transparent 15%,black 45%,transparent 72%)";
        stack.append(sharp);
      }
    }
    if (k === "focal") {
      zoom(i ? Math.pow(parseFloat(value) / 14, 0.83) : 1, 52, 49);
    }
    if (k === "iris" || k === "size" && [0, 2, 3, 4, 8].includes(i)) {
      stack.classList.add("hiker");
      if (k === "iris") {
        let person = picture.cloneNode();
        person.className = "subjectMask";
        picture.style.filter = "blur(" + [0, 3, 8, 6, 4.5, 2, 1, 0.45, 0][i] + "px)";
        stack.append(person);
      }
      stack.style.setProperty("--zoom", k === "iris" ? 1.48 : { 0: 4, 2: 1, 3: 1.56, 4: 2.55, 8: 4 }[i]);
      stack.style.setProperty("--anchor", k === "iris" || i === 3 ? "52% 72%" : "52% 49%");
      if (i === 8 && k === "size") stack.style.setProperty("--anchor", "60% 64%");
    }
    if (k === "size" && i === 6) zoom(3, 50, 40);
    if (k === "angle") {
      if (i === 5) picture.style.transform = "rotate(-18deg) scale(1.6)";
      sign(["\u2192", "\u2198", "\u2197", "\u2193", "\u2191", "\u2922", "\u2316", "\u2198"][i]);
    }
    if (k === "move") sign(motionSigns[i]);
    if (k === "speed") {
      sign(["\u203A\u203A\u203A", "\u203A", "\u203A\u203A", "\u203A\u203A\u203A\u203A\u203A", "\u203A  \u203A \u203A\u203A\u203A"][i]);
    }
    const title = el("strong", value), sub = el("span", note);
    b.classList.add("optic");
    b.append(stack, title, sub);
    if (mini) {
      let label = el("div", fields[key][0]);
      label.className = "opticLabel";
      stack.append(label);
    }
    b.dataset.control = key;
    return b;
  }
  var tones = `132435 486977 c59260 ffe6be
182834 536e69 c08259 f9e6bf
020408 121820 495260 f2f6ff
460f36 c84383 ff99bf ffe3ed
172b19 638719 bdda43 f5ffcc
182d51 486a91 98afc5 ffead1
25291c 636444 a8a577 eee8c7
270f1b 6a273e a56868 e6c6a4
332946 796491 beb1df ffe9ff
3f2217 975726 df9f4b ffe7a8
102942 487b9d a3dbed f7feff
051f21 075540 38a584 e1f8d0
281619 a02924 e27a40 fde7b5
492e33 a66356 e9a48e ffeadc
160736 6822cc c75df5 fcdcff
20171b 7a392c cc7a4a ffe2a5
3b271c b06a22 ecb655 ffecc8
103036 45797e 8cb7b0 e6f6e4
151d26 465666 8999a7 e3eaf0
2c1d13 795035 c99e6d fff0cc
020f2d 13398c 568eea d6eeff
443429 99836c e4cba4 fffbe6
451f30 985353 e7aa94 ffead3
0c2017 22492f 708854 ece2b3
012738 037387 37cbbc dffdef
121518 4e504d bcb4a7 fffffc
100f12 48474c b7b6b2 fffcf2
002d39 176c61 e89366 fffd99
081f51 b11d27 f4a022 fbf6bb
130911 580d1c bb3243 ffc7ad
100f36 3a367e 8a76bb ffae8c
5c2a31 b85956 f5977b ffe4d4
392411 946111 e4ad36 fff1b1
24362d 607864 a9ba91 f0eed3
1b453e 579b88 b5eace f5fff3
020818 0c2451 285a82 b1d7ef
11161b 413533 b55730 fbd298
220d42 653584 d19d46 ffe8a1
05133d 009cbb d837ac ffe0fb
30271d 735437 b19769 f5e1bc
222325 424144 8e8881 ede2d1
403538 91726a dfac82 fff1ca
0b1522 28475d 92aec1 fcffff
253755 4c6b8a 93a8c0 e2ecf3
472f53 996ea3 d3afe6 ffeaf9
1c4661 61a1bf e1b47e fff1cb
28100b 96380e ff9430 fff1a2
17181a 595a5d a8a9aa f6f6f6
052935 087477 e07a33 ffd598
6a637c 9fc7c5 f1b7af fff2e5
000000 484848 acacac ffffff
182632 485966 97a5aa dae2e4
2a1a19 874536 d59459 ffe9ba
000000 20222a dbdad7 ffffff`.split("\n").map((x) => x.split(" ").map((c) => "#" + c));
  var illumination = [
    [2901209, "Scene-driven light"],
    [1040880, "Custom key light"],
    [1024960, "Dark subject, bright sky", "contrast(1.4)"],
    [2901209, "Visible light sources", "brightness(.85) saturate(1.6)"],
    [1040880, "Light from above", "", "linear-gradient(#ffedcf55,transparent 34%,#070914ed)"],
    [935835, "Shoot into the sun", "", "radial-gradient(circle at 47% 55%,#fffbdc,#ffab4a80 13%,transparent 50%)"],
    [774909, "Two soft sources", "", "linear-gradient(110deg,#ffe7c759,transparent 45%,#b4e6ff6b)"],
    [774909, "Even, diffused daylight", "contrast(.85) brightness(1.1)"],
    [1024960, "Warm, low sun", "sepia(.38) saturate(1.55)", "linear-gradient(#ffac3726,#ed751144)"],
    [2901209, "Cool twilight", "brightness(.83)", "linear-gradient(#184c9c95,#2a398365)"],
    [1040880, "Deep shadow and contrast", "grayscale(1) contrast(1.55)", "linear-gradient(100deg,#02030aff 23%,transparent 65%)"],
    [672358, "Bright rim behind subject", "", "radial-gradient(circle at 51% 32%,#fffbd6,#ffd38169 17%,transparent 50%)"],
    [774909, "Directional daylight", "", "linear-gradient(90deg,#e1f4ff5e,transparent 40%,#081327ac)"],
    ["u10", "Colored city lights", "saturate(1.6)"],
    [672358, "Visible shafts of light", "", "repeating-linear-gradient(120deg,transparent 10%,#fff7d451 16%,transparent 20%)"],
    [1040880, "Sculpted side light", "sepia(.55) contrast(1.2)", "radial-gradient(ellipse at 65% 32%,transparent 12%,#120808ea 65%)"],
    [774909, "Warm localized glow", "sepia(.9) saturate(2)", "radial-gradient(circle at 42% 65%,#ff8a1f33,#1b0802ee 63%)"],
    ["u0", "Crisp direct shadows", "contrast(1.35) saturate(1.2)"]
  ];
  function toneTile(b, k, i, mini, s) {
    const color = k === "look", pic = el("img"), holder = el("div"), title = el("strong", $(k).options[i].value);
    b.classList.add("optic", "toneTile");
    holder.className = "opticScene";
    pic.alt = "";
    holder.append(pic);
    b.append(holder, title);
    if (color) {
      pic.src = "refs/2901209.jpg";
      const strip = el("div");
      strip.className = "swatches";
      for (const c of tones[i]) {
        let chip = el("div");
        chip.style.background = c;
        strip.append(chip);
      }
      holder.append(strip);
      if (i) {
        const id = "grade" + i;
        const funcs = ["R", "G", "B"].map((channel, n) => "<feFunc" + channel + ' type="table" tableValues="' + tones[i].map((c) => parseInt(c.slice(n * 2 + 1, n * 2 + 3), 16) / 255).join(" ") + '"/>').join("");
        let defs = el("div");
        defs.className = "gradeDef";
        defs.innerHTML = '<svg width="0" height="0"><defs><filter id="' + id + '" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer>' + funcs + "</feComponentTransfer></filter></defs></svg>";
        holder.append(defs);
        pic.style.filter = "url(#" + id + ")";
        pic.style.opacity = [1, 47, 52].includes(i) ? ".32" : i === 53 ? ".12" : i === 50 ? "1" : ".83";
        holder.style.background = "center/cover url(refs/2901209.jpg)";
      }
    } else {
      let [src, note, filter, overlay] = illumination[i];
      pic.src = "refs/" + src + ".jpg";
      if (src === 1040880) pic.style.objectPosition = "50% 17%";
      if (i === 1) {
        filter = "brightness(" + (0.3 + Number(s.brightness) / 100) + ")";
        overlay = "linear-gradient(" + s.azimuth + "deg," + s.tint + "a0,transparent " + (25 + Number(s.diffusion) * 0.65) + "%,#0008)";
      }
      if (filter) pic.style.filter = filter;
      if (overlay) {
        let layer = el("div");
        layer.className = "lightLayer";
        layer.style.background = overlay;
        holder.append(layer);
      }
      b.append(el("span", note));
    }
    if (mini) holder.append(Object.assign(el("div", color ? "Color palette" : "Lighting"), { className: "opticLabel" }));
    return b;
  }
  var defaultDraft = fresh();
  var bar = $("quick");
  var commands = [
    ["inspire", "Surprise me", "M3 19 16 6l3 3L6 22ZM13 9l3 3M5 3v5M2.5 5.5h5M18 15v5M15.5 17.5h5M19 2v3M17.5 3.5h3"],
    ["speak", "Add spoken dialogue", "M5 4h14q2 0 2 2v10q0 2-2 2H8l-5 4V6q0-2 2-2Z"],
    ["insertCard", "Insert from Library (@)", "M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM16 8v6a2.5 2.5 0 0 0 5 0v-2a9 9 0 1 0-4 7.5"],
    ["bookmark", "Save as Library card", "M6 21V5q0-2 2-2h8q2 0 2 2v16l-6-4Z"],
    ["inspect", "Inspect and copy final prompt", "M1.5 12Q12-4 22.5 12Q12 28 1.5 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z"],
    ["resetDraft", "Reset current draft", "M4 4v6h6M4 10a8 8 0 1 1 1 7"]
  ];
  for (let [id, title, d] of commands) {
    const b = el("button");
    b.id = id;
    b.title = title;
    b.setAttribute("aria-label", title);
    b.innerHTML = svg('<path stroke-linecap="round" d="' + d + '"/>');
    bar.append(b);
  }
  function syncQuick(s, v) {
    $("speak").hidden = !v || !profile(s).hasSound;
    $("speechBar").hidden = !v || !profile(s).hasSound || !(s.dialogueOpen ?? !!s.dialogue);
    $("speak").setAttribute("aria-pressed", String(!$("speechBar").hidden));
    if ($("speech").value !== (s.dialogue || "")) $("speech").value = s.dialogue || "";
    $("speech").placeholder = s.track === "Off" ? "Audio is off. Enable it to include dialogue." : "Spoken dialogue for MiniMax H3\u2026";
    $("speech").disabled = s.track === "Off";
    $("audioOn").hidden = s.track !== "Off";
    $("resetDraft").disabled = $("inspire").disabled = busy;
  }
  var pop = $("quickSheet");
  pop.addEventListener("click", (e) => {
    if (e.target === pop) pop.close();
  });
  pop.addEventListener("close", () => {
    pop.classList.remove("lightbox");
    for (const v of pop.querySelectorAll("video")) {
      v.pause();
      v.removeAttribute("src");
      v.load();
    }
  });
  function sheet(title, cls = "") {
    pop.classList.toggle("lightbox", cls === "lightbox");
    let box = el("div"), head = el("div");
    head.className = "row";
    head.append(el("b", title), btn("Close \xD7", () => pop.close()));
    pop.replaceChildren(head, box);
    pop.showModal();
    return box;
  }
  function openLightbox(r, srcEl) {
    let startAt = 0;
    if (srcEl && srcEl.tagName === "VIDEO") {
      startAt = srcEl.currentTime || 0;
      srcEl.pause();
    }
    const box = sheet(r.kind === "video" ? "Video preview" : "Image preview", "lightbox");
    const big = media(r, true);
    big.className = "lightboxMedia";
    if (big.tagName === "VIDEO") {
      big.autoplay = true;
      if (startAt > 0) big.addEventListener("loadedmetadata", () => {
        try {
          big.currentTime = startAt;
        } catch {
        }
      }, { once: true });
    }
    const actions = el("div");
    actions.className = "row lightboxBar";
    if (r.seed != null) actions.append(el("span", "Seed " + r.seed));
    const rightBtns = el("div");
    rightBtns.className = "row";
    if (r.handle && live) rightBtns.append(btn("Save to gallery", async () => {
      try {
        await simpligen.gallery.save({ handle: r.handle, details: { prompt: r.prompt } });
        say("Saved to gallery");
      } catch (e) {
        say(e.message);
      }
    }));
    if (historyList.includes(r) || list.some((shot) => shot.takes.includes(r))) {
      const d = btn("Delete", () => deleteTake(r));
      d.className = "dangerBtn";
      rightBtns.append(d);
    }
    actions.append(rightBtns);
    box.append(big, actions);
  }
  function finalText(s) {
    let text = prompt(s);
    return video(s) && profile(s).hasSound && s.track === "On" && s.dialogue?.trim() ? text + '\n\nThe character speaks: "' + s.dialogue.trim() + '"' : text;
  }
  action("inspire", () => {
    const pool = ideas.map((a, i) => i).filter((i) => ideas[i][1] !== current().scene);
    useFilm(pool[Math.floor(Math.random() * pool.length)]);
  });
  action("speak", () => {
    const s = current();
    if (!$("speechBar").hidden) {
      s.dialogueOpen = false;
      $("speechBar").hidden = true;
      $("speak").setAttribute("aria-pressed", "false");
      return;
    }
    s.dialogueOpen = true;
    syncQuick(s, true);
    $("speech").focus();
  });
  $("speech").oninput = () => {
    current().dialogue = $("speech").value;
    $("prompt").textContent = finalText(current());
  };
  action("audioOn", () => {
    current().track = "On";
    render();
    $("speech").focus();
  });
  action("clearSpeech", () => {
    current().dialogue = "";
    current().dialogueOpen = false;
    update();
  });
  action("inspect", () => {
    let box = sheet("Final prompt"), text = finalText(current()), area = el("textarea");
    area.readOnly = true;
    area.value = text;
    area.rows = 7;
    const copy = btn("Copy prompt", async () => {
      try {
        if (live) await simpligen.app.copyText({ text });
        else await navigator.clipboard.writeText(text);
        copy.textContent = "Copied \u2713";
      } catch {
        area.select();
        copy.textContent = "Press Ctrl+C";
      }
    });
    box.append(area, copy);
  });
  action("bookmark", () => {
    let s = current(), box = sheet("Save as Library card"), name = el("input"), desc = el("textarea"), type = el("select"), msg = el("p");
    for (let t of ["Scene", "Character", "Location", "Prop"]) type.add(new Option(t, t));
    name.placeholder = "Card name";
    desc.rows = 4;
    desc.placeholder = "Reusable description";
    desc.value = s.scene;
    type.onchange = () => desc.value = type.value === "Character" ? [s.subject, s.appearance].filter(Boolean).join(", ") || s.scene : type.value === "Location" ? s.location || s.scene : s.scene;
    const save = btn("Save card", async () => {
      if (!name.value.trim() || !desc.value.trim()) {
        msg.textContent = "Enter a name and description.";
        return;
      }
      save.disabled = true;
      try {
        await remember([{ name: name.value.trim(), type: "cast", category: type.value, data: { scene: desc.value.trim() } }, ...library]);
        pop.close();
        say("Saved to Library");
      } catch (e) {
        msg.textContent = e.message;
        save.disabled = false;
      }
    });
    box.append(type, name, desc, save, msg);
    name.focus();
  });
  function openCards() {
    const scene = $("scene"), from = scene.selectionStart, to = scene.selectionEnd, box = sheet("Insert from Library"), search = el("input"), rows = el("div");
    search.placeholder = "Search cards";
    rows.className = "cardList";
    box.append(search, rows);
    search.oninput = () => {
      rows.replaceChildren();
      for (let c of library.filter((x) => x.type === "cast" && x.name.toLowerCase().includes(search.value.toLowerCase()))) {
        const d = c.data, text = d.scene || [d.subject, d.appearance, d.location, d.emotion !== "Auto" && d.emotion].filter(Boolean).join(", ") || c.name;
        let b = btn(c.name, () => {
          scene.setRangeText(text, from, to, "end");
          current().scene = scene.value;
          pop.close();
          update();
          scene.focus();
        });
        b.append(el("small", (c.category || "Element") + " \xB7 " + text));
        rows.append(b);
      }
      if (!rows.children.length) rows.append(el("p", "No matching cards. Use the bookmark to save one."));
    };
    search.oninput();
    search.focus();
  }
  action("insertCard", openCards);
  $("scene").addEventListener("keydown", (e) => {
    if (e.key === "@" && !e.isComposing) {
      e.preventDefault();
      openCards();
    }
  });
  action("resetDraft", () => {
    let s = current(), box = sheet("Reset this shot?");
    box.append(el("p", "Clear the prompt, references and settings for this shot. Keep the selected model, generated takes and other shots."), btn("Reset draft", () => {
      list[idx] = { ...defaultDraft, mode: s.mode, refs: [], loras: {}, takes: s.takes };
      openGroup = "";
      galleryKey = "";
      pop.close();
      render();
      say("Draft reset");
      $("status").append(btn("Undo", () => {
        const index = list.findIndex((x) => x.takes === s.takes);
        if (index >= 0) {
          list[index] = s;
          idx = index;
          render();
        }
        say("Draft restored");
      }));
    }));
  });
  setupCatalog();
  init().catch((e) => say(e.message));
})();
