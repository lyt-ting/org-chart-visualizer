🚀 組織圖生成器 | Org-Chart Visualizer 
這是一個基於 React 與 Tailwind CSS 開發的高互動性組織架構視覺化工具。專為處理複雜的公司層級、部門關係及人員配置而設計，具備強大的搜尋過濾與視圖切換功能。

✨ 核心功能亮點
1. 智慧型搜尋與導航 (Smart Navigation)
雙搜尋模式：

部門模式：支援搜尋部門名稱或代碼。

人員模式：精準定位人員，自動高亮所屬卡片並展開成員列表。

視圖聯動控制：

⬆️ 向上模式：保留目標至頂層的路徑，追溯隸屬關係。

⬇️ 向下模式：將目標設為根節點，專注查看下轄分支（v6.5 更新）。

↕️ 完整模式：顯示目標節點的上下完整脈絡。

2. 現代化 UI/UX 設計
Glassmorphism 風格：採用半透明科技藍配色，強化視覺層次感。

動態互動畫布：

支援 滑鼠滾輪縮放 (Zoom In/Out)。

支援 抓取平移 (Drag & Pan) 任意移動畫布。

一鍵 Reset 快速重置視角。

分支收摺：點擊 +/- 可動態展開或隱藏子部門，保持介面簡潔。

3. 多維度資料過濾
公司別篩選：支援多選公司別，即時動態生成對應組織樹。

深度顯示控制：可依據層級定義（如部、處、課）過濾顯示深度。

📊 資料輸入規範
系統透過解析 TSV (Tab-Separated Values) 格式運作，共分為四大區塊：

📁 1. 層級對照 (LEVELS)
定義數字等級與對應的職稱描述。

格式：Level [Tab] Description

🏢 2. 部門名稱 (GROUPSTEMP)
定義部門基本屬性與所屬公司。

格式：CPNYID [Tab] GroupType [Tab] GroupCode [Tab] GroupName

🔗 3. 部門關係 (RELATIONS)
建立父子部門的隸屬架構。

格式：ParentGroupCode [Tab] ChildGroupCode

👤 4. 人員主管 (USERS)
配置人員職位（1: 主管, 2: 副主管, 0: 一般成員）。

格式：Account [Tab] HECNAME [Tab] IsManager [Tab] GroupCode

🛠 技術棧與依賴
Framework: React 18

Styling: Tailwind CSS

Icons: Lucide React

Animations: Tailwind CSS Animate

Optimization: 使用 useMemo 處理大規模樹狀遞迴運算。

🚀 快速啟動
安裝必要套件：

Bash
npm install lucide-react tailwind-merge clsx
配置 Tailwind：
確保你的 tailwind.config.js 包含動畫與顏色擴充。

貼上代碼：
將 App.js 內容替換為本專案代碼，並切換至 Preview 模式即可查看預設的「航海王」範例資料。
