const databaseName = "uroki-mini-recordings";
const storeName = "spoken-answers";
const maxSize = 10 * 1024 * 1024;
const maxDuration = 60000;
const fileTypes = new Map([
  ["aac", "audio/aac"],
  ["flac", "audio/flac"],
  ["m4a", "audio/mp4"],
  ["mp3", "audio/mpeg"],
  ["mp4", "audio/mp4"],
  ["ogg", "audio/ogg"],
  ["opus", "audio/ogg"],
  ["wav", "audio/wav"],
  ["webm", "audio/webm"],
]);
let database;

function openDatabase() {
  if (!database) {
    database = new Promise((resolve, reject) => {
      const request = indexedDB.open(databaseName, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(storeName);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const connection = request.result;
        connection.onversionchange = () => {
          connection.close();
          database = undefined;
        };
        resolve(connection);
      };
    }).catch(error => {
      database = undefined;
      throw error;
    });
  }
  return database;
}

async function useStore(mode, operation) {
  const connection = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = connection.transaction(storeName, mode);
    const request = operation(transaction.objectStore(storeName));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = () => reject(transaction.error ?? request.error);
  });
}

export async function loadRecording(key) {
  return useStore("readonly", store => store.get(key));
}

export async function deleteRecording(key) {
  return useStore("readwrite", store => store.delete(key));
}

function saveRecording(key, blob) {
  return useStore("readwrite", store => store.put(blob, key));
}

function element(tag, attributes = {}, children = []) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

function stopTracks(stream) {
  stream?.getTracks().forEach(track => track.stop());
}

function recorderFor(stream) {
  const mimeType = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg;codecs=opus"]
    .find(type => MediaRecorder.isTypeSupported?.(type));
  if (mimeType) {
    try {
      return new MediaRecorder(stream, { mimeType });
    } catch (error) {
      // Some browser builds advertise a format they cannot use with this input.
      if (error.name !== "NotSupportedError") throw error;
    }
  }
  return new MediaRecorder(stream);
}

function audioFile(file) {
  const extension = file.name.split(".").pop().toLowerCase();
  const mimeType = file.type.startsWith("audio/") ? file.type : fileTypes.get(extension);
  return mimeType ? file.slice(0, file.size, mimeType) : undefined;
}

export function recordingPanel({ key, onSaved }) {
  const canRecord = typeof MediaRecorder !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);
  const record = element("button", { class: "btn recording-button", type: "button" }, ["Записать"]);
  const upload = element("button", { class: "btn recording-upload", type: "button" }, ["Выбрать аудиофайл"]);
  const input = element("input", { type: "file", accept: "audio/*,.aac,.flac,.m4a,.mp3,.mp4,.ogg,.opus,.wav,.webm", hidden: "" });
  const status = element("p", { class: "secondary recording-status", role: "status", hidden: "" });
  const audio = element("audio", { class: "recording-preview", controls: "", preload: "metadata", hidden: "", "aria-label": "Прослушать ответ" });
  const actions = element("div", { class: "recording-actions" }, [record, upload, input]);
  const panel = element("div", { class: "recording-panel" }, [actions, status, audio]);
  record.hidden = !canRecord;

  let busy = true;
  let recorder;
  let stream;
  let autoStop;
  let objectUrl;
  let active = true;
  let saved = false;

  function showStatus(message) {
    status.textContent = message;
    status.hidden = !message;
  }

  function updateButtons() {
    const recording = recorder?.state === "recording";
    record.disabled = busy && !recording;
    upload.disabled = busy;
    record.textContent = recording ? "Остановить запись" : saved ? "Записать заново" : "Записать";
  }

  function preview(blob) {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(blob);
    audio.src = objectUrl;
    audio.hidden = false;
    saved = true;
    onSaved(blob);
  }

  async function keep(blob) {
    if (!blob?.size || blob.size > maxSize) {
      showStatus(blob?.size > maxSize ? "Выбери запись размером до 10 МБ." : "Запись пустая. Попробуй ещё раз.");
      return;
    }
    try {
      await saveRecording(key, blob);
      if (!active) return;
      preview(blob);
      showStatus("Запись сохранена. Можно прослушать.");
    } catch {
      if (active) showStatus("Браузер не смог сохранить запись. Проверь доступ к хранилищу и попробуй ещё раз.");
    }
  }

  function releaseMicrophone() {
    window.clearTimeout(autoStop);
    stopTracks(stream);
    stream = undefined;
    recorder = undefined;
  }

  function dispose() {
    active = false;
    if (recorder?.state === "recording") recorder.stop();
    releaseMicrophone();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    window.removeEventListener("pagehide", pageHidden);
    observer.disconnect();
  }

  function finishRecording() {
    recorder.stop();
    showStatus("Сохраняем запись.");
    updateButtons();
  }

  function pageHidden(event) {
    if (!event.persisted) {
      dispose();
    } else if (recorder?.state === "recording") {
      finishRecording();
      stopTracks(stream);
    }
  }

  const observer = new MutationObserver(() => {
    if (!panel.isConnected) dispose();
  });
  queueMicrotask(() => {
    if (!panel.isConnected) {
      dispose();
      return;
    }
    observer.observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener("pagehide", pageHidden);
  });

  record.addEventListener("click", async () => {
    if (recorder?.state === "recording") {
      finishRecording();
      return;
    }
    if (busy) return;
    busy = true;
    updateButtons();
    showStatus("Разреши доступ к микрофону.");
    try {
      const microphone = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!active || !panel.isConnected) {
        stopTracks(microphone);
        return;
      }
      stream = microphone;
      const current = recorderFor(microphone);
      recorder = current;
      const chunks = [];
      let failed = false;
      current.addEventListener("dataavailable", event => {
        if (event.data.size) chunks.push(event.data);
      });
      current.addEventListener("error", () => {
        failed = true;
        if (recorder !== current) return;
        releaseMicrophone();
        busy = false;
        showStatus("Запись прервалась. Попробуй ещё раз или выбери аудиофайл.");
        updateButtons();
      });
      current.addEventListener("stop", async () => {
        if (recorder !== current) return;
        releaseMicrophone();
        if (!active || failed) return;
        await keep(new Blob(chunks, { type: current.mimeType || chunks[0]?.type }));
        busy = false;
        updateButtons();
      });
      current.start();
      autoStop = window.setTimeout(() => {
        if (current.state === "recording") finishRecording();
      }, maxDuration);
      showStatus("Запись идёт. Можно говорить.");
      updateButtons();
    } catch {
      releaseMicrophone();
      busy = false;
      if (!active) return;
      showStatus("Микрофон недоступен. Разреши доступ или выбери готовый аудиофайл.");
      updateButtons();
    }
  });

  upload.addEventListener("click", () => input.click());
  input.addEventListener("change", async () => {
    const file = input.files?.[0];
    input.value = "";
    if (!file || busy) return;
    const blob = audioFile(file);
    if (!blob) {
      showStatus("Выбери звуковой файл, например MP3, M4A или WAV.");
      return;
    }
    busy = true;
    updateButtons();
    showStatus("Сохраняем запись.");
    await keep(blob);
    busy = false;
    updateButtons();
  });

  updateButtons();
  loadRecording(key).then(blob => {
    if (active && blob) preview(blob);
  }).catch(() => {
    if (active) showStatus("Браузер не смог открыть хранилище записей.");
  }).finally(() => {
    busy = false;
    if (active) updateButtons();
  });

  return panel;
}
