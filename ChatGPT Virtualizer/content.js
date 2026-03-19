/**
 * ChatGPT DOM Virtualizer
 * Autor: Fábio S. Pedro
 * v0.5:
 * Estratégia segura baseada em CSS nativo do navegador.
 * Não usa placeholders, não colapsa nós, não remove elementos do DOM.
 */

(() => {
  "use strict";

  const DEFAULT_SETTINGS = {
    enabled: true,
    applyToCodeBlocks: true,
    applyToMessageRoots: true,
    debug: false
  };

  const BADGE_ID = "gptv-badge";
  const ROOT_SELECTOR = "[data-message-id]";
  const ROOT_CLASS = "gptv-cv-root";
  const CODE_CLASS = "gptv-cv-code";
  const APPLIED_ATTR = "data-gptv-optimized";

  const state = {
    settings: { ...DEFAULT_SETTINGS },
    observer: null,
    badgeEl: null,
    initialized: false,
    refreshTimer: null
  };

  /**
   * Escreve logs de debug.
   *
   * :param args: Argumentos para console.
   * :type args: any[]
   * :return: None
   * :rtype: void
   */
  function log(...args) {
    if (state.settings.debug) {
      console.log("[ChatGPT Virtualizer]", ...args);
    }
  }

  /**
   * Garante badge visual.
   *
   * :return: None
   * :rtype: void
   */
  function ensureBadge() {
    let badge = document.getElementById(BADGE_ID);

    if (!badge) {
      badge = document.createElement("div");
      badge.id = BADGE_ID;
      badge.className = "gptv-badge";
      document.documentElement.appendChild(badge);
    }

    state.badgeEl = badge;
  }

  /**
   * Atualiza badge.
   *
   * :param messageCount: Quantidade de mensagens otimizadas.
   * :type messageCount: number
   * :param codeCount: Quantidade de blocos de código otimizados.
   * :type codeCount: number
   * :param suffix: Texto adicional.
   * :type suffix: string
   * :return: None
   * :rtype: void
   */
  function updateBadge(messageCount, codeCount, suffix = "") {
    ensureBadge();
    const extra = suffix ? ` · ${suffix}` : "";
    state.badgeEl.textContent =
      `GPTV ${state.settings.enabled ? "ON" : "OFF"} · msgs ${messageCount} · code ${codeCount}${extra}`;
  }

  /**
   * Badge em modo desligado.
   *
   * :return: None
   * :rtype: void
   */
  function setBadgeOff() {
    ensureBadge();
    state.badgeEl.textContent = "GPTV OFF";
  }

  /**
   * Retorna nós root das mensagens.
   *
   * :return: Lista de roots.
   * :rtype: HTMLElement[]
   */
  function getMessageRoots() {
    return Array.from(document.querySelectorAll(ROOT_SELECTOR))
      .filter((el) => el instanceof HTMLElement);
  }

  /**
   * Aplica otimização no root da mensagem.
   *
   * :param root: Root da mensagem.
   * :type root: HTMLElement
   * :return: Se foi aplicado.
   * :rtype: boolean
   */
  function optimizeMessageRoot(root) {
    if (!(root instanceof HTMLElement)) {
      return false;
    }

    root.classList.add(ROOT_CLASS);
    root.setAttribute(APPLIED_ATTR, "1");
    return true;
  }

  /**
   * Procura blocos pesados dentro da mensagem.
   *
   * :param root: Root da mensagem.
   * :type root: HTMLElement
   * :return: Lista de blocos candidatos.
   * :rtype: HTMLElement[]
   */
  function findHeavyBlocks(root) {
    const selectors = [
      "pre",
      "code",
      ".prose",
      "[class*='markdown']",
      "[class*='whitespace-pre-wrap']"
    ];

    const result = new Set();

    for (const selector of selectors) {
      const found = root.querySelectorAll(selector);
      for (const node of found) {
        if (!(node instanceof HTMLElement)) {
          continue;
        }

        const textLength = (node.textContent || "").trim().length;
        const height = Math.max(
          Math.ceil(node.getBoundingClientRect().height || 0),
          Math.ceil(node.scrollHeight || 0),
          0
        );

        if (textLength >= 200 || height >= 180) {
          result.add(node);
        }
      }
    }

    return Array.from(result);
  }

  /**
   * Aplica otimização em bloco pesado.
   *
   * :param el: Elemento pesado.
   * :type el: HTMLElement
   * :return: Se foi aplicado.
   * :rtype: boolean
   */
  function optimizeHeavyBlock(el) {
    if (!(el instanceof HTMLElement)) {
      return false;
    }

    el.classList.add(CODE_CLASS);
    return true;
  }

  /**
   * Remove todas as classes da extensão.
   *
   * :return: None
   * :rtype: void
   */
  function restoreAll() {
    document.querySelectorAll(`.${ROOT_CLASS}`).forEach((el) => {
      if (el instanceof HTMLElement) {
        el.classList.remove(ROOT_CLASS);
        el.removeAttribute(APPLIED_ATTR);
      }
    });

    document.querySelectorAll(`.${CODE_CLASS}`).forEach((el) => {
      if (el instanceof HTMLElement) {
        el.classList.remove(CODE_CLASS);
      }
    });

    log("Todas as otimizações removidas.");
  }

  /**
   * Aplica otimização leve à conversa.
   *
   * :return: Resultado resumido.
   * :rtype: {{messages: number, codes: number}}
   */
  function applyOptimizations() {
    if (!state.settings.enabled) {
      restoreAll();
      setBadgeOff();
      return { messages: 0, codes: 0 };
    }

    const roots = getMessageRoots();
    let messageCount = 0;
    let codeCount = 0;

    for (const root of roots) {
      if (state.settings.applyToMessageRoots) {
        if (optimizeMessageRoot(root)) {
          messageCount += 1;
        }
      }

      if (state.settings.applyToCodeBlocks) {
        const heavyBlocks = findHeavyBlocks(root);
        for (const block of heavyBlocks) {
          if (optimizeHeavyBlock(block)) {
            codeCount += 1;
          }
        }
      }
    }

    updateBadge(messageCount, codeCount, "native");
    log(`Otimização aplicada: ${messageCount} mensagens, ${codeCount} blocos pesados.`);
    return { messages: messageCount, codes: codeCount };
  }

  /**
   * Agenda refresh com debounce.
   *
   * :return: None
   * :rtype: void
   */
  function scheduleRefresh() {
    clearTimeout(state.refreshTimer);
    state.refreshTimer = setTimeout(() => {
      applyOptimizations();
    }, 300);
  }

  /**
   * Inicia observer leve.
   *
   * :return: None
   * :rtype: void
   */
  function startObserver() {
    stopObserver();

    state.observer = new MutationObserver((mutations) => {
      const relevant = mutations.some((mutation) => {
        if (mutation.type !== "childList") {
          return false;
        }

        return mutation.addedNodes.length > 0 || mutation.removedNodes.length > 0;
      });

      if (relevant) {
        scheduleRefresh();
      }
    });

    state.observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  /**
   * Para observer.
   *
   * :return: None
   * :rtype: void
   */
  function stopObserver() {
    if (state.observer) {
      state.observer.disconnect();
      state.observer = null;
    }
  }

  /**
   * Aplica novas configurações.
   *
   * :param nextSettings: Configurações.
   * :type nextSettings: object
   * :return: None
   * :rtype: void
   */
  function applySettings(nextSettings) {
    state.settings = {
      ...DEFAULT_SETTINGS,
      ...state.settings,
      ...nextSettings
    };

    log("Config aplicada:", state.settings);

    if (!state.settings.enabled) {
      restoreAll();
      setBadgeOff();
      return;
    }

    applyOptimizations();
  }

  /**
   * Inicializa extensão.
   *
   * :return: None
   * :rtype: void
   */
  function init() {
    if (state.initialized) {
      return;
    }

    state.initialized = true;

    chrome.storage.sync.get(DEFAULT_SETTINGS, (stored) => {
      applySettings(stored);
      startObserver();
    });
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!message || typeof message !== "object") {
      return;
    }

    if (message.type === "GPTV_GET_STATUS") {
      const messageCount = document.querySelectorAll(`.${ROOT_CLASS}`).length;
      const codeCount = document.querySelectorAll(`.${CODE_CLASS}`).length;

      sendResponse({
        ok: true,
        enabled: state.settings.enabled,
        optimizedMessages: messageCount,
        optimizedBlocks: codeCount,
        settings: state.settings
      });
      return true;
    }

    if (message.type === "GPTV_APPLY_SETTINGS") {
      chrome.storage.sync.set(message.payload || {}, () => {
        applySettings(message.payload || {});
        sendResponse({ ok: true });
      });
      return true;
    }

    if (message.type === "GPTV_FORCE_REFRESH") {
      const result = applyOptimizations();
      sendResponse({ ok: true, ...result });
      return true;
    }

    if (message.type === "GPTV_RESTORE_ALL") {
      restoreAll();
      sendResponse({ ok: true });
      return true;
    }
  });

  window.addEventListener("beforeunload", () => {
    clearTimeout(state.refreshTimer);
    stopObserver();
  });

  init();
})();