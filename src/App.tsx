import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Users, 
  Upload, 
  Search, 
  ZoomIn, 
  ZoomOut, 
  Maximize,
  UserCheck,
  Building2,
  UserPlus,
  ChevronDown,
  ChevronUp,
  Plus,
  Minus,
  Filter,
  Check,
  X,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  ArrowUpDown
} from 'lucide-react';

// --- 輔助函式：搜尋匹配判斷邏輯 ---
const computeSearchMatch = (node: any, searchQuery: string, searchMode: string) => {
  const q = searchQuery.trim().toLowerCase();
  if (!q) return { isTarget: false, hasTargetDescendant: false, isPersonMatch: null, isMemberTarget: false };

  if (searchMode === 'dept') {
    const isTarget = node.GroupCode.toLowerCase().includes(q) || node.GroupName.toLowerCase().includes(q);
    const checkChildren = (children: any[]): boolean => children.some(child => 
      (child.GroupCode.toLowerCase().includes(q) || child.GroupName.toLowerCase().includes(q)) || 
      checkChildren(child.children)
    );
    const hasTargetDescendant = checkChildren(node.children);
    return { isTarget, hasTargetDescendant };
  } else {
    const m1 = node.managers.find((m: any) => m.name.toLowerCase().includes(q) || m.account.toLowerCase().includes(q));
    const m2 = node.deputyManagers.find((m: any) => m.name.toLowerCase().includes(q) || m.account.toLowerCase().includes(q));
    const m3 = node.members.find((m: any) => m.name.toLowerCase().includes(q) || m.account.toLowerCase().includes(q));
    const isTarget = !!(m1 || m2 || m3);
    
    const checkChildrenForPerson = (children: any[]): boolean => children.some(child => 
      child.managers.some((m: any) => m.name.toLowerCase().includes(q) || m.account.toLowerCase().includes(q)) || 
      child.deputyManagers.some((m: any) => m.name.toLowerCase().includes(q) || m.account.toLowerCase().includes(q)) || 
      child.members.some((m: any) => m.name.toLowerCase().includes(q) || m.account.toLowerCase().includes(q)) || 
      checkChildrenForPerson(child.children)
    );
    const hasTargetDescendant = checkChildrenForPerson(node.children);
    
    return { 
      isTarget, 
      hasTargetDescendant,
      isPersonMatch: m1?.account || m2?.account || m3?.account, 
      isMemberTarget: !!m3 
    };
  }
};

// --- 輔助函式：提取所有符合條件的「向下」起始節點 ---
const getDownwardRoots = (nodes: any[], searchQuery: string, searchMode: string) => {
  let results: any[] = [];
  const findRecursive = (list: any[]) => {
    list.forEach(node => {
      const { isTarget } = computeSearchMatch(node, searchQuery, searchMode);
      if (isTarget) {
        results.push(node);
      } else {
        findRecursive(node.children);
      }
    });
  };
  findRecursive(nodes);
  return results;
};

// --- 組織圖節點組件 ---
const OrgNode = ({ 
  node, 
  levelMapping, 
  searchQuery, 
  searchMode, 
  searchViewMode,
  isAncestorTarget = false, 
  isFirst = true, 
  isLast = true, 
  isOnly = true 
}: any) => {
  const { isTarget, hasTargetDescendant, isPersonMatch, isMemberTarget } = useMemo(
    () => computeSearchMatch(node, searchQuery, searchMode), 
    [node, searchQuery, searchMode]
  );

  const [isExpanded, setIsExpanded] = useState(true);
  const [showMembers, setShowMembers] = useState(false);

  useEffect(() => {
    if (isMemberTarget && searchQuery) setShowMembers(true);
  }, [isMemberTarget, searchQuery]);

  const isVisible = useMemo(() => {
    if (!searchQuery) return true;
    if (searchMode === 'person') return isTarget || hasTargetDescendant;

    switch (searchViewMode) {
      case 'up': 
        return isTarget || hasTargetDescendant;
      case 'down': 
        return isTarget || isAncestorTarget || hasTargetDescendant;
      case 'both': 
        return isTarget || hasTargetDescendant || isAncestorTarget;
      default: 
        return true;
    }
  }, [searchQuery, searchMode, searchViewMode, isTarget, hasTargetDescendant, isAncestorTarget]);

  if (!isVisible) return null;

  let isHighlightedRed = isTarget;
  let cardBorderColor = isHighlightedRed ? "border-red-400 shadow-[0_0_20px_rgba(239,68,68,0.3)]" : "border-blue-100";
  let cardTopBorderColor = isHighlightedRed ? "border-t-red-600" : "border-t-blue-500";
  let cardBgColor = isHighlightedRed ? "bg-red-50" : "bg-white";

  const visibleChildren = node.children.filter((child: any) => {
    if (!searchQuery) return true;
    const childInfo = computeSearchMatch(child, searchQuery, searchMode);
    if (searchMode === 'person') return childInfo.isTarget || childInfo.hasTargetDescendant;
    
    switch (searchViewMode) {
      case 'up': return childInfo.isTarget || childInfo.hasTargetDescendant;
      case 'down': return isAncestorTarget || isTarget || childInfo.isTarget;
      case 'both': return childInfo.isTarget || childInfo.hasTargetDescendant || isAncestorTarget || isTarget;
      default: return true;
    }
  });

  return (
    <div className="flex flex-col items-center flex-1 transition-all duration-500">
      {!isOnly && (
        <div className="w-full flex">
          <div className={`flex-1 h-px ${isFirst ? '' : 'bg-blue-300'}`} />
          <div className={`flex-1 h-px ${isLast ? '' : 'bg-blue-300'}`} />
        </div>
      )}
      {!isFirst || !isLast || !isOnly ? (<div className="w-px h-10 bg-blue-300" />) : null}

      <div className="relative group mx-4 flex flex-col items-center">
        <div className={`w-80 ${cardBgColor} border ${cardBorderColor} rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border-t-8 ${cardTopBorderColor} pointer-events-auto`}>
          <div className="bg-black/5 px-4 py-3 flex justify-between items-center border-b border-black/5 text-left text-slate-800">
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className={`${isHighlightedRed ? 'bg-red-600' : 'bg-blue-600'} text-white text-[10px] px-1.5 py-0.5 rounded font-black uppercase shadow-sm`}>{node.CPNYID}</span>
                <span className="text-xs font-bold text-slate-500 font-mono bg-white/50 border px-1.5 rounded">{node.GroupCode}</span>
              </div>
              <span className={`text-xs ${isHighlightedRed ? 'text-red-700' : 'text-blue-600'} font-black mt-1 px-1.5 py-0.5 rounded-md inline-block w-fit`}>
                {levelMapping[node.GroupTypeNum] || `層級 ${node.GroupType}`}
              </span>
            </div>
            <Building2 size={18} className="text-slate-300" />
          </div>
          
          <div className="p-5 text-left text-slate-800">
            <h3 className={`font-black text-xl mb-4 leading-tight min-h-[3rem] flex items-center ${isHighlightedRed ? 'text-red-900' : ''}`}>{node.GroupName}</h3>
            <div className="space-y-4 font-sans">
              {node.managers.length > 0 && (
                <div className="text-left">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600 mb-1.5 uppercase tracking-wide"><UserCheck size={16} /> 主管</div>
                  <div className="flex flex-wrap gap-2">
                    {node.managers.map((m: any) => (
                      <span key={m.account} className={`${m.account === isPersonMatch ? 'bg-yellow-400 border-yellow-600 text-yellow-950 scale-110 font-black' : 'bg-blue-50 border-blue-200 text-blue-800 font-bold'} text-sm px-3 py-1 rounded-lg border shadow-sm transition-all duration-300`}>
                        {m.name} <span className="text-[10px] opacity-50 font-mono ml-1">({m.account})</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {node.deputyManagers.length > 0 && (
                <div className="text-left">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-orange-600 mb-1.5 uppercase tracking-wide"><UserPlus size={16} className="text-orange-500" /> 副主管</div>
                  <div className="flex flex-wrap gap-2">
                    {node.deputyManagers.map((dm: any) => (
                      <span key={dm.account} className={`${dm.account === isPersonMatch ? 'bg-yellow-400 border-yellow-600 text-yellow-950 scale-110 font-black' : 'bg-orange-50 border-orange-200 text-orange-800 font-bold'} text-sm px-3 py-1 rounded-lg border shadow-sm transition-all duration-300`}>
                        {dm.name} <span className="text-[10px] opacity-50 font-mono ml-1">({dm.account})</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {node.members.length > 0 && (
                <div className="border-t border-slate-100 pt-3">
                  <button onClick={() => setShowMembers(!showMembers)} className={`w-full flex items-center justify-between text-sm font-bold transition-colors ${isHighlightedRed ? 'bg-red-100/50 text-red-700' : 'bg-slate-50 text-slate-500'} hover:text-blue-600 p-2 rounded-lg`}>
                    <div className="flex items-center gap-2"><Users size={16} /><span>成員 ({node.members.length})</span></div>
                    {showMembers ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                  {showMembers && (
                    <div onMouseDown={(e) => e.stopPropagation()} className="scroll-container mt-3 flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1 animate-in fade-in duration-200 text-left p-1 cursor-default text-slate-600 font-sans">
                      {node.members.map((m: any) => (
                        <span key={m.account} className={`${m.account === isPersonMatch ? 'bg-yellow-400 border-yellow-600 text-yellow-950 scale-110 font-black' : 'bg-white border-slate-200 text-slate-600 font-bold'} text-xs px-2 py-1 rounded-md border shadow-sm transition-all duration-300`}>
                          {m.name} <span className="text-[9px] opacity-60 font-mono ml-0.5">({m.account})</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        {visibleChildren.length > 0 && (
          <div className="relative flex flex-col items-center">
            <div className="w-px h-10 bg-blue-300" />
            <button onClick={() => setIsExpanded(!isExpanded)} className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white border-2 ${isHighlightedRed ? 'border-red-400' : 'border-blue-400'} rounded-full flex items-center justify-center shadow-lg hover:bg-blue-50 transition-all z-10`}>
              {isExpanded ? <Minus size={16} className={`${isHighlightedRed ? 'text-red-600' : 'text-blue-600'} font-black`} /> : <Plus size={16} className={`${isHighlightedRed ? 'text-red-600' : 'text-blue-600'} font-black`} />}
            </button>
          </div>
        )}
      </div>
      {visibleChildren.length > 0 && isExpanded && (
        <div className="flex items-start animate-in fade-in zoom-in-95 duration-300">
          {visibleChildren.map((child: any, idx: number) => (
            <OrgNode 
              key={child.GroupCode} 
              node={child} 
              levelMapping={levelMapping} 
              searchQuery={searchQuery} 
              searchMode={searchMode} 
              searchViewMode={searchViewMode}
              isAncestorTarget={isAncestorTarget || isTarget} 
              isFirst={idx === 0} 
              isLast={idx === visibleChildren.length - 1} 
              isOnly={visibleChildren.length === 1} 
            />
          ))}
        </div>
      )}
    </div>
  );
};

const App = () => {
  // --- 初始虛擬資料 (航海王主題) ---
  const defaultLevels = `Level	Description
3	海賊王級
4	四皇級
5	王下七武海級
6	海軍元帥級
7	中心/艦隊級
8	協理/中將級
9	處/幹部級
10	部/隊長級
11	課/船員級
12	組/兵卒級
13	實習生級`;

  const defaultGroups = `CPNYID	GroupType	GroupCode	GroupName
SH	3	0000	大航海時代總署
SH	7	SUNNY	草帽海賊團：桑尼號
SH	9	CBT-01	戰鬥員幹部處
SH	10	SWD-02	劍士戰鬥部
SH	11	MED-03	船醫醫療課
NW	4	SHANK	新世界：紅髮海賊團
MA	6	HQ-01	海軍本部：馬林福特
MA	10	AD-02	大將直屬部隊
MA	13	RC-03	海軍新兵訓練營`;

  const defaultRelations = `ParentGroupCode	ChildGroupCode
0000	SUNNY
SUNNY	CBT-01
CBT-01	SWD-02
SUNNY	MED-03
0000	SHANK
0000	HQ-01
HQ-01	AD-02
HQ-01	RC-03`;

  const defaultUsers = `Account	HECNAME	IsManager	GroupCode
Luffy-01	蒙奇·D·魯夫	1	SUNNY
Zoro-02	羅羅亞·索隆	2	SUNNY
Sanji-03	賓什莫克·香吉士	1	CBT-01
Robin-04	妮可·羅賓	0	CBT-01
Zoro-02	羅羅亞·索隆	1	SWD-02
Chopper-1	多尼多尼·喬巴	1	MED-03
Red-01	香克斯	1	SHANK
Beck-01	貝克曼	2	SHANK
Akainu-01	赤犬 (薩卡斯基)	1	HQ-01
Kizaru-01	黃猿 (波爾薩利諾)	1	AD-02
Coby-99	克比	0	RC-03
Hel-99	貝魯梅柏	0	RC-03`;

  // --- State ---
  const [dataLevels, setDataLevels] = useState(defaultLevels);
  const [dataGroups, setDataGroups] = useState(defaultGroups);
  const [dataRelations, setDataRelations] = useState(defaultRelations);
  const [dataUsers, setDataUsers] = useState(defaultUsers);
  
  const [levelMapping, setLevelMapping] = useState<Record<number, string>>({});
  const [treeData, setTreeData] = useState<any[]>([]);
  
  const [zoom, setZoom] = useState(0.8);
  const [activeTab, setActiveTab] = useState('preview');
  const [filterCpny, setFilterCpny] = useState<string[]>([]); 
  const [filterLevel, setFilterLevel] = useState(13); 
  const [availableCompanies, setAvailableCompanies] = useState<string[]>([]);
  const [hasInitialized, setHasInitialized] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [searchMode, setSearchMode] = useState('dept'); 
  const [searchQuery, setSearchQuery] = useState('');
  const [searchViewMode, setSearchViewMode] = useState('up'); 
  
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsCpnyDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const [isCpnyDropdownOpen, setIsCpnyDropdownOpen] = useState(false);

  const parseTSV = (text: string) => {
    if (!text) return [];
    const lines = text.trim().split('\n');
    if (lines.length === 0) return [];
    const headers = lines[0].split(/\t|,/).map(h => h.trim());
    return lines.slice(1).map(line => {
      const values = line.split(/\t|,/).map(v => v.trim());
      const obj: any = {};
      headers.forEach((header, i) => {
        obj[header] = values[i] || '';
      });
      return obj;
    });
  };

  useEffect(() => {
    const generateTreeData = () => {
      try {
        const rawLevels = parseTSV(dataLevels);
        const rawGroups = parseTSV(dataGroups);
        const rawRelations = parseTSV(dataRelations);
        const rawUsers = parseTSV(dataUsers);

        const mapping: Record<number, string> = {};
        let maxLvlFound = 0;
        rawLevels.forEach(item => {
          let l = (item.Level || "").trim();
          let d = (item.Description || "").trim();
          if (l.includes(' ') && d === '') {
            const parts = l.split(/\s+/);
            l = parts[0];
            d = parts.slice(1).join(' ');
          }
          const lvlNum = parseInt(l);
          if (!isNaN(lvlNum)) {
            mapping[lvlNum] = d;
            if (lvlNum > maxLvlFound) maxLvlFound = lvlNum;
          }
        });
        setLevelMapping(mapping);

        const companies = [...new Set(rawGroups.map(g => g.CPNYID))].filter(Boolean).sort() as string[];
        setAvailableCompanies(companies);

        if (!hasInitialized) {
          setFilterCpny(companies);
          setFilterLevel(maxLvlFound);
          setHasInitialized(true);
        }

        const nodeMap: any = {};
        rawGroups.forEach(g => {
          const gType = parseInt(g.GroupType);
          const matchCpny = filterCpny.includes(g.CPNYID);
          const matchLevel = isNaN(gType) || gType <= filterLevel;

          if (matchCpny && matchLevel) {
            nodeMap[g.GroupCode] = {
              ...g,
              GroupTypeNum: gType,
              managers: [],
              deputyManagers: [],
              members: [],
              children: []
            };
          }
        });

        rawUsers.forEach(u => {
          if (nodeMap[u.GroupCode]) {
            const userObj = { account: u.Account, name: u.HECNAME || u.Account };
            if (u.IsManager === '1') nodeMap[u.GroupCode].managers.push(userObj);
            else if (u.IsManager === '2') nodeMap[u.GroupCode].deputyManagers.push(userObj);
            else nodeMap[u.GroupCode].members.push(userObj);
          }
        });

        const childCodes = new Set();
        rawRelations.forEach(r => {
          const parent = nodeMap[r.ParentGroupCode];
          const child = nodeMap[r.ChildGroupCode];
          if (parent && child) {
            parent.children.push(child);
            childCodes.add(r.ChildGroupCode);
          }
        });

        const roots = Object.values(nodeMap).filter((node: any) => !childCodes.has(node.GroupCode));
        setTreeData(roots);
      } catch (err) {
        console.error("生成樹狀圖失敗:", err);
      }
    };
    generateTreeData();
  }, [dataLevels, dataGroups, dataRelations, dataUsers, filterCpny, filterLevel, hasInitialized]);

  // --- 決定要顯示的根節點 ---
  const displayRoots = useMemo(() => {
    // 只有在 部門搜尋 且 往下保留 模式下，才將目標提升為根節點
    if (searchMode === 'dept' && searchQuery && searchViewMode === 'down') {
      return getDownwardRoots(treeData, searchQuery, searchMode);
    }
    return treeData;
  }, [treeData, searchQuery, searchMode, searchViewMode]);

  const handleMouseDown = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('select') || target.closest('textarea') || target.closest('input') || target.closest('.scroll-container')) return;
    setIsDragging(true);
    setStartPos({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setOffset({ x: e.clientX - startPos.x, y: e.clientY - startPos.y });
  };
  const handleMouseUp = () => setIsDragging(false);
  const resetViewport = () => { setZoom(0.8); setOffset({ x: 0, y: 0 }); };
  const handleWheel = (e: React.WheelEvent) => {
    if (activeTab !== 'preview') return;
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.05 : 0.05;
    setZoom(prev => Math.min(Math.max(prev + delta, 0.1), 3));
  };

  return (
    <div className="h-screen w-screen bg-slate-50 text-slate-900 font-sans select-none overflow-hidden flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between sticky top-0 z-50 shadow-sm gap-4 flex-shrink-0">
        <div className="flex items-center gap-3 text-left">
          <div className="bg-blue-600 p-2.5 rounded-xl shadow-blue-100 shadow-2xl"><Users className="text-white" size={28} /></div>
          <div>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight">組織圖生成器</h1>
            <p className="text-xs text-slate-400 font-bold italic tracking-wider uppercase font-mono">v6.5 Smart Downward View</p>
          </div>
        </div>

        {activeTab === 'preview' && (
          <div className="flex items-center gap-4">
            <div className="flex items-center bg-slate-100 rounded-2xl p-1.5 border border-slate-200 shadow-inner group transition-all">
              <div className="flex bg-white rounded-xl p-0.5 border border-slate-200">
                <button onClick={() => { setSearchMode('dept'); setSearchQuery(''); }} className={`px-3 py-1.5 text-[10px] font-black rounded-lg transition-all ${searchMode === 'dept' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>部門</button>
                <button onClick={() => { setSearchMode('person'); setSearchQuery(''); }} className={`px-3 py-1.5 text-[10px] font-black rounded-lg transition-all ${searchMode === 'person' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>人員</button>
              </div>
              
              <div className="relative ml-2 flex items-center">
                <Search size={14} className="absolute left-3 text-slate-400 pointer-events-none" />
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={searchMode === 'dept' ? "搜尋部門或代碼..." : "搜尋姓名或工號..."} className="bg-transparent text-xs font-bold pl-9 pr-8 py-2 w-56 outline-none text-slate-700 placeholder:text-slate-400 font-sans" />
                {searchQuery && <button onClick={() => setSearchQuery('')} className="absolute right-2 text-slate-400 hover:text-red-500"><X size={14} /></button>}
              </div>

              {searchMode === 'dept' && searchQuery && (
                <div className="flex ml-2 gap-0.5 bg-white/50 p-0.5 rounded-xl border border-slate-200">
                  <button onClick={() => setSearchViewMode('up')} className={`p-1.5 rounded-lg transition-all ${searchViewMode === 'up' ? 'bg-blue-500 text-white shadow-sm' : 'text-slate-400 hover:bg-slate-200'}`} title="保留往上路徑"><ArrowUp size={14} /></button>
                  <button onClick={() => setSearchViewMode('down')} className={`p-1.5 rounded-lg transition-all ${searchViewMode === 'down' ? 'bg-blue-500 text-white shadow-sm' : 'text-slate-400 hover:bg-slate-200'}`} title="保留往下分支"><ArrowDown size={14} /></button>
                  <button onClick={() => setSearchViewMode('both')} className={`p-1.5 rounded-lg transition-all ${searchViewMode === 'both' ? 'bg-blue-500 text-white shadow-sm' : 'text-slate-400 hover:bg-slate-200'}`} title="保留完整路徑"><ArrowUpDown size={14} /></button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-6 bg-white px-5 py-2 rounded-2xl border border-slate-200 shadow-sm">
              <div className="relative" ref={dropdownRef}>
                <div className="flex flex-col text-left font-sans">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-0.5">公司別篩選</span>
                  <button onClick={() => setIsCpnyDropdownOpen(!isCpnyDropdownOpen)} className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold hover:bg-slate-100 transition-all min-w-[160px] justify-between shadow-sm">
                    <div className="flex items-center gap-2 font-black font-sans text-slate-600"><Filter size={14} className="text-blue-500" /><span>{filterCpny.length === availableCompanies.length ? "全部公司" : filterCpny.length === 0 ? "未選擇" : `已選 ${filterCpny.length} 家`}</span></div>
                    <ChevronDown size={16} className={`text-slate-400 transition-transform ${isCpnyDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>
                </div>
                {isCpnyDropdownOpen && (
                  <div className="absolute top-full left-0 mt-3 w-64 bg-white border border-slate-200 rounded-2xl shadow-2xl z-[60] p-3 animate-in fade-in slide-in-from-top-2 duration-200 text-left font-sans">
                    <div className="flex items-center justify-between px-2 py-1 mb-2 border-b border-slate-50 font-black"><span className="text-xs font-black text-slate-400 uppercase">選擇公司別</span>
                      <div className="flex gap-3"><button onClick={() => setFilterCpny(availableCompanies)} className="text-xs text-blue-600 hover:underline font-bold">全選</button><button onClick={() => setFilterCpny([])} className="text-xs text-slate-400 hover:underline font-bold">清空</button></div>
                    </div>
                    <div className="max-h-64 overflow-y-auto space-y-1">
                      {availableCompanies.map(cp => (
                        <label key={cp} className="flex items-center gap-3 p-2.5 hover:bg-blue-50 rounded-xl cursor-pointer transition-colors group font-black">
                          <div className={`w-5 h-5 rounded-md flex items-center justify-center border-2 transition-all ${filterCpny.includes(cp) ? 'bg-blue-600 border-blue-600' : 'bg-white border-slate-300'}`}>{filterCpny.includes(cp) && <Check size={12} className="text-white font-black" />}</div>
                          <input type="checkbox" className="hidden" checked={filterCpny.includes(cp)} onChange={() => { if (filterCpny.includes(cp)) setFilterCpny(filterCpny.filter(x => x !== cp)); else setFilterCpny([...filterCpny, cp]); }} />
                          <span className={`text-sm ${filterCpny.includes(cp) ? 'text-blue-900' : 'text-slate-500'}`}>{cp} 組織</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="h-10 w-px bg-slate-200" />
              <div className="flex flex-col text-left font-sans"><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-0.5">層級顯示深度</span>
                <select value={filterLevel} onChange={(e) => setFilterLevel(parseInt(e.target.value))} className="bg-slate-50 border border-slate-200 rounded-xl text-sm px-4 py-2 outline-none focus:ring-4 focus:ring-blue-100 font-bold cursor-pointer hover:bg-slate-100 transition-all shadow-sm font-sans">
                  {Object.entries(levelMapping).sort(([a], [b]) => parseInt(a) - parseInt(b)).map(([val, label]) => (<option key={val} value={val}>{val}: {label}</option>))}
                </select>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center gap-3 font-bold text-sm">
          <button onClick={() => setActiveTab('input')} className={`flex items-center gap-2 px-6 py-2.5 rounded-xl transition-all ${activeTab === 'input' ? 'bg-blue-600 text-white shadow-xl shadow-blue-100 scale-105' : 'text-slate-600 hover:bg-slate-100'}`}><Upload size={18} /> 匯入資料</button>
          <button onClick={() => setActiveTab('preview')} className={`flex items-center gap-2 px-6 py-2.5 rounded-xl transition-all ${activeTab === 'preview' ? 'bg-blue-600 text-white shadow-xl shadow-blue-100 scale-105' : 'text-slate-600 hover:bg-slate-100'}`}><Maximize size={18} /> 預覽組織</button>
        </div>
      </header>

      <main className="flex-1 overflow-hidden relative font-sans">
        {activeTab === 'input' ? (
          <div className="p-6 h-full overflow-y-auto bg-white text-left font-bold text-slate-800">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-[1800px] mx-auto text-left font-sans">
              <div className="space-y-3"><label className="text-sm font-black text-slate-700 flex items-center gap-2"><div className="w-2 h-2 bg-emerald-500 rounded-full"/> 層級對照表 (LEVELS)</label>
                <textarea className="w-full h-[500px] p-4 text-xs font-mono bg-slate-50 border border-slate-200 rounded-2xl shadow-inner outline-none focus:ring-4 focus:ring-emerald-50 focus:border-emerald-200" value={dataLevels} onChange={(e) => setDataLevels(e.target.value)} />
              </div>
              <div className="space-y-3"><label className="text-sm font-black text-slate-700 flex items-center gap-2"><div className="w-2 h-2 bg-blue-500 rounded-full"/> 部門名稱 (GROUPSTEMP)</label>
                <textarea className="w-full h-[500px] p-4 text-xs font-mono bg-slate-50 border border-slate-200 rounded-2xl shadow-inner outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-200" value={dataGroups} onChange={(e) => setDataGroups(e.target.value)} />
              </div>
              <div className="space-y-3"><label className="text-sm font-black text-slate-700 flex items-center gap-2"><div className="w-2 h-2 bg-indigo-500 rounded-full"/> 部門關係 (RELATIONS)</label>
                <textarea className="w-full h-[500px] p-4 text-xs font-mono bg-slate-50 border border-slate-200 rounded-2xl shadow-inner outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-200" value={dataRelations} onChange={(e) => setDataRelations(e.target.value)} />
              </div>
              <div className="space-y-3"><label className="text-sm font-black text-slate-700 flex items-center gap-2"><div className="w-2 h-2 bg-purple-500 rounded-full"/> 人員主管 (USERS)</label>
                <textarea className="w-full h-[450px] p-5 text-sm font-mono bg-slate-50 border border-slate-200 rounded-2xl shadow-inner outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-200" value={dataUsers} onChange={(e) => setDataUsers(e.target.value)} />
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full w-full relative bg-slate-100 flex items-center justify-center overflow-hidden border-t border-slate-200 font-sans text-slate-800">
            <div className="absolute top-8 left-8 z-20 flex flex-col gap-2 pointer-events-auto items-center">
              <div className="flex flex-col gap-2 items-center">
                <button onClick={() => setZoom(prev => Math.min(prev + 0.1, 3))} className="w-10 h-10 flex items-center justify-center bg-white shadow-lg rounded-xl border border-slate-100 hover:bg-slate-50 transition-all hover:scale-110 active:scale-95"><ZoomIn size={20} className="text-slate-600" /></button>
                <button onClick={() => setZoom(prev => Math.max(prev - 0.1, 0.1))} className="w-10 h-10 flex items-center justify-center bg-white shadow-lg rounded-xl border border-slate-100 hover:bg-slate-50 transition-all hover:scale-110 active:scale-95"><ZoomOut size={20} className="text-slate-600" /></button>
                <button onClick={resetViewport} className="w-10 h-12 flex flex-col items-center justify-center bg-white shadow-lg rounded-xl border border-slate-100 hover:bg-slate-50 transition-all hover:scale-110 active:scale-95 font-black text-slate-600 tracking-tighter uppercase font-sans"><RotateCcw size={14} /><span className="text-[9px] mt-0.5">Reset</span></button>
              </div>
            </div>

            <div onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp} onWheel={handleWheel} className="w-full h-full relative overflow-hidden flex items-center justify-center select-none font-sans" style={{ cursor: isDragging ? 'grabbing' : 'grab' }}>
              <div style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`, transformOrigin: 'center center', transition: isDragging ? 'none' : 'transform 0.4s cubic-bezier(0.1, 0.9, 0.2, 1)' }} className="flex items-start justify-center p-8">
                {displayRoots.length > 0 ? (
                  <div className="flex flex-col items-center">
                    {displayRoots.map(root => (
                      <OrgNode 
                        key={root.GroupCode} 
                        node={root} 
                        levelMapping={levelMapping} 
                        searchQuery={searchQuery} 
                        searchMode={searchMode} 
                        searchViewMode={searchViewMode}
                        isAncestorTarget={false}
                        isFirst={true} 
                        isLast={true} 
                        isOnly={true} 
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-60 text-slate-400 w-[700px] mx-auto pointer-events-none font-bold font-sans text-left">
                    <Search size={64} className="mb-6 opacity-10" /><p className="font-black text-2xl text-slate-300">目前無可視數據</p><p className="text-sm font-bold text-slate-400 mt-2 italic font-sans">請確認是否已在「公司別篩選」中選擇公司，或檢查搜尋條件</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="py-4 bg-white border-t border-slate-100 text-center flex-shrink-0 font-sans">
        <div className="inline-flex items-center gap-4 px-8 py-1.5 bg-slate-50 rounded-full text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] border border-slate-200">
          Org-Chart Visualizer
        </div>
      </footer>
    </div>
  );
};

export default App;
