import { cloudUrl, cloudKey } from "./cloud-config.js?v=21";

export const cloudReady = /^https:\/\/[a-z\d]+\.supabase\.co$/.test(cloudUrl) &&
  cloudKey.startsWith("sb_publishable_");

const codeKey = "uroki-class-code";
let sessionCode = "";

export function classCode() {
  try { return localStorage.getItem(codeKey) || sessionCode; } catch { return sessionCode; }
}

export function saveClassCode(code) {
  sessionCode = code.trim();
  try { localStorage.setItem(codeKey, sessionCode); } catch {}
}

export function acceptClassLink() {
  const invite = /^#join\/([a-z\d-]{16,128})$/i.exec(location.hash);
  if (!invite) return;
  saveClassCode(invite[1]);
  // Keep the class code out of the lesson URL once this browser has joined.
  history.replaceState(history.state, "", location.pathname + location.search);
}

async function request(path, data, token) {
  if (!cloudReady) throw new Error("not-configured");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000);
  try {
    const response = await fetch(cloudUrl + path, {
      method: "POST",
      credentials: "omit",
      redirect: "error",
      headers: {
        apikey: cloudKey,
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      signal: controller.signal,
      body: JSON.stringify(data),
    });
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result?.message === "invalid_class_code" ? "class-code" : "cloud-request");
    }
    return result;
  } finally {
    clearTimeout(timeout);
  }
}

const rpc = (name, data, token) => request(`/rest/v1/rpc/${name}`, data, token);

export async function uploadReport({ code, id, course, name, points, report, recordings }) {
  const saved = await rpc("submit_lesson", {
    p_code: code, p_id: id, p_course: course, p_name: name, p_points: points,
    p_report: report, p_recordings: recordings,
  });
  if (saved !== true) throw new Error("class-code");
}

export async function onlineRanking(code) {
  const rows = await rpc("lesson_ranking", { p_code: code });
  if (!Array.isArray(rows)) throw new Error("class-code");
  return rows;
}

export async function teacherSignIn(email, password) {
  const result = await request("/auth/v1/token?grant_type=password", { email, password });
  if (!result.access_token) throw new Error("login");
  return result.access_token;
}

export function teacherReports(token) {
  return rpc("teacher_lesson_reports", {}, token);
}

export async function teacherAudio(token, submissionId, index) {
  const data = await rpc("teacher_lesson_audio", { p_id: submissionId, p_index: index }, token);
  if (typeof data !== "string" || !data) throw new Error("audio-unavailable");
  const bytes = Uint8Array.from(atob(data), byte => byte.charCodeAt(0));
  return new Blob([bytes]);
}

export function classCodeInput() {
  const field = document.createElement("input");
  field.name = "class-code";
  field.type = "password";
  field.autocomplete = "off";
  field.required = true;
  field.maxLength = 128;
  field.className = "entry";
  field.value = classCode();
  return field;
}
