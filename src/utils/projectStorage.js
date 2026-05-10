const AUTOSAVE_KEY = 'templateify:autosave:v1';
const PROJECTS_KEY = 'templateify:projects:v1';

const safeJsonParse = (value, fallback) => {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

export const stripHistory = (state) => {
  if (!state) return state;
  // eslint-disable-next-line no-unused-vars
  const { history: _history, historyIndex: _historyIndex, ...rest } = state;
  return { ...rest, history: [], historyIndex: -1 };
};

export const loadAutosave = () => {
  const raw = localStorage.getItem(AUTOSAVE_KEY);
  return raw ? safeJsonParse(raw, null) : null;
};

export const saveAutosave = (state) => {
  localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(stripHistory(state)));
};

export const readProjects = () => {
  const raw = localStorage.getItem(PROJECTS_KEY);
  const list = raw ? safeJsonParse(raw, []) : [];
  return Array.isArray(list) ? list : [];
};

export const writeProjects = (list) => {
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(list));
};

export const makeProjectId = () => `p_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

export const downloadTextFile = (filename, text, mime = 'application/json') => {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

