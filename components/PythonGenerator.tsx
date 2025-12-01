import { ScriptConfig } from '../types';

export const generatePythonScript = (config: ScriptConfig): string => {
  const { targetDate, targetTime, message, coordX, coordY, useClipboard, language } = config;
  
  // Clean inputs to prevent script injection (basic)
  const safeMessage = message.replace(/"/g, '\\"');
  const isVi = language === 'vi';

  const logs = {
    init: isVi ? "Zalo Scheduler Đã Khởi Tạo." : "Zalo Scheduler Initialized.",
    target: isVi ? "Thời Gian Mục Tiêu:" : "Target Time:",
    msg: isVi ? "Tin Nhắn:" : "Message:",
    coords: isVi ? "Tọa Độ:" : "Coordinates:",
    warning: isVi ? "CẢNH BÁO: Không di chuyển chuột khi đếm ngược bắt đầu." : "WARNING: Do not move mouse once countdown starts.",
    waiting: isVi ? "Đang đợi đồng bộ thời gian..." : "Waiting for sync...",
    success: isVi ? "Đã gửi tin nhắn thành công lúc" : "Message sent at",
    abort: isVi ? "Đã dừng bởi người dùng." : "Script stopped by user."
  };
  
  return `
import time
import datetime
import pyautogui
import sys
${useClipboard ? 'import pyperclip' : ''}

# CONFIGURATION
# ==========================================
# IMPORTANT: This script relies on YOUR COMPUTER'S SYSTEM CLOCK.
# Please ensure your OS time is synced with an Internet Time Server for millisecond precision.
# ==========================================
TARGET_STR = "${targetDate} ${targetTime}"  # Format: YYYY-MM-DD HH:MM:SS.mmm
MESSAGE = "${safeMessage}"
CLICK_X = ${coordX}
CLICK_Y = ${coordY}
# ==========================================

def high_precision_sleep_until(target_timestamp):
    """
    Sleeps until the target time with microsecond precision.
    Uses hybrid approach: sleep() for coarse wait, busy-wait for final approach.
    """
    target_dt = datetime.datetime.strptime(target_timestamp, "%Y-%m-%d %H:%M:%S.%f")
    
    while True:
        now = datetime.datetime.now()
        diff = (target_dt - now).total_seconds()
        
        # If we passed the time, break immediately
        if diff <= 0:
            return
        
        # If more than 20ms away, sleep a little
        if diff > 0.02:
            time.sleep(diff / 2)
        else:
            # Busy wait loop for final millisecond precision
            pass

def main():
    print(f"[*] ${logs.init}")
    print(f"[*] ${logs.target} {TARGET_STR}")
    print(f"[*] ${logs.msg} {MESSAGE}")
    print(f"[*] ${logs.coords} ({CLICK_X}, {CLICK_Y})")
    print("-" * 30)
    print("${logs.warning}")
    print("${logs.waiting}")

    # Wait until target time
    high_precision_sleep_until(TARGET_STR)

    # EXECUTION BLOCK - CRITICAL PATH
    # -------------------------------
    # 1. Focus Window
    pyautogui.click(CLICK_X, CLICK_Y)
    
    # 2. Input Message
    ${useClipboard 
      ? `pyperclip.copy(MESSAGE)
    pyautogui.hotkey('ctrl', 'v')  # Paste for better unicode support`
      : `pyautogui.write(MESSAGE, interval=0.01)`
    }

    # 3. Send
    pyautogui.press('enter')
    
    print(f"[SUCCESS] ${logs.success} {datetime.datetime.now()}")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print(f"\\n[ABORT] ${logs.abort}")
        sys.exit()
`;
};