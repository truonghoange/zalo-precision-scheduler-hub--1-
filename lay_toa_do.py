import pyautogui
import time

print("--- TOOL LAY TOA DO CHO MAC ---")
print("Ban hay di chuot vao nut gui (hoac o chat) Zalo.")
print("Ban co 5 giay...")

time.sleep(5)

# Lay toa do
x, y = pyautogui.position()
print(f"Toa do hien tai: X={x}, Y={y}")
print("Hay ghi so nay vao file code chinh!")