import time
import datetime
import pyautogui
import pyperclip
import platform
import os
import sys

# Tên file cấu hình
CONFIG_FILE = "config.txt"

def read_config():
    # Tạo file mẫu nếu chưa có
    if not os.path.exists(CONFIG_FILE):
        with open(CONFIG_FILE, "w", encoding="utf-8") as f:
            f.write("GIO=15\n")
            f.write("PHUT=59\n")
            f.write("GIAY=58\n")
            f.write("MILIGIAY=900000\n")
            f.write("TOADO_X=1000\n")
            f.write("TOADO_Y=500\n")
            f.write("NOIDUNG=MG01 lock C1Z3-15-11\n")
        print(f"--- Đã tạo file {CONFIG_FILE}. Hãy mở file này lên để chỉnh sửa! ---")
        input("Nhấn Enter để thoát...")
        sys.exit()

    # Đọc cấu hình
    config = {}
    with open(CONFIG_FILE, "r", encoding="utf-8") as f:
        for line in f:
            if "=" in line:
                key, value = line.strip().split("=", 1)
                config[key] = value
    return config

def main():
    print("--- TOOL LOCK ZALO PRO ---")
    print(f"Đang đọc cấu hình từ file {CONFIG_FILE}...")
    
    cfg = read_config()
    
    try:
        TARGET_HOUR = int(cfg["GIO"])
        TARGET_MINUTE = int(cfg["PHUT"])
        TARGET_SECOND = int(cfg["GIAY"])
        TARGET_MICROSECOND = int(cfg["MILIGIAY"])
        ZALO_X = int(cfg["TOADO_X"])
        ZALO_Y = int(cfg["TOADO_Y"])
        MESSAGE = cfg["NOIDUNG"]
    except:
        print("Lỗi đọc file config! Hãy kiểm tra lại số liệu.")
        input("Nhấn Enter để thoát...")
        sys.exit()

    # --- LOGIC CŨ ---
    now = datetime.datetime.now()
    target_time = now.replace(hour=TARGET_HOUR, minute=TARGET_MINUTE, second=TARGET_SECOND, microsecond=TARGET_MICROSECOND)
    if target_time < now:
        target_time += datetime.timedelta(days=1)
    
    setup_time = target_time - datetime.timedelta(seconds=5)

    print(f"Mục tiêu: {target_time.strftime('%H:%M:%S.%f')}")
    print(f"Nội dung: {MESSAGE}")
    print(f"Tọa độ: X={ZALO_X}, Y={ZALO_Y}")
    print("--------------------------------")
    print("Đang chạy... (Nhấn Ctrl+C cửa sổ này để hủy)")

    # Chờ Setup
    while datetime.datetime.now() < setup_time:
        time.sleep(0.1)
    
    # Setup
    print(">>> Đang chuẩn bị...")
    pyautogui.click(ZALO_X, ZALO_Y)
    time.sleep(0.1)
    if platform.system() == 'Darwin': pyautogui.hotkey('command', 'a')
    else: pyautogui.hotkey('ctrl', 'a')
    pyautogui.press('backspace')
    pyperclip.copy(MESSAGE)
    if platform.system() == 'Darwin': pyautogui.hotkey('command', 'v')
    else: pyautogui.hotkey('ctrl', 'v')
    
    print(">>> Đã nạp đạn! Chờ giờ G...")
    
    # Sniper Mode
    pyautogui.PAUSE = 0
    while True:
        now = datetime.datetime.now()
        remaining = (target_time - now).total_seconds()
        if remaining <= 0:
            pyautogui.press('enter')
            print(f"-> BÙM! {now}")
            break
        elif remaining > 0.5:
            time.sleep(0.1)

    input("Đã xong. Nhấn Enter để thoát.")

if __name__ == "__main__":
    pyautogui.FAILSAFE = True
    main()