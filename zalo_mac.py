import time
import datetime
import pyautogui
import pyperclip
import platform
import sys

# --- CẤU HÌNH (SẼ SỬA SAU) ---
TARGET_HOUR = 16
TARGET_MINUTE = 59
TARGET_SECOND = 59
TARGET_MICROSECOND = 0

# Điền tọa độ bạn lấy được ở Bước 3 vào đây
ZALO_X = 0 
ZALO_Y = 0

MESSAGE = "MG01 lock can"

def prepare_message():
    print(">>> Đang nạp đạn...")
    # Click vào tọa độ
    pyautogui.click(ZALO_X, ZALO_Y)
    time.sleep(0.1)
    
    # Xóa nội dung cũ (Command + A -> Backspace)
    pyautogui.hotkey('command', 'a')
    pyautogui.press('backspace')
    
    # Copy và Dán (Command + V)
    pyperclip.copy(MESSAGE)
    pyautogui.hotkey('command', 'v')
    print(">>> Đã nạp xong! Chờ lệnh bắn...")

def start_scheduler():
    print("--- TOOL ZALO CHO MACBOOK ---")
    now = datetime.datetime.now()
    target_time = now.replace(hour=TARGET_HOUR, minute=TARGET_MINUTE, second=TARGET_SECOND, microsecond=TARGET_MICROSECOND)
    
    if target_time < now:
        target_time += datetime.timedelta(days=1)

    setup_time = target_time - datetime.timedelta(seconds=5)
    
    print(f"Muc tieu: {target_time}")
    print("Luu y: Cap quyen Accessibility cho Terminal neu chuot khong di chuyen!")

    # Chờ đến giờ Setup
    while datetime.datetime.now() < setup_time:
        time.sleep(0.1)
        
    prepare_message()

    # Chế độ chờ bắn (Sniper Mode)
    pyautogui.PAUSE = 0
    target_timestamp = target_time.timestamp()
    
    while True:
        if time.time() >= target_timestamp:
            pyautogui.press('enter')
            print(f"-> BUM! {datetime.datetime.now()}")
            break

if __name__ == "__main__":
    pyautogui.FAILSAFE = True
    start_scheduler()