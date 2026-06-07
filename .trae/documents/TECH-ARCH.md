## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层 (React + TypeScript)"
        A1["路由层 React Router"]
        A2["页面层 Pages"]
        A3["组件层 Components"]
        A4["状态层 Zustand Store"]
        A5["Hooks/Utils 工具层"]
    end
    
    subgraph "业务引擎层"
        B1["比赛模拟引擎 MatchEngine"]
        B2["球员评分引擎 PlayerRatingEngine"]
        B3["转会市场引擎 TransferEngine"]
        B4["联赛赛程引擎 LeagueEngine"]
        B5["设施建造引擎 FacilityEngine"]
    end
    
    subgraph "数据层"
        C1["类型定义 Types"]
        C2["Mock 初始数据"]
        C3["模拟数据生成器"]
    end
    
    subgraph "可视化层"
        D1["D3.js 图表 (雷达图/折线图)"]
        D2["SVG 足球场渲染"]
        D3["jsPDF 报告导出"]
    end
    
    A1 --> A2
    A2 --> A3
    A3 --> A4
    A4 --> B1 & B2 & B3 & B4 & B5
    B1 & B2 & B3 & B4 & B5 --> C1 & C2
    A2 --> D1 & D2 & D3
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript@5
- **构建工具**：Vite@5
- **样式方案**：Tailwind CSS@3 + CSS变量主题系统
- **状态管理**：Zustand@4（含 immer 中间件）
- **路由方案**：React Router DOM@6
- **图表可视化**：D3.js@7（雷达图、折线图、柱状图）
- **图标库**：Lucide React
- **PDF导出**：jsPDF + html2canvas
- **动画**：Framer Motion + CSS动画
- **数据**：前端Mock数据，模拟多人在线场景

## 3. 路由定义

| 路由 | 页面 | 用途 |
|------|------|------|
| / | Dashboard | 主控制台 |
| /club | ClubManagement | 俱乐部管理 |
| /squad | SquadManagement | 球员与阵容 |
| /squad/:playerId | PlayerDetail | 球员详情 |
| /matches | MatchCenter | 比赛中心大厅 |
| /matches/live | LiveMatch | 实时比赛观看 |
| /league | LeagueTable | 联赛积分榜 |
| /transfer | TransferMarket | 转会市场 |
| /facilities | FacilityCenter | 设施建设 |
| /reports | ReportCenter | 报告中心 |
| /rankings | Rankings | 全服排行榜 |

## 4. 数据模型

### 4.1 核心实体ER图

```mermaid
erDiagram
    CLUB ||--o{ PLAYER : "拥有"
    CLUB ||--o{ STAFF : "雇佣"
    CLUB ||--o{ FACILITY : "建造"
    CLUB ||--o{ TRANSFER : "参与"
    LEAGUE ||--o{ CLUB : "包含"
    LEAGUE ||--o{ MATCH : "安排"
    MATCH ||--o{ MATCH_EVENT : "产生"
    PLAYER ||--o{ PLAYER_STATS : "积累"
    PLAYER ||--o{ TRANSFER : "被转会"
    
    CLUB {
        string id PK
        string name
        string logo
        string stadium
        number funds
        number reputation
        number popularity
    }
    
    PLAYER {
        string id PK
        string clubId FK
        string name
        number age
        string position
        number shooting
        number passing
        number defending
        number stamina
        number level
        number exp
        number reputation
        number value
    }
    
    STAFF {
        string id PK
        string clubId FK
        string name
        string role
        number ability
    }
    
    FACILITY {
        string id PK
        string clubId FK
        string type
        number level
        number constructionProgress
    }
    
    MATCH {
        string id PK
        string leagueId FK
        string homeClubId FK
        string awayClubId FK
        number homeScore
        number awayScore
        number possessionHome
        string status
        string weather
    }
    
    MATCH_EVENT {
        string id PK
        string matchId FK
        number minute
        string type
        string description
    }
    
    LEAGUE {
        string id PK
        string name
        number season
        number currentRound
    }
    
    TRANSFER {
        string id PK
        string playerId FK
        string fromClubId FK
        string toClubId FK
        number price
        string status
    }
```

### 4.2 核心类型定义

```typescript
// 球员位置
type Position = 'GK' | 'CB' | 'LB' | 'RB' | 'CDM' | 'CM' | 'CAM' | 'LM' | 'RM' | 'ST' | 'CF' | 'LW' | 'RW';

// 四维技能
interface PlayerSkills {
  shooting: number;  // 射门 0-100
  passing: number;   // 传球 0-100
  defending: number; // 防守 0-100
  stamina: number;   // 体能 0-100
}

// 球员
interface Player {
  id: string;
  clubId: string;
  name: string;
  age: number;
  position: Position;
  skills: PlayerSkills;
  level: number;
  exp: number;
  reputation: number;
  value: number;      // 身价(万欧元)
  form: number;       // 状态 -5~+5
  morale: number;     // 士气 0-100
  injuryStatus: 'fit' | 'minor' | 'major' | 'out';
}

// 俱乐部人员
type StaffRole = 'president' | 'manager' | 'headCoach' | 'assistantCoach' | 'physio' | 'scout';

interface Staff {
  id: string;
  clubId: string;
  name: string;
  role: StaffRole;
  ability: number;
}

// 设施类型
type FacilityType = 'stadium' | 'trainingGround' | 'youthAcademy';

interface Facility {
  id: string;
  clubId: string;
  type: FacilityType;
  level: number;          // 1-10
  name: string;
  capacity?: number;      // 球场容量
  constructionProgress: number; // 0-100, 100表示建造完成
  upgradeQueue?: {
    targetLevel: number;
    cost: number;
    boardApproved: boolean;
    daysRemaining: number;
  };
}

// 俱乐部
interface Club {
  id: string;
  name: string;
  logo: string;
  stadiumName: string;
  primaryColor: string;
  secondaryColor: string;
  funds: number;          // 可用资金(万欧元)
  totalAssets: number;    // 总资产
  reputation: number;     // 声望 0-100
  popularity: number;     // 人气
  fans: number;           // 球迷数
  youthOutput: number;    // 青训产出评分
  boardSatisfaction: number; // 董事会满意度 0-100
}

// 比赛事件
type MatchEventType = 'goal' | 'yellowCard' | 'redCard' | 'injury' | 'substitution' | 'weather' | 'controversy' | 'foul';

interface MatchEvent {
  id: string;
  matchId: string;
  minute: number;
  type: MatchEventType;
  clubId?: string;
  playerId?: string;
  description: string;
  impact?: number; // 对结果的影响程度
}

// 比赛
type MatchStatus = 'scheduled' | 'live' | 'finished';
type Weather = 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'snowy';

interface Match {
  id: string;
  leagueId: string;
  round: number;
  homeClubId: string;
  awayClubId: string;
  homeScore: number;
  awayScore: number;
  possessionHome: number; // 主队控球率 %
  possessionAway: number;
  foulsHome: number;
  foulsAway: number;
  yellowHome: number;
  yellowAway: number;
  redHome: number;
  redAway: number;
  shotsHome: number;
  shotsAway: number;
  status: MatchStatus;
  minute: number;        // 当前分钟 0-90+
  weather: Weather;
  events: MatchEvent[];
  createdAt: number;
}

// 联赛积分条目
interface LeagueStanding {
  clubId: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
}

interface League {
  id: string;
  name: string;
  season: string;
  currentRound: number;
  totalRounds: number;
  clubs: string[];       // clubId列表
  standings: LeagueStanding[];
  fixtures: Match[];
}

// 转会记录
type TransferStatus = 'listed' | 'negotiating' | 'completed' | 'cancelled';

interface TransferListing {
  id: string;
  playerId: string;
  sellerClubId: string;
  askingPrice: number;
  suggestedPriceMin: number;
  suggestedPriceMax: number;
  listedAt: number;
  status: TransferStatus;
  bids: Array<{
    bidderClubId: string;
    amount: number;
    timestamp: number;
  }>;
}

// 每周报告
interface WeeklyReport {
  week: number;
  clubId: string;
  radarData: PlayerSkills;  // 球队平均技能雷达图
  pointsHistory: number[];  // 积分走势
  finances: {
    income: number;
    expenses: number;
    netProfit: number;
    breakdown: {
      ticketSales: number;
      sponsorship: number;
      merchandise: number;
      transferIncome: number;
      playerWages: number;
      facilityCosts: number;
      transferExpense: number;
    };
  };
  topPerformers: Array<{
    playerId: string;
    rating: number;
  }>;
}
```

## 5. 引擎设计

### 5.1 比赛模拟引擎
- 输入：双方俱乐部球员能力、阵型、天气、主客场
- 输出：90分钟比赛事件流、最终比分、统计数据
- 核心算法：基于泊松分布的进球概率模型 + 马尔可夫链状态转移
- 事件触发：每分钟随机抽样，根据双方实力差加权

### 5.2 球员评分引擎
- 整体评分 = 0.3*射门 + 0.25*传球 + 0.25*防守 + 0.2*体能
- 按位置加权：前锋加权射门，后卫加权防守
- 球队实力 = Σ(首发11人评分) * 教练加成 * 士气系数

### 5.3 转会市场引擎
- 建议价格 = 基础身价 * 年龄系数 * 状态系数 * 供需系数
- 7天均价滑动窗口计算参考区间
- 转会风暴：高价成交触发全服球员身价波动 ±15%

### 5.4 并发模拟
- Web Worker 隔离每场比赛计算
- requestAnimationFrame 驱动比赛时钟
- 事件节流：最多60fps更新UI
