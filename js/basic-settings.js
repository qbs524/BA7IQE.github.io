/**
 * 基础设置模块
 * 处理不同固件配置文件的读写设置
 */

 import {
    eepromInit,
    eepromRead,
    eepromWrite,
    eepromReboot,
  } from "./protocol.js";
  import { claim, release, getPort, subscribe } from "./serial-manager.js";
  import ProfileManager from "./profile-manager.js";
  
  // DOM元素
  const readSettingsBtn = document.getElementById("readSettingsBtn");
  const writeSettingsBtn = document.getElementById("writeSettingsBtn");
  const settingsStatus = document.getElementById("settingsStatus");
  const settingsFill = document.getElementById("settingsFill");
  const settingsPct = document.getElementById("settingsPct");
  const settingsModal = document.getElementById("settingsModal");
  const settingsModalTitle = document.getElementById("settingsModalTitle");
  const settingsModalMessage = document.getElementById("settingsModalMessage");
  const settingsModalFill = document.getElementById("settingsModalFill");
  const settingsModalPct = document.getElementById("settingsModalPct");
  const settingsPanel = document.getElementById("settingsPanel");
  const connectionDot = document.getElementById("settingsStatusDot");
  const connectionLabel = document.getElementById("settingsStatusLabel");
  const firmwareEl = document.getElementById("settingsFirmware");
  const firmwareProfile = document.getElementById("firmwareProfile");
  const profileSettingsContainer = document.getElementById("profileSettings");
  
  let canEdit = false;
  let isConnected = false;
  let isBusy = false;
  
  // 初始化配置文件管理器
  ProfileManager.init("profileSettings");
  
  // 填充配置文件选择器
  const populateProfileSelector = () => {
      if (!firmwareProfile) return;
      
      const profiles = ProfileManager.getProfileListForRadio('K5');
      firmwareProfile.innerHTML = profiles
          .map(p => `<option value="${p.id}">${p.name}</option>`)
          .join("");
      
      // 默认为 Joaquim (原始 UV-KX 固件)
      firmwareProfile.value = "f4hwn_v43";
      ProfileManager.switchProfile("f4hwn_v43");
  };
  
  populateProfileSelector();
  
  // 处理配置文件更改
  if (firmwareProfile) {
      firmwareProfile.addEventListener("change", () => {
          ProfileManager.switchProfile(firmwareProfile.value);
          setEditEnabled(false); // 在读取数据前禁用编辑
      });
  }
  
  const setStatus = (message, tone = "info") => {
      if (!settingsStatus) return;
      settingsStatus.textContent = message;
      settingsStatus.classList.toggle("status-error", tone === "error");
  };
  
  const setProgress = (value, visible = true) => {
      const pct = Math.max(0, Math.min(100, value));
      if (settingsFill) {
          const container = settingsFill.closest(".progress");
          if (container) container.classList.toggle("active", visible);
          settingsFill.style.width = `${pct}%`;
      }
      if (settingsPct) settingsPct.textContent = `${pct.toFixed(1)}%`;
      if (settingsModalFill) settingsModalFill.style.width = `${pct}%`;
      if (settingsModalPct) settingsModalPct.textContent = `${pct.toFixed(1)}%`;
  };
  
  const showModal = (title, message) => {
      if (settingsModalTitle) settingsModalTitle.textContent = title;
      if (settingsModalMessage) settingsModalMessage.textContent = message;
      if (settingsModal) {
          settingsModal.classList.add("active");
          settingsModal.setAttribute("aria-hidden", "false");
      }
      document.body.style.overflow = "hidden";
  };
  
  const hideModal = () => {
      if (settingsModal) {
          settingsModal.classList.remove("active");
          settingsModal.setAttribute("aria-hidden", "true");
      }
      document.body.style.overflow = "";
  };
  
  const updateActionState = () => {
      if (readSettingsBtn) readSettingsBtn.disabled = isBusy || !isConnected;
      if (writeSettingsBtn) writeSettingsBtn.disabled = isBusy || !isConnected || !canEdit;
  };
  
  const disableActions = (disabled) => {
      isBusy = disabled;
      updateActionState();
  };
  
  const setEditEnabled = (enabled) => {
      canEdit = enabled;
      updateActionState();
      if (writeSettingsBtn) {
          writeSettingsBtn.classList.toggle("is-disabled", !enabled || !isConnected);
      }
      
      // 启用/禁用配置文件设置中的所有表单控件
      if (profileSettingsContainer) {
          const controls = profileSettingsContainer.querySelectorAll("select, input");
          controls.forEach((control) => {
              control.disabled = !enabled || !isConnected;
          });
      }
      
      if (settingsPanel) {
          settingsPanel.classList.toggle("is-locked", !enabled || !isConnected);
      }
  };
  
  // 读取一段EEPROM内存
  const readRange = async (start, length) => {
      const buffer = new Uint8Array(length);
      for (let offset = 0; offset < length; offset += 0x80) {
          const size = Math.min(0x80, length - offset);
          const data = await eepromRead(getPort(), start + offset, size);
          buffer.set(data.slice(0, size), offset);
      }
      return buffer;
  };
  
  // 写入一段EEPROM内存
  const writeRange = async (start, data) => {
      for (let offset = 0; offset < data.length; offset += 0x40) {
          const chunk = data.slice(offset, offset + 0x40);
          await eepromWrite(getPort(), start + offset, chunk, chunk.length);
      }
  };
  
  // 根据当前配置文件读取设置
  const readSettings = async () => {
      if (!isConnected) {
          setStatus("请先在主页连接电台。", "error");
          return;
      }
      if (!claim("settings")) {
          setStatus("另一个工具正在使用串行连接。", "error");
          return;
      }
      
      const port = getPort();
      if (!port) {
          setStatus("无可用串行端口。", "error");
          release("settings");
          return;
      }
      
      const profileId = firmwareProfile ? firmwareProfile.value : "stock";
      const profile = ProfileManager.getProfile(profileId);
      
      if (!profile) {
          setStatus("未找到配置文件。", "error");
          release("settings");
          return;
      }
      
      disableActions(true);
      setEditEnabled(false);
      setProgress(0, true);
      setStatus("正在读取设置...");
      showModal("正在读取设置", "请保持电台连接。");
      
      try {
          await eepromInit(port);
          setProgress(10, true);
          
          const requiredBlocks = ProfileManager.getRequiredBlocks(profileId);
          const blocks = {};
          
          let blockCount = 0;
          const totalBlocks = Object.keys(requiredBlocks).length;
          
          for (const [name, info] of Object.entries(requiredBlocks)) {
              blocks[name] = await readRange(info.start, info.size);
              blockCount++;
              setProgress(10 + (blockCount / totalBlocks) * 70, true);
          }
          
          // 配置文件特定的读取
          let settings;
          if (profileId === "ijv") {
              // IJV有不同的结构
              settings = profile.readSettings(blocks.settings);
          } else {
              // Stock, F4HWN, Matoz 使用相似的块结构
              settings = profile.readSettings(blocks);
          }
          
          // 用设置更新表单
          profile.updateForm(settings);
          
          setProgress(100, true);
          setStatus("设置已加载。");
          setEditEnabled(true);
          
          setTimeout(() => {
              setProgress(0, false);
              hideModal();
          }, 800);
          
      } catch (error) {
          console.error("读取错误:", error);
          setStatus(`读取失败: ${error.message}`, "error");
          setProgress(0, false);
          setEditEnabled(false);
          hideModal();
      } finally {
          disableActions(false);
          release("settings");
      }
  };
  
  // 根据当前配置文件写入设置
  const writeSettings = async () => {
      if (!isConnected) {
          setStatus("请先在主页连接电台。", "error");
          return;
      }
      if (!claim("settings")) {
          setStatus("另一个工具正在使用串行连接。", "error");
          return;
      }
      if (!canEdit) {
          setStatus("在编辑前请先从电台读取。", "error");
          release("settings");
          return;
      }
      
      const port = getPort();
      if (!port) {
          setStatus("无可用串行端口。", "error");
          release("settings");
          return;
      }
      
      const profileId = firmwareProfile ? firmwareProfile.value : "stock";
      const profile = ProfileManager.getProfile(profileId);
      
      if (!profile) {
          setStatus("未找到配置文件。", "error");
          release("settings");
          return;
      }
      
      disableActions(true);
      setEditEnabled(false);
      setProgress(0, true);
      setStatus("正在写入设置...");
      showModal("正在写入设置", "请保持电台连接。");
      
      try {
          await eepromInit(port);
          setProgress(10, true);
          
          // 获取表单设置
          const formSettings = profile.getFormSettings();
          
          // 读取当前块以保留未更改的数据
          const requiredBlocks = ProfileManager.getRequiredBlocks(profileId);
          const blocks = {};
          
          let blockCount = 0;
          const totalBlocks = Object.keys(requiredBlocks).length;
          
          for (const [name, info] of Object.entries(requiredBlocks)) {
              blocks[name] = await readRange(info.start, info.size);
              blockCount++;
              setProgress(10 + (blockCount / totalBlocks) * 30, true);
          }
          
          // 将表单设置应用到块中
          if (profileId === "ijv") {
              profile.writeSettings(blocks.settings, formSettings);
          } else {
              profile.writeSettings(blocks, formSettings);
          }
          
          setProgress(50, true);
          
          // 写回块
          blockCount = 0;
          for (const [name, info] of Object.entries(requiredBlocks)) {
              await writeRange(info.start, blocks[name]);
              blockCount++;
              setProgress(50 + (blockCount / totalBlocks) * 40, true);
          }
          
          await eepromReboot(port);
          
          setProgress(100, true);
          setStatus("设置写入成功。");
          
          setTimeout(() => {
              setProgress(0, false);
              hideModal();
          }, 800);
          
      } catch (error) {
          console.error("写入错误:", error);
          setStatus(`写入失败: ${error.message}`, "error");
          setProgress(0, false);
          hideModal();
      } finally {
          disableActions(false);
          release("settings");
      }
  };
  
  // 事件监听器
  if (readSettingsBtn) readSettingsBtn.addEventListener("click", readSettings);
  if (writeSettingsBtn) writeSettingsBtn.addEventListener("click", writeSettings);
  
  // 订阅连接状态变化
  subscribe((state) => {
      isConnected = state.connected;
      if (connectionDot) {
          connectionDot.dataset.status = state.connected ? "connected" : "disconnected";
      }
      if (connectionLabel) {
          connectionLabel.textContent = state.connected ? "已连接" : "未连接";
      }
      if (firmwareEl) {
          firmwareEl.textContent = state.firmwareVersion || "-";
      }
      if (!state.connected) {
          setEditEnabled(false);
      }
      updateActionState();
  });
  
  // 初始状态
  setStatus("空闲。");
  setProgress(0, false);
  hideModal();
  setEditEnabled(false);