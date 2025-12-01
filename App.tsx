import React, { useState, useEffect } from 'react';
import { 
  Terminal, 
  Clock as ClockIcon, 
  Zap, 
  Copy, 
  Crosshair, 
  Play, 
  AlertTriangle,
  Wand2,
  Globe,
  HelpCircle,
  FlaskConical
} from 'lucide-react';
import SystemClock from './components/SystemClock';
import { generatePythonScript } from './components/PythonGenerator';
import { ScriptConfig, Tab, Language } from './types';
import { refineMessage } from './services/geminiService';

const translations = {
  en: {
    title: "Zalo Precision Scheduler",
    configTitle: "Configuration Parameters",
    targetTimestamp: "Target Timestamp",
    coords: "Input Box Coordinates",
    howToFind: "How to find?",
    messageLabel: "Payload Message",
    aiRefine: "AI Refine",
    refining: "Refining...",
    clipboardMode: "Use Clipboard mode (Recommended for Vietnamese/Special Chars)",
    browserRestriction: "Browser Restriction",
    browserWarning: "Web browsers cannot directly control your mouse or keyboard due to security sandboxing. This app generates a secure, high-precision Python script for you to run locally.",
    download: "Download .py File",
    copy: "Copy Script",
    copied: "Copied!",
    tabScript: "scheduler.py",
    tabGuide: "User Guide",
    installGuide: "Installation & FAQ",
    step1Title: "1. Prerequisites",
    step1Desc: "Ensure Python is installed on your system.",
    step2Title: "2. Coordinate Calibration",
    step2Desc: "To ensure the message is typed in the correct box, you need the X/Y coordinates of the Zalo text input field. Run this python snippet to find your mouse position:",
    step3Title: "3. Running the Scheduler",
    step3Li1: "Copy the code from the scheduler.py tab.",
    step3Li2: "Save it as zalo_bot.py.",
    step3Li3: "Open Zalo and keep the chat window visible.",
    step3Li4: "Run the script:",
    step3Li5: "Important: Do not touch the mouse after starting the script.",
    step4Title: "4. How to Test Safely (Dry Run)",
    step4Desc: "Before the real event, perform a test run:",
    step4Li1: "Open 'Cloud of Me' (Truyền File) in Zalo (a private chat with yourself).",
    step4Li2: "Get the coordinates for this specific window using Step 2.",
    step4Li3: "Set the 'Target Timestamp' in this app to 2 minutes from NOW.",
    step4Li4: "Run the script and watch it send a test message to your Cloud.",
    faqTitle: "Frequently Asked Questions",
    faqTimeQ: "Where does the clock get its time?",
    faqTimeA: "The scheduler uses your computer's LOCAL SYSTEM TIME. For ms-level precision, please ensure your OS clock is synced with an Internet Time Server (NTP).",
    faqRefreshQ: "Why does the web clock skip numbers?",
    faqRefreshA: "Monitors refresh at 60Hz (once every ~16ms). The web clock may visually skip numbers, but the generated Python script runs at kernel level checking time millions of times per second. It will not miss the target.",
  },
  vi: {
    title: "Bộ Lên Lịch Zalo Chính Xác",
    configTitle: "Cấu Hình & Tham Số",
    targetTimestamp: "Thời Gian Gửi (Chính xác từng ms)",
    coords: "Tọa Độ Ô Nhập Tin Nhắn",
    howToFind: "Cách tìm tọa độ?",
    messageLabel: "Nội Dung Tin Nhắn",
    aiRefine: "AI Chỉnh Văn Phong",
    refining: "Đang xử lý...",
    clipboardMode: "Chế độ Clipboard (Bắt buộc cho Tiếng Việt có dấu)",
    browserRestriction: "Lưu ý Quan Trọng",
    browserWarning: "Trình duyệt web không thể tự điều khiển chuột của bạn do chính sách bảo mật. Ứng dụng này sẽ tạo ra một đoạn mã Python chính xác để bạn chạy trên máy tính của mình.",
    download: "Tải file .py",
    copy: "Sao chép mã",
    copied: "Đã chép!",
    tabScript: "Mã Python",
    tabGuide: "Hướng Dẫn & FAQ",
    installGuide: "Hướng Dẫn Cài Đặt",
    step1Title: "1. Chuẩn bị môi trường",
    step1Desc: "Máy tính cần cài đặt Python. Sau đó cài thư viện cần thiết bằng lệnh:",
    step2Title: "2. Lấy tọa độ ô chat Zalo",
    step2Desc: "Để tool click đúng vào ô nhập tin nhắn Zalo, bạn cần biết tọa độ X và Y trên màn hình. Chạy đoạn code nhỏ sau, di chuột vào ô chat Zalo và xem kết quả:",
    step3Title: "3. Chạy Tool Tự Động",
    step3Li1: "Sao chép toàn bộ code ở tab 'Mã Python'.",
    step3Li2: "Lưu thành file tên là zalo_bot.py.",
    step3Li3: "Mở Zalo PC và để cửa sổ chat hiển thị trên màn hình.",
    step3Li4: "Mở terminal/cmd và chạy lệnh:",
    step3Li5: "QUAN TRỌNG: Tuyệt đối không di chuột sau khi đã chạy lệnh.",
    step4Title: "4. Cách Test Thử (Quan Trọng)",
    step4Desc: "Trước khi gửi thật, hãy test thử quy trình:",
    step4Li1: "Mở 'Cloud của tôi' (Truyền File) trên Zalo. Đây là khung chat riêng tư, spam thoải mái.",
    step4Li2: "Dùng bước 2 để lấy tọa độ của ô nhập liệu này.",
    step4Li3: "Chỉnh 'Thời gian gửi' trong app này thành 2 phút nữa (tính từ bây giờ).",
    step4Li4: "Chạy script và quan sát nó tự động gửi tin vào Cloud của tôi.",
    faqTitle: "Câu Hỏi Thường Gặp",
    faqTimeQ: "Đồng hồ lấy giờ từ đâu?",
    faqTimeA: "Tool sử dụng GIỜ HỆ THỐNG MÁY TÍNH của bạn. Để đảm bảo gửi đúng giây/mili-giây, hãy vào Cài đặt ngày giờ của Windows và chọn 'Sync now' (Đồng bộ ngay).",
    faqRefreshQ: "Tại sao số giây trên web nhảy cóc?",
    faqRefreshA: "Do màn hình máy tính chỉ hiển thị được 60 khung hình/giây. Mắt bạn thấy số nhảy, nhưng Script Python chạy ngầm với tốc độ kiểm tra hàng triệu lần/giây nên vẫn đảm bảo chính xác tuyệt đối.",
  }
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.CONFIG);
  const [config, setConfig] = useState<ScriptConfig>({
    targetDate: new Date().toISOString().split('T')[0],
    targetTime: '12:00:00.000',
    message: 'MG01 lock C1Z3-15-18A',
    coordX: 500,
    coordY: 500,
    useClipboard: true,
    language: 'vi', // Default to Vietnamese for this user
  });
  
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  const t = translations[config.language];

  // Generate code whenever config changes
  useEffect(() => {
    setGeneratedCode(generatePythonScript(config));
  }, [config]);

  const toggleLanguage = () => {
    setConfig(prev => ({ ...prev, language: prev.language === 'en' ? 'vi' : 'en' }));
  };

  const handleAiRefine = async () => {
    setIsAiLoading(true);
    try {
      const refined = await refineMessage(config.message, 'promotional');
      setConfig(prev => ({ ...prev, message: refined }));
    } catch (e) {
      console.error(e);
    } finally {
      setIsAiLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedCode);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 selection:bg-green-500/30">
      
      {/* Header */}
      <header className="border-b border-neutral-800 bg-neutral-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-green-600 flex items-center justify-center">
              <Zap className="text-white w-5 h-5" />
            </div>
            <h1 className="font-bold text-lg tracking-tight text-white">Zalo<span className="text-green-500">Sync</span> Scheduler</h1>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={toggleLanguage}
              className="flex items-center gap-2 text-xs font-mono bg-neutral-800 hover:bg-neutral-700 px-3 py-1.5 rounded transition-colors text-neutral-300"
            >
              <Globe className="w-3 h-3" />
              {config.language === 'en' ? 'English' : 'Tiếng Việt'}
            </button>
            <div className="hidden md:flex items-center gap-1.5 text-xs font-mono text-neutral-500">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              <span>SYSTEM ONLINE</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Configuration */}
        <div className="lg:col-span-5 space-y-6">
          <SystemClock language={config.language} />

          <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
            <div className="border-b border-neutral-800 p-4 bg-neutral-900/50 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-green-500" />
              <h2 className="font-semibold text-sm text-neutral-300">{t.configTitle}</h2>
            </div>
            
            <div className="p-6 space-y-6">
              
              {/* Timing */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-2">
                  <ClockIcon className="w-3 h-3" /> {t.targetTimestamp}
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <input 
                      type="date" 
                      className="w-full bg-neutral-950 border border-neutral-800 rounded px-3 py-2 text-sm focus:border-green-500 focus:outline-none transition-colors font-mono"
                      value={config.targetDate}
                      onChange={(e) => setConfig({...config, targetDate: e.target.value})}
                    />
                  </div>
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="HH:MM:SS.mmm"
                      className="w-full bg-neutral-950 border border-neutral-800 rounded px-3 py-2 text-sm focus:border-green-500 focus:outline-none transition-colors font-mono"
                      value={config.targetTime}
                      onChange={(e) => setConfig({...config, targetTime: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              {/* Coordinates */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-2">
                    <Crosshair className="w-3 h-3" /> {t.coords}
                  </label>
                  <button onClick={() => setActiveTab(Tab.GUIDE)} className="text-[10px] text-green-600 hover:text-green-500 underline decoration-dotted underline-offset-2">
                    {t.howToFind}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative group">
                    <span className="absolute left-3 top-2 text-neutral-600 font-mono text-xs">X:</span>
                    <input 
                      type="number" 
                      className="w-full bg-neutral-950 border border-neutral-800 rounded pl-8 pr-3 py-2 text-sm focus:border-green-500 focus:outline-none transition-colors font-mono"
                      value={config.coordX}
                      onChange={(e) => setConfig({...config, coordX: parseInt(e.target.value) || 0})}
                    />
                  </div>
                  <div className="relative group">
                    <span className="absolute left-3 top-2 text-neutral-600 font-mono text-xs">Y:</span>
                    <input 
                      type="number" 
                      className="w-full bg-neutral-950 border border-neutral-800 rounded pl-8 pr-3 py-2 text-sm focus:border-green-500 focus:outline-none transition-colors font-mono"
                      value={config.coordY}
                      onChange={(e) => setConfig({...config, coordY: parseInt(e.target.value) || 0})}
                    />
                  </div>
                </div>
              </div>

              {/* Message */}
              <div className="space-y-3">
                 <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider">{t.messageLabel}</label>
                  <button 
                    onClick={handleAiRefine}
                    disabled={isAiLoading}
                    className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-1 rounded flex items-center gap-1 hover:bg-indigo-500/20 transition-all disabled:opacity-50"
                  >
                    <Wand2 className="w-3 h-3" />
                    {isAiLoading ? t.refining : t.aiRefine}
                  </button>
                </div>
                <textarea 
                  className="w-full h-32 bg-neutral-950 border border-neutral-800 rounded p-3 text-sm focus:border-green-500 focus:outline-none transition-colors font-mono resize-none leading-relaxed"
                  value={config.message}
                  onChange={(e) => setConfig({...config, message: e.target.value})}
                ></textarea>
                
                <div className="flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    id="clipboard" 
                    checked={config.useClipboard}
                    onChange={(e) => setConfig({...config, useClipboard: e.target.checked})}
                    className="rounded border-neutral-700 bg-neutral-900 text-green-500 focus:ring-green-500/20"
                  />
                  <label htmlFor="clipboard" className="text-xs text-neutral-400">{t.clipboardMode}</label>
                </div>
              </div>

            </div>
          </div>

          <div className="bg-yellow-900/10 border border-yellow-700/20 rounded-lg p-4 flex gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0" />
            <div className="text-xs text-yellow-600/80 leading-relaxed">
              <strong>{t.browserRestriction}:</strong> {t.browserWarning}
            </div>
          </div>
        </div>

        {/* Right Column: Code Preview */}
        <div className="lg:col-span-7 flex flex-col h-full min-h-[600px]">
          <div className="bg-[#1e1e1e] border border-neutral-800 rounded-xl overflow-hidden flex flex-col flex-grow shadow-2xl">
            {/* Toolbar */}
            <div className="bg-[#252526] px-4 py-2 border-b border-[#333] flex items-center justify-between">
              <div className="flex gap-4">
                <button 
                  onClick={() => setActiveTab(Tab.CONFIG)} 
                  className={`md:hidden text-xs px-3 py-1.5 rounded transition-colors ${activeTab === Tab.CONFIG ? 'bg-[#37373d] text-white' : 'text-neutral-400 hover:text-white'}`}
                >
                  Config
                </button>
                <button 
                  onClick={() => setActiveTab(Tab.PREVIEW)}
                  className={`text-xs px-3 py-1.5 rounded transition-colors ${activeTab === Tab.PREVIEW ? 'bg-[#37373d] text-white' : 'text-neutral-400 hover:text-white'}`}
                >
                  {t.tabScript}
                </button>
                <button 
                   onClick={() => setActiveTab(Tab.GUIDE)}
                   className={`text-xs px-3 py-1.5 rounded transition-colors ${activeTab === Tab.GUIDE ? 'bg-[#37373d] text-white' : 'text-neutral-400 hover:text-white'}`}
                >
                  {t.tabGuide}
                </button>
              </div>
              <button 
                onClick={copyToClipboard}
                className="flex items-center gap-2 text-xs text-neutral-400 hover:text-white transition-colors bg-white/5 px-3 py-1.5 rounded hover:bg-white/10"
              >
                {copySuccess ? <span className="text-green-500">{t.copied}</span> : <><Copy className="w-3 h-3" /> {t.copy}</>}
              </button>
            </div>

            {/* Content */}
            <div className="relative flex-grow overflow-hidden">
               {activeTab === Tab.PREVIEW && (
                 <pre className="absolute inset-0 p-6 overflow-auto text-sm font-mono leading-relaxed text-[#d4d4d4]">
                   <code>{generatedCode}</code>
                 </pre>
               )}
               {activeTab === Tab.GUIDE && (
                 <div className="absolute inset-0 p-8 overflow-auto text-neutral-300 space-y-8">
                    <div>
                      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                        <HelpCircle className="text-green-500 w-5 h-5"/>
                        {t.faqTitle}
                      </h3>
                      <div className="grid gap-4">
                        <div className="bg-neutral-800/50 p-4 rounded-lg border border-neutral-800">
                          <h4 className="text-sm font-bold text-white mb-2">{t.faqTimeQ}</h4>
                          <p className="text-sm text-neutral-400">{t.faqTimeA}</p>
                        </div>
                        <div className="bg-neutral-800/50 p-4 rounded-lg border border-neutral-800">
                          <h4 className="text-sm font-bold text-white mb-2">{t.faqRefreshQ}</h4>
                          <p className="text-sm text-neutral-400">{t.faqRefreshA}</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <h3 className="text-lg font-bold text-white">{t.installGuide}</h3>
                      
                      {/* Step 1 */}
                      <div>
                        <h4 className="text-sm font-semibold text-green-400 mb-2">{t.step1Title}</h4>
                        <p className="text-sm text-neutral-400 mb-3">{t.step1Desc}</p>
                        <div className="bg-black/30 p-3 rounded border border-neutral-800 font-mono text-xs select-all cursor-text text-neutral-300">
                          pip install pyautogui pyperclip
                        </div>
                      </div>

                      {/* Step 2 */}
                      <div>
                        <h4 className="text-sm font-semibold text-green-400 mb-2">{t.step2Title}</h4>
                        <p className="text-sm text-neutral-400 mb-3">
                          {t.step2Desc}
                        </p>
                        <div className="bg-black/30 p-3 rounded border border-neutral-800 font-mono text-xs mb-2 select-all cursor-text text-neutral-300">
                          import pyautogui<br/>
                          import time<br/>
                          try:<br/>
                          &nbsp;&nbsp;while True:<br/>
                          &nbsp;&nbsp;&nbsp;&nbsp;x, y = pyautogui.position()<br/>
                          &nbsp;&nbsp;&nbsp;&nbsp;print(f"X: {'{x}'}, Y: {'{y}'}", end="\r")<br/>
                          &nbsp;&nbsp;&nbsp;&nbsp;time.sleep(0.1)<br/>
                          except KeyboardInterrupt:<br/>
                          &nbsp;&nbsp;print("\nDone.")
                        </div>
                      </div>

                      {/* Step 3 */}
                      <div>
                         <h4 className="text-sm font-semibold text-green-400 mb-2">{t.step3Title}</h4>
                         <ul className="list-disc list-inside text-sm text-neutral-400 space-y-2">
                           <li>{t.step3Li1}</li>
                           <li>{t.step3Li2}</li>
                           <li>{t.step3Li3}</li>
                           <li className="flex flex-col gap-2 mt-1">
                             <span>{t.step3Li4}</span>
                             <span className="bg-black/30 px-2 py-1 rounded font-mono text-xs inline-block w-fit text-neutral-300">python zalo_bot.py</span>
                           </li>
                           <li className="text-yellow-500/90 font-medium pt-2">{t.step3Li5}</li>
                         </ul>
                      </div>

                       {/* Step 4: Test Run */}
                       <div className="bg-green-900/10 border border-green-500/20 p-4 rounded-lg">
                        <div className="flex items-center gap-2 mb-3">
                          <FlaskConical className="w-4 h-4 text-green-400" />
                          <h4 className="text-sm font-bold text-green-400">{t.step4Title}</h4>
                        </div>
                        <p className="text-sm text-neutral-400 mb-3">{t.step4Desc}</p>
                        <ul className="list-decimal list-inside text-sm text-neutral-300 space-y-2 marker:text-green-600">
                          <li>{t.step4Li1}</li>
                          <li>{t.step4Li2}</li>
                          <li>{t.step4Li3}</li>
                          <li>{t.step4Li4}</li>
                        </ul>
                      </div>
                    </div>
                 </div>
               )}
               {activeTab === Tab.CONFIG && (
                  <div className="md:hidden flex items-center justify-center h-full text-neutral-500 text-sm">
                    Switch to bigger screen or use form above
                  </div>
               )}
            </div>

            {/* Footer */}
            <div className="bg-[#007acc] text-white px-4 py-1 text-[10px] font-mono flex justify-between items-center">
              <div className="flex gap-4">
                <span>Python 3.9+</span>
                <span>UTF-8</span>
              </div>
              <div className="flex gap-2">
                 <span>Ln {generatedCode.split('\n').length}, Col 1</span>
              </div>
            </div>
          </div>
          
          <div className="mt-4 flex justify-end">
             <a 
               href={`data:text/x-python;charset=utf-8,${encodeURIComponent(generatedCode)}`} 
               download="zalo_scheduler.py"
               className="bg-green-600 hover:bg-green-500 text-white font-medium px-6 py-3 rounded-lg flex items-center gap-2 transition-all shadow-lg hover:shadow-green-500/20"
             >
               <Play className="w-4 h-4" /> {t.download}
             </a>
          </div>
        </div>

      </main>
    </div>
  );
};

export default App;