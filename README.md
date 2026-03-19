### ChatGPT DOM Virtualizer versão 0.5.0

Extensão para Chrome que aplica otimizações CSS nativas (`content-visibility` e `contain`) em conversas longas do ChatGPT, reduzindo o custo de renderização sem desmontar o DOM.

Funciona em `chatgpt.com` e `chat.openai.com`.

---

#### 📥 Como instalar:
1. Extraia o ZIP (ou clone o repositório).
2. Abra o Chrome e na barra de URL digite: `chrome://extensions`.
3. Remova qualquer versão antiga desta extensão (se houver).
4. Ative o **Modo do desenvolvedor** (canto superior direito).
5. Clique em **Carregar sem compactação**.
6. Selecione a pasta desta extensão.
7. Abra uma nova aba e acesse o ChatGPT.

---

#### 🔧Configurações (popup):
| Opção | Descrição |
|---|---|
| Ativar modo leve | Liga/desliga toda a otimização |
| Aplicar nas mensagens | Aplica `content-visibility` nos balões de mensagem |
| Aplicar em markdown/código pesado | Aplica otimização nos blocos de código |
| Logs no console | Ativa logs de debug no console do navegador |

Após ajustar as opções, clique em **Salvar e aplicar**. Use **Aplicar agora** para reaplicar sem recarregar a página, e **Restaurar tudo** para remover todas as otimizações aplicadas.

---

#### 🎛️ Como funciona:
1. Não remove elementos do DOM, não usa placeholders e não colapsa nós.
2. Usa exclusivamente CSS nativo: `content-visibility: auto` e `contain: layout style paint`.
3. Um badge visual na página mostra quantas mensagens e blocos de código estão otimizados.
4. Um `MutationObserver` monitora novos elementos e aplica as otimizações automaticamente.

---

#### ⚙️ Permissões utilizadas:
- `storage` — para salvar as preferências do usuário.

---

## 👨‍💻 Autor

**Fábio S. Pedro**

---

### Obrigado por visitar! 😁👍
