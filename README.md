# AxisGuard — CTbot-PA12CF 油气管道原位巡检机器人

基于链式磁轮机构（Chain-Type Magnetic Wheeled Robot, CTbot）设计的油气管道原位巡检系统，包含 **PA12-CF 拓扑减重 3D CAD 装配体（488.2 g）**、**静应力有限元 FEA 验证** 以及 **Three.js PBR 物理真实感 WebGL 巡检仿真演示**。

> **在线仿真特性**：严格遵循真实非完整约束（Non-holonomic）+ 26.00 mm 刚性链节距求解 + 首节主动俯仰抬头跨法兰 + 90° 弯头纯俯仰过弯 + 2-DOF 微型云台实时 FPV 画中画与缺陷锁定。

---

## 一、WebGL 实时巡检仿真演示截图

### 1. 主动抬头 + 贴壁跨越螺栓法兰（`Curved-Body`）
后 4 轴（8 只 N54 磁轮）磁吸锚定于钢管外壁，首节通过 SGC 差动耦合力矩主动俯仰抬头至 `+36.6°` 搭上 8 螺栓法兰上沿，其余各轴紧贴金属垂直端面与锐角棱边翻越，刚性轴距误差 `< 0.001 mm`。

![主动俯仰跨越螺栓法兰](./docs/images/sim_flange_climb.png)

### 2. 管内直行缺陷巡检 + 2-DOF 云台实时 FPV 锁定（`Forward`）
机器人沿剖视管道内底直行巡检，2-DOF 微型云台自动偏航/俯仰（`YAW -42.0° / PITCH +14.0°`）并开启 LED 补光光束锁定管壁焊渣与腐蚀裂纹，右上角实时回传机载光学视角（FPV）。

![管内直行与2-DOF云台FPV缺陷检测](./docs/images/sim_interior_defect.png)

### 3. 非完整差速偏航螺旋爬壁（`Forward-Yaw`）与 90° 弯头纯俯仰过弯（`Pure-Pitch`）
由于 4 个链节铰链仅具备 1-DOF 俯仰自由度，进入水平 90° 弯头前，机器人先通过左右轮排差速转向以真实偏航角 `β = 37.8°` 走 3D 螺旋线爬至外侧壁（`ρ = 90°`），随后以 `β = 0°` 纯俯仰模式零侧滑通过 90° 弯头。

| 差速偏航螺旋爬壁（`Forward-Yaw`, `β = 37.8°`） | 90° 弯头外侧壁纯俯仰过弯（`Pure-Pitch`, `ρ = 90.0°`） |
| :---: | :---: |
| ![差速偏航螺旋爬壁](./docs/images/sim_helical_yaw.png) | ![90度弯头纯俯仰过弯](./docs/images/sim_elbow_turn.png) |

---

## 二、机器人 3D CAD 多视角装配展示（Fusion 360）

- **结构轻量化**：躯干与驱动节采用 **PA12-CF 碳纤尼龙** 拓扑镂空拱板 + 冷却窗口机架，整机质量 **488.2 g**，重心高度仅 **21.15 mm**。
- **前端光学感知**：2-DOF 微型蜗轮蜗杆云台（Yaw ±85° / Pitch -25°~+55°）搭配 **R15.3 mm 真半球高透聚碳酸酯（PC）光学罩**，全工作空间 33/33 姿态零干涉。
- **传动与磁吸**：10× N54 强磁轮（25×9 mm，实测吸附力 ~32 N）+ 双排 `m=0.6` 同步齿轮链（SGC）+ 4× Φ12 mm 带磁编码器行星减速电机 + 柔性 FPC 排线。

| 前斜等轴测视图（2-DOF 云台 + 半球光学罩） | 后斜等轴测视图（尾部后视相机 + 脐带缆护套） |
| :---: | :---: |
| ![前斜等轴测CAD视图](./docs/images/robot_cad_iso_front.png) | ![后斜等轴测CAD视图](./docs/images/robot_cad_iso_rear.png) |

| 侧视图（5 轴磁轮、SGC 齿轮链与拓扑减重孔） | 俯视图（双排差速布局、STM32 主控板与云台机构） |
| :---: | :---: |
| ![侧视CAD视图](./docs/images/robot_cad_side.png) | ![俯视CAD视图](./docs/images/robot_cad_top.png) |

---

## 三、静应力有限元（FEA）结构校核

针对 **40 mm 悬臂跨沟工况**、**轮轴支反力** 及 **10 N 管壁磕碰冲击** 开展的静态应力分析结果如下（全部工况最小安全系数均 **> 15×**，远超工程安全标准）：

- **躯干拱板（2D CST 平面应力）**：峰值 Von Mises 应力 `11.36 MPa`，最大位移 `15.16 μm`
- **Φ3.0 mm AISI 304 轮轴（70 单元梁模型）**：峰值弯曲应力 `13.14 MPa`，最小安全系数 `15.60×`
- **1.3 mm 真半球 PC 光学罩（壳单元分析）**：10 N 局部点冲击峰值应力 `3.99 MPa`，安全系数 `15.53×`（较平顶方罩抗冲击强度提升 **+130%**）

![静应力FEA云图与安全系数面板](./docs/images/fea_stress_dashboard.png)

---

## 四、核心技术参数

| 参数项 | 规格数值 |
| :--- | :--- |
| 整机外包络尺寸 | `131.0 × 70.2 × 53.6 mm`（单节刚性轴距 `26.0 mm`） |
| 整机质量 / 重心高度 | `488.2 g` / `COM_Y = 21.15 mm` |
| 机身主体材料 | PA12-CF 碳纤尼龙（SLS/MJF）+ 透明光学 PC 外壳与半球罩 |
| 磁轮配置与吸附力 | 10× Ø25×9 mm N54 磁轮（DT4C 导磁轭片 + 丁腈橡胶胎），总吸附力 `~32 N` |
| 前端光学云台 | 2-DOF 微型蜗轮蜗杆云台 + 1080P 微型巡检相机 + 4× 白光 LED |
| 运动学模式 | `Forward` / `Curved-Body`（40 mm 级台阶主动抬头）/ `Forward-Yaw` / `Pure-Pitch` |

---

## 五、部署到 Cloudflare Pages 与本地运行

### Cloudflare Pages 静态部署（零构建步骤）
1. 登录 Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**，选择本仓库 `johnsonchen1997/axisguard`。
2. 构建配置：
   - **Production branch**: `main`
   - **Framework preset**: `None`
   - **Build command**: *(留空)*
   - **Build output directory**: `/`
3. 支持 URL 参数直达指定场景，例如：`/?mode=ext_flange&cam=follow`、`/?mode=int_straight&cam=macro`。

### 本地运行
```bash
python3 -m http.server 8765
```
浏览器打开 `http://127.0.0.1:8765` 即可交互体验。
