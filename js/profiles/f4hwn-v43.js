/**
 * F4HWN v4.3 固件配置文件 - 完整版
 * 基于：f4hwn.chirp.v4.3.py CHIRP 驱动
 * 内存布局与 CHIRP 完全一致
 * 
 * 内存映射：
 * 0x0000-0x0D60: 频道（214个频道，每个16字节）
 * 0x0D60-0x0E40: 频道属性（压缩扩展器，扫描列表）
 * 0x0E40-0x0E70: FM 频率
 * 0x0E70-0x0E80: 基础设置 1
 * 0x0E80-0x0E90: 屏幕/频道设置
 * 0x0E90-0x0EA0: 按键/蜂鸣设置
 * 0x0EA0-0x0EA8: 语音/信号电平
 * 0x0EA8-0x0EB0: 警报/尾声/发射设置
 * 0x0EB0-0x0ED0: 欢迎语行（32字节）
 * 0x0ED0-0x0F18: DTMF 设置
 * 0x0F18-0x0F20: 扫描列表设置
 * 0x0F40-0x0F48: 扩展设置
 * 0x0F50-0x1C00: 频道名称（200 x 16字节）
 * 0x1C00-0x1E00: DTMF 联系人（16 x 16字节）
 * 0x1E00-0x1FF0: 校准数据
 * 0x1FF0-0x1FF2: 构建选项
 * 0x1FF2-0x2000: F4HWN 扩展设置
 */

 export const F4HWN_V43_PROFILE = {
    name: "F4HWN v4.3 [K5(v3) / K1]",
    id: "f4hwn_v43",
    
    // 内存地址
    addresses: {
        settings_e70: 0x0E70,  // 主要设置
        settings_e80: 0x0E80,  // 屏幕/频道
        settings_e90: 0x0E90,  // 按键/蜂鸣
        settings_ea0: 0x0EA0,  // 语音/信号电平
        settings_ea8: 0x0EA8,  // 警报/尾声
        logo: 0x0EB0,          // 欢迎语行（32字节）
        settings_f40: 0x0F40,  // 扩展设置
        build_options: 0x1FF0, // 构建选项
        f4hwn_ext: 0x1FF2      // F4HWN 扩展设置
    },
    
    // F4HWN 专用列表（因为是分支，与 Joaquim 相同）
    lists: {
        OFF_ON: ["关闭", "开启"],
        MIC_GAIN: ["+1.1dB", "+4.0dB", "+8.0dB", "+12.0dB", "+15.1dB"],
        SET_LOW: ["< 20mW", "125mW", "250mW", "500mW", "1W", "2W", "5W"],
        SET_PTT: ["经典", "单键保持模式"],
        SET_TOT_EOT: ["关闭", "音频提示", "闪灯提示", "全部"],
        SET_LCK: ["按键", "按键+PTT"],
        SET_MET: ["紧凑", "经典"],
        SET_NFM: ["窄带", "更窄"],
        RXMODE: ["主信道收发", "双信道收发", "主信道发副信道收", "主信道发双信道收"],
        BAT_TXT: ["无", "电压", "百分比"],
        BAT_SAVE: ["关闭", "1:1", "1:2", "1:3", "1:4", "1:5"],
        CH_DISP: ["频率", "频道号", "名称", "名称+频率"],
        WELCOME: ["全部", "声音", "消息", "电压", "无"],
        TX_VFO: ["A", "B"],
        ROGER: ["关闭", "ROGER尾音","MOTO尾音","MDC1尾音","MDC2尾音"],
        RTE: ["关闭", "100ms", "200ms", "300ms", "400ms", "500ms", "600ms", "700ms", "800ms", "900ms", "1000ms"],
        BAT_TYPE: ["1600mAh K5", "2200mAh K5", "3500mAh K5", "1400mAh K1", "2500mAh K1"],
        BL_TX_RX: ["关闭", "发射", "接收", "发射/接收"],
        SQUELCH: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
        CONTRAST: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15"],
        BL_MIN: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"],
        BL_MAX: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]
    },
    
    // 生成背光时间列表
    generateBacklightList() {
        const list = ["关闭"];
        for (let s = 5; s <= 60; s += 5) list.push(`${s} 秒`);
        for (let m = 1; m <= 5; m++) {
            list.push(`${m} 分钟`);
            if (m < 5) for (let s = 5; s <= 55; s += 5) list.push(`${m} 分钟 : ${s} 秒`);
        }
        list.push("常亮");
        return list;
    },
    
    // 生成通话时间列表
    generateTalkTimeList() {
        const list = [];
        for (let i = 0; i < 5; i++) list.push("N/U");
        for (let m = 0; m <= 15; m++) {
            for (let s = 0; s < 60; s += 5) {
                if (m === 0 && s < 30) continue;
                list.push(`${m}分:${String(s).padStart(2, "0")}秒`);
            }
        }
        return list;
    },
    
    // 生成扫描恢复列表
    generateScanResumeList() {
        const list = ["停止"];
        for (let s = 0; s < 21; s++) {
            for (const ms of ["000ms", "250ms", "500ms", "750ms"]) {
                if (s === 0 && ms === "000ms") continue;
                if (s === 20 && ms !== "000ms") continue;
                list.push(`载波 ${String(s).padStart(2, "0")}秒:${ms}`);
            }
        }
        for (let t = 5; t <= 120; t += 5) {
            const m = Math.floor(t / 60);
            const s = t % 60;
            list.push(`超时 ${String(m).padStart(2, "0")}分:${String(s).padStart(2, "0")}秒`);
        }
        return list;
    },
    
    // 生成自动键盘锁列表
    generateAutoKeypadList() {
        const list = ["关闭"];
        for (let m = 0; m <= 10; m++) {
            for (const s of ["00秒", "15秒", "30秒", "45秒"]) {
                if (m === 0 && s === "00秒") continue;
                list.push(`${String(m).padStart(2, "0")}分:${s}`);
            }
        }
        return list;
    },
    
    // 生成关机定时器列表（使用正确的固件值：1, 3, 5...）
    generateOffTimerList() {
        const list = [];
        let val = 1; // 从 1 开始（关闭）
        
        // 添加“关闭”选项
        list.push({ value: val, text: "关闭" });
        val += 2;
        
        for (let h = 0; h < 2; h++) {
            for (let m = 1; m < 60; m++) {
                list.push({ value: val, text: `${h}时:${String(m).padStart(2, "0")}分` });
                val += 2;
            }
            if (h === 0) {
                list.push({ value: val, text: "1时:00分" });
                val += 2;
            }
        }
        list.push({ value: val, text: "2时:00分" });
        return list;
    },
    
    // 从多个 EEPROM 块读取设置
    readSettings(blocks) {
        const settings = {};
        
        // 块 0x0E70 (16字节)
        const e70 = blocks.e70;
        settings.call_channel = e70[0];
        settings.squelch = e70[1];
        settings.max_talk_time = e70[2];
        settings.key_lock = (e70[4] >> 0) & 0x01;
        settings.set_menu_lock = (e70[4] >> 1) & 0x01;
        settings.set_key = (e70[4] >> 2) & 0x0F;
        settings.mic_gain = e70[7];
        // 注意：backlight_max 在低四位，backlight_min 在高四位
        settings.backlight_max = e70[8] & 0x0F;
        settings.backlight_min = (e70[8] >> 4) & 0x0F;
        settings.channel_display_mode = e70[9];
        settings.crossband = e70[10];
        settings.battery_save = e70[11];
        settings.dual_watch = e70[12];
        settings.backlight_time = e70[13];
        settings.ste = e70[14] & 0x01;
        settings.set_nfm = (e70[14] >> 1) & 0x03;
        
        // 块 0x0E90 (16字节)
        const e90 = blocks.e90;
        settings.button_beep = e90[0] & 0x01;
        settings.keyM_longpress_action = (e90[0] >> 1) & 0x7F;
        settings.scan_resume_mode = e90[5];
        settings.auto_keypad_lock = e90[6];
        settings.power_on_dispmode = e90[7];
        
        // 块 0x0EA8 (8字节)
        const ea8 = blocks.ea8;
        settings.alarm_mode = ea8[0];
        settings.roger_beep = ea8[1];
        settings.rp_ste = ea8[2];
        settings.tx_vfo = ea8[3];
        settings.battery_type = ea8[4];

        if(settings.crossband == 0 && settings.dual_watch ==0){ 
               settings.rxmode = 0;}
        else if((settings.crossband == 0 && settings.dual_watch >= 1)){
                settings.rxmode = 1;}
        else if((settings.crossband >= 1 && settings.dual_watch == 0)){
                settings.rxmode = 2;}
        else if((settings.crossband >= 1 && settings.dual_watch >= 1)){
                settings.rxmode = 3;}

        //console.log(settings.crossband,settings.dual_watch,settings.tx_vfo);

        // 块 0x0F40 (8字节)
        const f40 = blocks.f40;
        if (f40 && f40.length >= 8) {
            settings.bl_tx_rx = (f40[7] >> 6) & 0x03;
            settings.am_fix = (f40[7] >> 5) & 0x01;
            settings.mic_bar = (f40[7] >> 4) & 0x01;
            settings.bat_text = (f40[7] >> 2) & 0x03;
        }
        
        // 块 0x1FF2 (F4HWN 扩展 - 8字节)
        const ff2 = blocks.ff2;
        if (ff2 && ff2.length >= 6) {
            settings.set_off_tmr = (ff2[2] >> 1 ) & 0x7F;
            settings.set_tmr = ff2[2] & 0x01;
            settings.set_gui = (ff2[3] >> 7) & 0x01;
            settings.set_met = (ff2[3] >> 6) & 0x01;
            settings.set_lck = (ff2[3] >> 5) & 0x01;
            settings.set_inv = (ff2[3] >> 4) & 0x01;
            settings.set_contrast = ff2[3]  & 0x0F;
            settings.set_eot = ff2[4] & 0x0F;
            settings.set_tot = (ff2[4] >> 4) & 0x0F;
            settings.set_pwr = (ff2[5] >> 4) & 0x0F;
            settings.set_ptt = ff2[5] & 0x0F;
        }
        //console.log(settings.set_off_tmr);
        // 欢迎语 (32字节)
        if (blocks.logo) {
            const decoder = new TextDecoder();
            settings.logo_line1 = decoder.decode(blocks.logo.slice(0, 16)).split("\x00")[0];
            settings.logo_line2 = decoder.decode(blocks.logo.slice(16, 32)).split("\x00")[0];
        }
        
        return settings;
    },
    
    // 将设置写入 EEPROM 块
    writeSettings(blocks, settings) {
        // 块 0x0E70
        const e70 = blocks.e70;
        e70[0] = settings.call_channel;
        e70[1] = settings.squelch;
        e70[2] = settings.max_talk_time;
        e70[4] = (e70[4] & 0xC0) | ((settings.set_key & 0x0F) << 2) | ((settings.set_menu_lock & 0x01) << 1) | (settings.key_lock & 0x01);
        e70[7] = settings.mic_gain;
        // 注意：backlight_max 在低四位，backlight_min 在高四位
        e70[8] = ((settings.backlight_min & 0x0F) << 4) | (settings.backlight_max & 0x0F);
        e70[9] = settings.channel_display_mode;
        
        //e70[10] = settings.crossband;
        if(settings.rxmode & 0x02 == 0){
          e70[10] = 0;}
        else{
            e70[10] = settings.tx_vfo + 1;}

        e70[10] = (settings.rxmode >> 1) & 0x01;
        e70[11] = settings.battery_save;

        //e70[12] = settings.dual_watch;
        if(settings.rxmode & 0x01 == 0){
            e70[12] = 0;}
          else{
              e70[12] = settings.tx_vfo + 1;}

        e70[13] = settings.backlight_time;
        e70[14] = ((settings.set_nfm & 0x03) << 1) | (settings.ste & 0x01);
        
        // 块 0x0E90
        const e90 = blocks.e90;
        e90[0] = ((settings.keyM_longpress_action & 0x7F) << 1) | (settings.button_beep & 0x01);
        e90[5] = settings.scan_resume_mode;
        e90[6] = settings.auto_keypad_lock;
        e90[7] = settings.power_on_dispmode;
        
        // 块 0x0EA8
        const ea8 = blocks.ea8;
        ea8[0] = settings.alarm_mode;
        ea8[1] = settings.roger_beep;
        ea8[2] = settings.rp_ste;
        ea8[3] = settings.tx_vfo;
        ea8[4] = settings.battery_type;
        
        // 块 0x0F40
        const f40 = blocks.f40;
        if (f40 && f40.length >= 8) {
            f40[7] = ((settings.bl_tx_rx & 0x03) << 6) | 
                     ((settings.am_fix & 0x01) << 5) |
                     ((settings.mic_bar & 0x01) << 4) |
                     ((settings.bat_text & 0x03) << 2);
        }
        
        // 块 0x1FF2 (F4HWN 扩展)
        const ff2 = blocks.ff2;
        if (ff2 && ff2.length >= 6) {
            ff2[2] = ((settings.set_off_tmr & 0x7F) << 1) | (settings.set_tmr & 0x01);
            ff2[3] = ((settings.set_gui & 0x01) << 7) |
                     ((settings.set_met & 0x01) << 6) |
                     ((settings.set_lck & 0x01) << 5) |
                     ((settings.set_inv & 0x01) << 4) |
                     (settings.set_contrast & 0x0F);
            ff2[4] = (settings.set_eot & 0x0F) | ((settings.set_tot & 0x0F) << 4);
            ff2[5] = ((settings.set_pwr & 0x0F) << 4) | (settings.set_ptt & 0x0F);
        }
        
        // 欢迎语
        if (blocks.logo && settings.logo_line1 !== undefined) {
            const encoder = new TextEncoder();
            const line1 = encoder.encode(settings.logo_line1.padEnd(16, "\x00").slice(0, 16));
            const line2 = encoder.encode(settings.logo_line2.padEnd(16, "\x00").slice(0, 16));
            blocks.logo.set(line1, 0);
            blocks.logo.set(line2, 16);
        }
        
        return blocks;
    },
    
    // 为设置表单生成 HTML - 改进的布局
    generateHTML() {
        return `
        <div class="settings-group">
            <h3>📺 显示设置</h3>
            <div class="settings-grid-2col">
                <div class="setting-row">
                    <label for="f4hwn_channel_display_mode">频道显示</label>
                    <select id="f4hwn_channel_display_mode"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_backlight_time">背光时间</label>
                    <select id="f4hwn_backlight_time"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_backlight_min">背光最小亮度</label>
                    <select id="f4hwn_backlight_min"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_backlight_max">背光最大亮度</label>
                    <select id="f4hwn_backlight_max"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_bl_tx_rx">背光点亮方式</label>
                    <select id="f4hwn_bl_tx_rx"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_bat_text">电池显示</label>
                    <select id="f4hwn_bat_text"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_mic_bar">麦克风电平显示条</label>
                    <select id="f4hwn_mic_bar"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_set_contrast">对比度 (SetCtr)</label>
                    <select id="f4hwn_set_contrast"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_set_inv">屏幕反显 (SetInv)</label>
                    <select id="f4hwn_set_inv"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_set_gui">界面风格 (SetGui)</label>
                    <select id="f4hwn_set_gui"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_set_met">场强表风格 (SetMet)</label>
                    <select id="f4hwn_set_met"></select>
                </div>
            </div>
        </div>
        
        <div class="settings-group">
            <h3>🔊 音频设置</h3>
            <div class="settings-grid-2col">
                <div class="setting-row">
                    <label for="f4hwn_mic_gain">麦克风增益</label>
                    <select id="f4hwn_mic_gain"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_button_beep">按键蜂鸣</label>
                    <select id="f4hwn_button_beep"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_ste">静噪尾音消除</label>
                    <select id="f4hwn_ste"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_rp_ste">中继尾音消除</label>
                    <select id="f4hwn_rp_ste"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_roger_beep">尾声提示音</label>
                    <select id="f4hwn_roger_beep"></select>
                </div>
            </div>
        </div>
        
        <div class="settings-group">
            <h3>📡 发射/接收设置</h3>
            <div class="settings-grid-2col">
                <div class="setting-row">
                    <label for="f4hwn_squelch">静噪等级</label>
                    <select id="f4hwn_squelch"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_rxmode">接收模式</label>
                    <select id="f4hwn_rxmode"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_max_talk_time">最大通话时间</label>
                    <select id="f4hwn_max_talk_time"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_tx_vfo">发射 VFO</label>
                    <select id="f4hwn_tx_vfo"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_set_pwr">功率 (SetPwr)</label>
                    <select id="f4hwn_set_pwr"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_set_ptt">PTT 模式 (SetPtt)</label>
                    <select id="f4hwn_set_ptt"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_set_nfm">窄带模式 (SetNfm)</label>
                    <select id="f4hwn_set_nfm"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_set_tot">发射超时警报 (SetTot)</label>
                    <select id="f4hwn_set_tot"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_set_eot">结束发射警报 (SetEot)</label>
                    <select id="f4hwn_set_eot"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_am_fix">AM 修复</label>
                    <select id="f4hwn_am_fix"></select>
                </div>
            </div>
        </div>
        
        <div class="settings-group">
            <h3>🔋 电源与电池</h3>
            <div class="settings-grid-2col">
                <div class="setting-row">
                    <label for="f4hwn_battery_save">电池省电</label>
                    <select id="f4hwn_battery_save"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_battery_type">电池类型</label>
                    <select id="f4hwn_battery_type"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_set_off_tmr">休眠模式 (SetOff)</label>
                    <select id="f4hwn_set_off_tmr"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_set_tmr">显示计时器 (SetTmr)</label>
                    <select id="f4hwn_set_tmr"></select>
                </div>
            </div>
        </div>
        
        <div class="settings-group">
            <h3>🔍 扫描与锁定</h3>
            <div class="settings-grid-2col">
                <div class="setting-row">
                    <label for="f4hwn_scan_resume_mode">扫描恢复模式</label>
                    <select id="f4hwn_scan_resume_mode"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_auto_keypad_lock">自动键盘锁</label>
                    <select id="f4hwn_auto_keypad_lock"></select>
                </div>
                <div class="setting-row">
                    <label for="f4hwn_set_lck">键盘锁模式 (SetLck)</label>
                    <select id="f4hwn_set_lck"></select>
                </div>
            </div>
        </div>
        
        <div class="settings-group">
            <h3>⚙️ 其他设置</h3>
            <div class="settings-grid-2col">
                <div class="setting-row">
                    <label for="f4hwn_power_on_dispmode">开机显示</label>
                    <select id="f4hwn_power_on_dispmode"></select>
                </div>
            </div>
        </div>
        
        <div class="settings-group">
            <h3>💬 欢迎信息</h3>
            <div class="settings-grid-2col">
                <div class="setting-row">
                    <label for="f4hwn_logo_line1">行 1 (最多 16 字符)</label>
                    <input type="text" id="f4hwn_logo_line1" maxlength="16" placeholder="输入第一行">
                </div>
                <div class="setting-row">
                    <label for="f4hwn_logo_line2">行 2 (最多 16 字符)</label>
                    <input type="text" id="f4hwn_logo_line2" maxlength="16" placeholder="输入第二行">
                </div>
            </div>
        </div>
        `;
    },
    
    // 初始化下拉菜单
    initDropdowns() {
        const fillSelect = (id, options) => {
            const select = document.getElementById(id);
            if (!select) return;
            select.innerHTML = options.map((v, i) => `<option value="${i}">${v}</option>`).join("");
        };
        
        fillSelect("f4hwn_mic_gain", this.lists.MIC_GAIN);
        fillSelect("f4hwn_squelch", this.lists.SQUELCH);
        fillSelect("f4hwn_channel_display_mode", this.lists.CH_DISP);
        fillSelect("f4hwn_rxmode", this.lists.RXMODE);
        fillSelect("f4hwn_battery_save", this.lists.BAT_SAVE);
        fillSelect("f4hwn_power_on_dispmode", this.lists.WELCOME);
        fillSelect("f4hwn_roger_beep", this.lists.ROGER);
        fillSelect("f4hwn_rp_ste", this.lists.RTE);
        fillSelect("f4hwn_tx_vfo", this.lists.TX_VFO);
        fillSelect("f4hwn_battery_type", this.lists.BAT_TYPE);
        fillSelect("f4hwn_bl_tx_rx", this.lists.BL_TX_RX);
        fillSelect("f4hwn_bat_text", this.lists.BAT_TXT);
        fillSelect("f4hwn_backlight_min", this.lists.BL_MIN);
        fillSelect("f4hwn_backlight_max", this.lists.BL_MAX);
        fillSelect("f4hwn_set_contrast", this.lists.CONTRAST);
        fillSelect("f4hwn_set_pwr", this.lists.SET_LOW);
        fillSelect("f4hwn_set_ptt", this.lists.SET_PTT);
        fillSelect("f4hwn_set_tot", this.lists.SET_TOT_EOT);
        fillSelect("f4hwn_set_eot", this.lists.SET_TOT_EOT);
        fillSelect("f4hwn_set_lck", this.lists.SET_LCK);
        fillSelect("f4hwn_set_gui", this.lists.SET_MET);
        fillSelect("f4hwn_set_met", this.lists.SET_MET);
        fillSelect("f4hwn_set_nfm", this.lists.SET_NFM);
        
        // 开/关选择（为了更好的用户体验，已从复选框转换）
        fillSelect("f4hwn_button_beep", this.lists.OFF_ON);
        fillSelect("f4hwn_ste", this.lists.OFF_ON);
        fillSelect("f4hwn_am_fix", this.lists.OFF_ON);
        fillSelect("f4hwn_mic_bar", this.lists.OFF_ON);
        fillSelect("f4hwn_set_inv", this.lists.OFF_ON);
        fillSelect("f4hwn_set_tmr", this.lists.OFF_ON);
        
        // 生成的列表
        fillSelect("f4hwn_backlight_time", this.generateBacklightList());
        fillSelect("f4hwn_max_talk_time", this.generateTalkTimeList());
        fillSelect("f4hwn_scan_resume_mode", this.generateScanResumeList());
        fillSelect("f4hwn_auto_keypad_lock", this.generateAutoKeypadList());
        // 使用正确的固件值初始化 set_off_tmr（1, 3, 5...）
        const offTimerSelect = document.getElementById("f4hwn_set_off_tmr");
        if (offTimerSelect) {
            const data = this.generateOffTimerList();
            offTimerSelect.innerHTML = data.map(item => 
                `<option value="${item.value}">${item.text}</option>`
            ).join("");
        }
    },
    
    // 从设置更新表单
    updateForm(settings) {
        for (const [name, value] of Object.entries(settings)) {
            const el = document.getElementById(`f4hwn_${name}`);
            if (!el) continue;
            
            // 特殊处理休眠时间
            if (name === "set_off_tmr") {
            // 固件值转显示值：固件值 * 2 + 1
            el.value = value * 2 + 1;
            continue;
            }

            if (el.type === "checkbox") {
                el.checked = !!value;
            } else if (el.tagName === "SELECT" || el.tagName === "INPUT") {
                el.value = value;
            }
        }
    },
    
    // 从表单获取设置
    getFormSettings() {
        const settings = {};
        const fields = [
            "call_channel", "squelch", "max_talk_time", "key_lock", "mic_gain",
            "backlight_min", "backlight_max", "channel_display_mode", "rxmode",
            "battery_save", "dual_watch", "backlight_time", "ste", "set_nfm",
            "button_beep", "scan_resume_mode", "auto_keypad_lock", "power_on_dispmode",
            "roger_beep", "rp_ste", "tx_vfo", "battery_type",
            "bl_tx_rx", "am_fix", "mic_bar", "bat_text",
            "set_off_tmr", "set_tmr", "set_gui", "set_met", "set_lck", "set_inv",
            "set_contrast", "set_tot", "set_eot", "set_pwr", "set_ptt",
            "logo_line1", "logo_line2"
        ];
        
        for (const name of fields) {
            const el = document.getElementById(`f4hwn_${name}`);
            if (!el) continue;
            
            if (el.type === "checkbox") {
                settings[name] = el.checked ? 1 : 0;
            } else if (el.type === "text") {
                settings[name] = el.value;
            } else {
                settings[name] = parseInt(el.value, 10) || 0;
            }
        }
        
        return settings;
    }
};