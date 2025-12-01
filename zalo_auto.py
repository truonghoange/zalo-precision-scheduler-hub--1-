import time
import datetime
import pyautogui
import pyperclip
import platform
import os
import gc
import sys

# --- CẤU HÌNH ---
TARGET_HOUR = 16
TARGET_MINUTE = 59
TARGET_SECOND = 59

# QUAN TRỌNG: Bạn muốn bắn sớm hơn bao nhiêu mili-giây để bù Ping mạng?
# Nếu mạng Ping 20ms, hãy điền 20000. Nếu muốn bắn đúng bon giờ hệ thống, để 0.
PRE_FIRE_MICROSECOND = 0 

TARGET_MICROSECOND = 0

MESSAGE = "Đặt được chưa"
ZALO_INPUT_X = 1098
ZALO_INPUT_Y = 1043

# --- HÀM SET ĐỘ ƯU TIÊN CPU LÊN MỨC CAO NHẤT ---
def set_realtime_priority():
    """Ép Windows cấp toàn bộ tài nguyên cho Script này"""
    try:
        sys.getwindowsversion()
    except AttributeError:
        # Không phải Windows thì bỏ qua
        return

    import ctypes
    import win32process # Cần cài pywin32, nhưng dùng ctypes cho gọn
    
    # Lấy Process ID hiện tại
    pid = os.getpid()
    handle = ctypes.windll.kernel32.OpenProcess(0x100000 | 0x200, False, pid) # PROCESS_ALL_ACCESS
    
    # Set Priority lên REALTIME (Mức 256) - Cao hơn cả chuột/phím
    # Lưu ý: Nếu máy yếu có thể bị đơ chuột 1 chút lúc chạy, nhưng cực mượt cho code.
    ctypes.windll.kernel32.SetPriorityClass(handle, 0x00000100) # REALTIME_PRIORITY_CLASS
    print(">>> ĐÃ KÍCH HOẠT CHẾ ĐỘ 'REALTIME PRIORITY' - MAX TỐC ĐỘ CPU <<<")

# --- HÀM CHUẨN BỊ ---
def prepare_message():
    print(">>> Đang nạp đạn...")
    pyautogui.click(ZALO_INPUT_X, ZALO_INPUT_Y)
    time.sleep(0.05)
    
    if platform.system() == 'Darwin': pyautogui.hotkey('command', 'a')
    else: pyautogui.hotkey('ctrl', 'a')
    
    pyautogui.press('backspace')
    pyperclip.copy(MESSAGE)
    
    if platform.system() == 'Darwin': pyautogui.hotkey('command', 'v')
    else: pyautogui.hotkey('ctrl', 'v')
    print(">>> Đã nạp xong! Chờ lệnh bắn...")

# --- HÀM MAIN ---
def start_scheduler():
    # 1. Kích hoạt ưu tiên hệ thống
    set_realtime_priority()

    now = datetime.datetime.now()
    target_time = now.replace(hour=TARGET_HOUR, minute=TARGET_MINUTE, second=TARGET_SECOND, microsecond=TARGET_MICROSECOND)
    
    # Trừ đi thời gian Pre-fire (Bù lag mạng)
    if PRE_FIRE_MICROSECOND > 0:
        target_time = target_time - datetime.timedelta(microseconds=PRE_FIRE_MICROSECOND)

    if target_time < now:
        target_time += datetime.timedelta(days=1)

    setup_time = target_time - datetime.timedelta(seconds=4)

    print(f"--- MỤC TIÊU GỐC: {TARGET_HOUR}:{TARGET_MINUTE}:{TARGET_SECOND}.{TARGET_MICROSECOND}")
    print(f"--- THỜI GIAN BẮN THỰC TẾ (Đã trừ Ping): {target_time}")
    print("LƯU Ý: Không chạm vào máy tính lúc này!")

    # Chờ đến lúc Setup
    while True:
        if datetime.datetime.now() >= setup_time:
            prepare_message()
            break
        time.sleep(0.1)

    # --- GIAI ĐOẠN FINAL SPIN (TỐI ƯU HÓA CỰC ĐẠI) ---
    
    # 2. Tắt bộ dọn rác của Python để tránh giật lag bất thình lình
    gc.disable()
    
    # 3. Tắt độ trễ của PyAutoGUI
    pyautogui.PAUSE = 0
    
    # Chuyển đổi target_time sang timestamp (số thực) để so sánh nhanh hơn object datetime
    target_timestamp = target_time.timestamp()
    
    # Vòng lặp Busy Wait siêu chặt
    while True:
        # Dùng time.time() nhanh hơn datetime.now() một chút
        if time.time() >= target_timestamp:
            pyautogui.press('enter') # BÙM
            
            # Ghi lại ngay lập tức để check log
            sent_at = datetime.datetime.now()
            print(f"-> ĐÃ BẮN LÚC: {sent_at}")
            
            # Tính độ lệch
            diff = (sent_at - target_time).total_seconds()
            print(f"-> ĐỘ TRỄ HỆ THỐNG: {diff:.6f} giây")
            break
            
    # Bật lại GC
    gc.enable()

if __name__ == "__main__":
    pyautogui.FAILSAFE = True 
    start_scheduler()