/**
 * ChatGPT DOM Virtualizer
 * Autor: Fábio S. Pedro
 * v0.5:
 */

const DEFAULT_SETTINGS = {
  enabled: true,
  applyToCodeBlocks: true,
  applyToMessageRoots: true,
  debug: false
};

async function getActiveTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  return tabs[0];
}

function fillForm(settings) {
  document.getElementById("enabled").checked = !!settings.enabled;
  document.getElementById("applyToMessageRoots").checked = !!settings.applyToMessageRoots;
  document.getElementById("applyToCodeBlocks").checked = !!settings.applyToCodeBlocks;
  document.getElementById("debug").checked = !!settings.debug;
}

function readForm() {
  return {
    enabled: document.getElementById("enabled").checked,
    applyToMessageRoots: document.getElementById("applyToMessageRoots").checked,
    applyToCodeBlocks: document.getElementById("applyToCodeBlocks").checked,
    debug: document.getElementById("debug").checked
  };
}

function formatStatus(data) {
  if (!data || !data.ok) {
    return "Sem resposta da aba.";
  }

  return [
    `enabled: ${data.enabled}`,
    `mensagens otimizadas: ${data.optimizedMessages}`,
    `blocos pesados otimizados: ${data.optimizedBlocks}`,
    `applyToMessageRoots: ${data.settings.applyToMessageRoots}`,
    `applyToCodeBlocks: ${data.settings.applyToCodeBlocks}`,
    `debug: ${data.settings.debug}`
  ].join("\n");
}

async function sendToActiveTab(message) {
  const tab = await getActiveTab();

  if (!tab?.id) {
    throw new Error("Aba ativa não encontrada.");
  }

  return chrome.tabs.sendMessage(tab.id, message);
}

async function refreshStatus() {
  const statusEl = document.getElementById("status");

  try {
    const data = await sendToActiveTab({ type: "GPTV_GET_STATUS" });
    statusEl.textContent = formatStatus(data);
  } catch (error) {
    statusEl.textContent = `Erro: ${error.message}`;
  }
}

async function init() {
  const stored = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  fillForm(stored);
  await refreshStatus();

  document.getElementById("saveBtn").addEventListener("click", async () => {
    const payload = readForm();
    await chrome.storage.sync.set(payload);
    await sendToActiveTab({ type: "GPTV_APPLY_SETTINGS", payload });
    await refreshStatus();
  });

  document.getElementById("refreshBtn").addEventListener("click", async () => {
    await sendToActiveTab({ type: "GPTV_FORCE_REFRESH" });
    await refreshStatus();
  });

  document.getElementById("restoreBtn").addEventListener("click", async () => {
    await sendToActiveTab({ type: "GPTV_RESTORE_ALL" });
    await refreshStatus();
  });
}

init().catch((error) => {
  document.getElementById("status").textContent = `Erro ao iniciar popup: ${error.message}`;
});