# AisGuard — CTbot-PA12CF Oil & Gas Pipeline In-Situ Inspection Robot

[![Live WebGL Demo](https://img.shields.io/badge/Live%20Demo-Cloudflare%20Workers-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://aisguard.zyx2it-7c8.workers.dev/)
[![Three.js WebGL](https://img.shields.io/badge/Three.js-PBR%20WebGL-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://aisguard.zyx2it-7c8.workers.dev/)
[![Bilingual UI](https://img.shields.io/badge/UI-EN%20%2F%20%E4%B8%AD%E6%96%87-38BDF8?style=for-the-badge)](https://aisguard.zyx2it-7c8.workers.dev/?lang=en)

**AisGuard** is an interactive 3D WebGL engineering showcase and mechanical design package for **CTbot-PA12CF** — a **521.2 g** chain-type magnetic wheeled robot equipped with a **multi-sensor Non-Destructive Testing (NDT) suite** (Visual + Ultrasonic Wall-Thickness + MFL Flux Leakage + MEMS `CH₄`/`H₂S` Gas Sniffer + IR Thermal + 6-DOF IMU) for in-situ inspection of integrated oil & gas pipeline–valve–vessel systems.

- **Live Interactive WebGL Demo**: **[https://aisguard.zyx2it-7c8.workers.dev/](https://aisguard.zyx2it-7c8.workers.dev/)** *(English default with one-click **EN / 中文** switcher in the top-right header)*
- **Direct Scene Deep-Links**:
  - [Active-Pitch Bolted Flange Climb + Gas Micro-Leak NDT](https://aisguard.zyx2it-7c8.workers.dev/?mode=ext_flange&cam=follow)
  - [Helical Yaw + 90° Exterior Pure-Pitch Elbow](https://aisguard.zyx2it-7c8.workers.dev/?mode=ext_elbow&cam=follow)
  - [Interior Cutaway Defect Scan + Critical UT/MFL Alarm](https://aisguard.zyx2it-7c8.workers.dev/?mode=int_straight&cam=follow)
  - [Full API 570 / ASME B31G Anomaly Report Table](https://aisguard.zyx2it-7c8.workers.dev/?mode=ext_flange&cam=macro&ndt=table)
  - [Chinese UI (`?lang=zh`)](https://aisguard.zyx2it-7c8.workers.dev/?lang=zh)

---

## 1. Real-Time WebGL Inspection Simulation

The WebGL simulator solves CTbot's **physically constrained 5-axle rigid-link kinematics** in real time:
- **Exact Rigid Chord Constraint**: Binary-search solver maintains exact `26.00 mm` axle-to-axle link lengths (`error < 0.001 mm`) across sharp 90° steel flange edges and elbows.
- **Non-Holonomic Differential Steering**: Zero artificial sideways "crab-walking" — helical climbing generates a true 3D path tangent and non-holonomic yaw angle (`β` up to `37.8°`) so wheels roll strictly along the helix.
- **Closed-Loop Active Head Pitching**: Rear 4 axles clamp magnetically onto the pipe while the front head unit pitches up (`+36.6°`) to clear vertical bolted flanges cleanly.
- **Pure-Pitch 90° Elbow Negotiation**: Rolls onto the `ρ = 90°` equatorial flank prior to horizontal elbows so the 90° bend lies 100% within CTbot's 1-DOF SGC pitch plane (`β = 0.0°`).
- **Dual-Pass Live 2-DOF Gimbal FPV**: Real onboard `PerspectiveCamera` with volumetric LED inspection beam locks onto interior weld spatter and corrosion cracks.
- **Live Multi-Sensor NDT Integrity Console**: Real-time 3-channel oscilloscope (`UT Wall Thickness`, `MFL ΔB`, `CH₄ Gas`), API 570 / ASME B31G derated MAOP calculation, auto-logged anomaly table, and one-click **CSV inspection report export**.

### Active Head Pitch-Up, Flange Climb & Fugitive Gas Leak Detection (`Curved-Body` + `LDAR`)
![Active Head Pitch-Up and Bolted Flange Climb](./docs/images/sim_flange_climb.png)

### Interior Stress-Corrosion Crack — Critical UT/MFL Alarm & Live FPV (`ASME B31G`)
![Interior Cutaway Defect Detection and Gimbal FPV](./docs/images/sim_interior_defect.png)

### Macro NDT Sensor Placement & Auto-Logged API 570 / ASME B31G Anomaly Table
![Macro NDT Sensors and Scientific Anomaly Report Table](./docs/images/sim_ndt_report_table.png)

### Differential Helical Climb (`Forward-Yaw`) & 90° Elbow Articulation (`Pure-Pitch`)
| Differential Helical Climb (`Forward-Yaw`, `β = 37.8°`) | 90° Outer-Flank Elbow (`Pure-Pitch`, `ρ = 90.0°`, `β = 0.0°`) |
| :---: | :---: |
| ![Differential Helical Climb](./docs/images/sim_helical_yaw.png) | ![90-Degree Pure-Pitch Elbow](./docs/images/sim_elbow_turn.png) |

---

## 2. 3D CAD Mechanical Architecture (Fusion 360)

- **Topology-Lightweighted PA12-CF Chassis**: Carbon-fiber nylon (`PA12-CF`) arch plates with 4 weight-relief pockets and open cooling-window dual-motor cradles reduce total robot mass to **488.2 g** with a low center of mass (`COM_Y = 21.15 mm`).
- **2-DOF Micro Worm-Gear Gimbal & Hemispherical Optical Dome**: Compact dual-worm pan/tilt turret (`Yaw ±85°`, `Pitch -25° to +55°`) enclosed in a crystal-clear **R15.3 mm hemispherical polycarbonate (PC) optical dome**, verified **33/33 collision-free** across the full workspace.
- **Synchronized Gear Chain (SGC) & N54 Magnetic Wheels**: 10× Ø25×9 mm N54 ring-magnet wheels with ferromagnetic soft-iron yokes (`~32 N` total adhesion), dual-row `m = 0.6` SGC spur gear trains, 4× Ø12 mm encoder gearmotors, and flexible FPC ribbon interconnect.

| Front Isometric CAD View (2-DOF Gimbal & Optical Dome) | Rear Isometric CAD View (Rear Camera Pod & Cable Gland) |
| :---: | :---: |
| ![Front Isometric CAD View](./docs/images/robot_cad_iso_front.png) | ![Rear Isometric CAD View](./docs/images/robot_cad_iso_rear.png) |

| Side Elevation (5-Axle SGC Chain & PA12-CF Arch Pockets) | Top View (Dual-Row SGC Trains & Central STM32 PCB) |
| :---: | :---: |
| ![Side Elevation CAD View](./docs/images/robot_cad_side.png) | ![Top CAD View](./docs/images/robot_cad_top.png) |

---

## 3. Static Stress FEA Validation

Finite element structural verification covering the **40 mm cantilever trench-crossing load**, **Ø3.0 mm AISI 304 wheel axle bending**, and **10 N localized pipe-wall bump impact on the 1.3 mm hemispherical PC optical dome** (all load cases achieve **Safety Factor > 15×**):

- **Torso Arch Link Plate (2D Plane-Stress CST FEM)**: Peak Von Mises `11.36 MPa`, max deflection `15.16 μm`.
- **Ø3.0 mm AISI 304 Wheel Axle (70-Elem Beam FEM)**: Peak bending stress `13.14 MPa`, min safety factor `15.60×`.
- **1.3 mm Hemispherical PC Optical Dome (Shell FEA)**: Peak impact stress `3.99 MPa` under 10 N wall bump, safety factor `15.53×` (**+130% stronger** than a flat-top box canopy via membrane dome action).

![Static Stress FEA Dashboard](./docs/images/fea_stress_dashboard.png)

---

## 4. Multi-Sensor NDT Suite & Technical Specifications

### Oil & Gas Pipeline NDT Sensor Payload (`+33 g` Added to 488.2 g Base Chassis)

| Inspection Dimension | Hardware Sensor & Placement | Measured Physical Quantities | Standards & Thresholds | Mass |
| :--- | :--- | :--- | :--- | :---: |
| **Wall Thickness (UT)** | 5 MHz Dry-Coupled Ultrasonic Probe (spring-loaded under Torso-1) | Remaining wall `t_rem` (mm), Wall loss `%`, Derated MAOP (MPa) | API 570 / ASME B31G (`t_nom 6.55 mm`, `t_min 4.50 mm`) | `18 g` |
| **Subsurface Defects (MFL)** | 4-Ch 3-Axis Hall Array PCB (under Torso-2, reuses existing **10× N54 magnetic wheels**) | Magnetic flux leakage `ΔB_r` (mT), pitting & axial cracks | ASME B31.8S (`> 2.2 mT` Advisory, `> 5.2 mT` Critical) | `5 g` |
| **Gas Leak Sniffer (LDAR)** | MEMS `CH₄` / `H₂S` Sensor Cap (Torso-1 front intake) | `CH₄` (`ppm` / `%LEL`), `H₂S` (`ppm`) at flange gaskets & valves | EPA Method 21 / LDAR (`> 500 ppm` Leak, `H₂S < 10 ppm`) | `4 g` |
| **Thermal & Geometry (IR/ToF)** | Co-mounted Micro IR Thermopile + ToF Laser (2-DOF Gimbal chin) | Pipe wall temp (`°C`, detects Joule-Thomson leak cooling), ovality | Process anomaly & thermal gradient monitoring | `5 g` |
| **Visual (VT) & Localization** | 2-DOF Gimbal 1080P Camera + Rear Cam + 4× Encoders + 6-DOF IMU | Axial Chainage (`m`), API 570 Clock Pos (`12:00–09:00`), FASM | Visual weld/corrosion confirmation & exact defect GPS/odometry | `Base + 1 g` |

### Core Robot Specifications

| Parameter | Specification |
| :--- | :--- |
| Overall Envelope | `131.0 × 70.2 × 53.6 mm` (rigid axle pitch `26.0 mm`) |
| Total Mass / Center of Mass | `521.2 g` (`488.2 g` PA12-CF base + `33 g` NDT suite) / `COM_Y = 21.15 mm` |
| Structural Materials | SLS/MJF `PA12-CF` Chassis + Optical Clear `PC` Shell & Hemispherical Dome |
| Magnetic Adhesion System | 10× Ø25×9 mm N54 Magnetic Wheels (`DT4C` Soft-Iron Yokes + NBR Tire), `~32 N` |
| Front Perception Module | 2-DOF Worm-Gear Micro Gimbal + 1080P Micro Camera + IR/ToF + 4× White LEDs |
| Locomotion Modes | `Forward` · `Curved-Body` (up to 40 mm step) · `Forward-Yaw` · `Pure-Pitch` |

---

## 5. Local Development & Cloudflare Deployment

### Run Locally
```bash
python3 -m http.server 8765
```
Open `http://127.0.0.1:8765` in any modern WebGL browser.

### Cloudflare Workers Static Assets (Zero-Build)
This repository ships with [`wrangler.jsonc`](./wrangler.jsonc) and [`.assetsignore`](./.assetsignore) pre-configured for Cloudflare Workers Static Assets (`npx wrangler deploy`), deployed live at **[https://aisguard.zyx2it-7c8.workers.dev/](https://aisguard.zyx2it-7c8.workers.dev/)**.
