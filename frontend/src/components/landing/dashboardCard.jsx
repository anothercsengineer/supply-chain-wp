import React, { useState, useRef, useEffect } from 'react';
import { motion, useScroll, useTransform, useSpring, useInView } from 'motion/react';
import CountUp from './primitives/countUp';

export default function DashboardCard({ mobile = false }) {
  const [activeTab, setActiveTab] = useState('YTD');
  const [activePointIndex, setActivePointIndex] = useState(6); // Default on Jul checkpoint (18 Jun WhatsApp reconciliation)
  const [barIntroDone, setBarIntroDone] = useState(false);
  const chartRef = useRef(null);
  const barRef = useRef(null);
  const isChartInView = useInView(chartRef, { once: true, amount: 0.25 });
  const isBarInView = useInView(barRef, { once: true, amount: 0.5 });

  useEffect(() => {
    if (!isBarInView) return;
    const timer = setTimeout(() => setBarIntroDone(true), 1000);
    return () => clearTimeout(timer);
  }, [isBarInView]);

  // flatten 3d tilt on scroll
  const { scrollY } = useScroll();
  const smoothScrollY = useSpring(scrollY, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001
  });

  const driverScrollY = mobile ? scrollY : smoothScrollY;
  const cardTranslateY = useTransform(driverScrollY, [0, 320], [mobile ? 0 : 40, 0]);
  const cardRotateXRaw = useTransform(driverScrollY, [0, 320], [mobile ? 0 : 14, 0]);
  const cardRotateX = useTransform(cardRotateXRaw, (val) => `${val}deg`);
  const cardScale = useTransform(
    driverScrollY,
    mobile ? [0, 150, 360, 620] : [0, 320],
    mobile ? [0.92, 0.965, 0.992, 1.0] : [0.97, 1.0]
  );

  // sample datasets for the demo card
  const tabConfigs = {
    'YTD': {
      title: 'Active fleet cargo managed',
      value: 2418300,
      start: 1840000,
      prefix: '₹',
      unit: '',
      chip: '2,418 cartons verified across 38 vans · 99.4% reconciled',
      submetrics: [
        { label: 'Staged in Bhiwandi Depot', value: '₹6,40,000 (640 ctns)' },
        { label: 'In Transit (38 Field Vans)', value: '₹14,20,300 (1,428 ctns)' },
        { label: 'Reconciled Kirana Drops (POD)', value: '₹3,58,000 (350 ctns)' }
      ],
      yAxis: ['₹25L', '₹20L', '₹15L', '₹10L'],
      progress: { fmcg: '55%', dairy: '35%', pharma: '10%' },
      splinePath: "M 0.00 180.00 C 15.62 177.00, 62.50 169.60, 93.75 162.00 C 125.00 154.40, 156.25 143.40, 187.50 134.40 C 218.75 125.40, 250.00 117.20, 281.25 108.00 C 312.50 98.80, 343.75 82.00, 375.00 79.20 C 406.25 76.40, 437.50 85.60, 468.75 91.20 C 500.00 96.80, 531.25 118.00, 562.50 112.80 C 593.75 107.60, 625.00 74.80, 656.25 60.00 C 687.50 45.20, 734.38 30.00, 750.00 24.00",
      areaPath: "M 0.00 180.00 C 15.62 177.00, 62.50 169.60, 93.75 162.00 C 125.00 154.40, 156.25 143.40, 187.50 134.40 C 218.75 125.40, 250.00 117.20, 281.25 108.00 C 312.50 98.80, 343.75 82.00, 375.00 79.20 C 406.25 76.40, 437.50 85.60, 468.75 91.20 C 500.00 96.80, 531.25 118.00, 562.50 112.80 C 593.75 107.60, 625.00 74.80, 656.25 60.00 C 687.50 45.20, 734.38 30.00, 750.00 24.00 L 750 240.00 L 0 240.00 Z",
      defaultPointIndex: 6,
      points: [
        { time: '06:00', x: 0,      y: 180,   value: '₹14,20,000', label: 'Bhiwandi Depot Staging' },
        { time: '08:00', x: 93.75,  y: 162,   value: '₹15,80,000', label: 'Thane Sorting Hub' },
        { time: '10:00', x: 187.5,  y: 134.4, value: '₹17,45,000', label: 'Mulund Corridor Dispatches' },
        { time: '12:00', x: 281.25, y: 108,   value: '₹19,10,000', label: 'Kurla Mid-Day Hub Wave' },
        { time: '14:00', x: 375,    y: 79.2,  value: '₹21,30,000', label: 'Dadar Wholesaler Drops' },
        { time: '16:00', x: 468.75, y: 91.2,  value: '₹20,40,000', label: 'Bandra FMCG Cluster' },
        { time: '18:00', x: 562.5,  y: 112.8, value: '₹19,20,000', label: 'Reconciled FMCG Drops', checkpointDate: '18:00 · WhatsApp Reconciled', checkpointDetail: '₹4,00,000 Kirana drops · Gate #402' },
        { time: '20:00', x: 656.25, y: 60,    value: '₹22,85,000', label: 'Borivali North Surge' },
        { time: '22:00', x: 750,    y: 24,    value: '₹24,18,300', label: 'Shift Close · 100% Reconciled' }
      ]
    },
    '3M': {
      title: 'Quarterly cargo throughput',
      value: 8942600,
      start: 7200000,
      prefix: '₹',
      unit: '',
      chip: '8,940 cartons cleared · 99.8% WhatsApp auto-logged',
      submetrics: [
        { label: 'Staged in Central Depots', value: '₹18,50,000 (1,850 ctns)' },
        { label: 'In Transit (Corridor Vans)', value: '₹46,22,600 (4,620 ctns)' },
        { label: 'Reconciled Kirana Drops (POD)', value: '₹24,70,000 (2,470 ctns)' }
      ],
      yAxis: ['₹90L', '₹75L', '₹60L', '₹45L'],
      progress: { fmcg: '60%', dairy: '30%', pharma: '10%' },
      splinePath: "M 0.00 192.00 C 15.62 188.00, 62.50 176.00, 93.75 168.00 C 125.00 160.00, 156.25 153.00, 187.50 144.00 C 218.75 135.00, 250.00 129.00, 281.25 114.00 C 312.50 99.00, 343.75 56.00, 375.00 54.00 C 406.25 52.00, 437.50 90.00, 468.75 102.00 C 500.00 114.00, 531.25 132.00, 562.50 126.00 C 593.75 120.00, 625.00 83.00, 656.25 66.00 C 687.50 49.00, 734.38 31.00, 750.00 24.00",
      areaPath: "M 0.00 192.00 C 15.62 188.00, 62.50 176.00, 93.75 168.00 C 125.00 160.00, 156.25 153.00, 187.50 144.00 C 218.75 135.00, 250.00 129.00, 281.25 114.00 C 312.50 99.00, 343.75 56.00, 375.00 54.00 C 406.25 52.00, 437.50 90.00, 468.75 102.00 C 500.00 114.00, 531.25 132.00, 562.50 126.00 C 593.75 120.00, 625.00 83.00, 656.25 66.00 C 687.50 49.00, 734.38 31.00, 750.00 24.00 L 750 240.00 L 0 240.00 Z",
      defaultPointIndex: 6,
      points: [
        { time: '01 Oct', x: 0,      y: 192, value: '₹4,80,000', label: 'Q4 Opening Consignment' },
        { time: '12 Oct', x: 93.75,  y: 168, value: '₹5,40,000', label: 'Thane Corridor Wave' },
        { time: '24 Oct', x: 187.5,  y: 144, value: '₹6,20,000', label: 'Bhiwandi Intake Surge' },
        { time: '05 Nov', x: 281.25, y: 114, value: '₹7,15,000', label: 'Kurla Hub Wave' },
        { time: '16 Nov', x: 375,    y: 54,  value: '₹8,45,000', label: 'Independence Peak Restock' },
        { time: '28 Nov', x: 468.75, y: 102, value: '₹7,60,000', label: 'Monsoon Delivery Checkpoint' },
        { time: '08 Dec', x: 562.5,  y: 126, value: '₹7,20,000', label: 'Mid-Month Settlement Wave', checkpointDate: '08 Dec · WhatsApp Verified', checkpointDetail: '₹2,80,000 POD Reconciled across 24 Vans' },
        { time: '20 Dec', x: 656.25, y: 66,  value: '₹8,35,000', label: 'Pre-Navratri Fleet Surge' },
        { time: '30 Dec', x: 750,    y: 24,  value: '₹8,94,260', label: 'Q4 Shift Close · 100% Reconciled' }
      ]
    },
    '1Y': {
      title: 'Annual corridor volume managed',
      value: 31450000,
      start: 26000000,
      prefix: '₹',
      unit: '',
      chip: '31,450 cartons logged · 99.6% fleet coverage',
      submetrics: [
        { label: 'Depot Buffer Reserve', value: '₹55,00,000 (5,500 ctns)' },
        { label: 'Annual Corridor Dispatches', value: '₹1,95,00,000 (19,500 ctns)' },
        { label: 'Settled Retail Drops (POD)', value: '₹64,50,000 (6,450 ctns)' }
      ],
      yAxis: ['₹3.2cr', '₹2.5cr', '₹1.8cr', '₹1.0cr'],
      progress: { fmcg: '50%', dairy: '35%', pharma: '15%' },
      splinePath: "M 0.00 60.00 C 15.62 67.00, 62.50 83.00, 93.75 102.00 C 125.00 121.00, 156.25 171.00, 187.50 174.00 C 218.75 177.00, 250.00 142.00, 281.25 120.00 C 312.50 98.00, 343.75 47.00, 375.00 42.00 C 406.25 37.00, 437.50 74.00, 468.75 90.00 C 500.00 106.00, 531.25 141.00, 562.50 138.00 C 593.75 135.00, 625.00 91.00, 656.25 72.00 C 687.50 53.00, 734.38 32.00, 750.00 24.00",
      areaPath: "M 0.00 60.00 C 15.62 67.00, 62.50 83.00, 93.75 102.00 C 125.00 121.00, 156.25 171.00, 187.50 174.00 C 218.75 177.00, 250.00 142.00, 281.25 120.00 C 312.50 98.00, 343.75 47.00, 375.00 42.00 C 406.25 37.00, 437.50 74.00, 468.75 90.00 C 500.00 106.00, 531.25 141.00, 562.50 138.00 C 593.75 135.00, 625.00 91.00, 656.25 72.00 C 687.50 53.00, 734.38 32.00, 750.00 24.00 L 750 240.00 L 0 240.00 Z",
      defaultPointIndex: 8,
      points: [
        { time: 'Jan', x: 0,      y: 60,     value: '₹2,83,00,000', label: 'Post-Holiday Carryover' },
        { time: 'Feb', x: 68.18,  y: 88.44,  value: '₹2,54,00,000', label: 'Q1 Distributor Restock' },
        { time: 'Mar', x: 136.36, y: 139.8,  value: '₹2,02,00,000', label: 'Fiscal Year-End Settlement' },
        { time: 'Apr', x: 204.55, y: 172.17, value: '₹1,69,00,000', label: 'Annual Baseline Reset' },
        { time: 'May', x: 272.73, y: 126.28, value: '₹2,16,00,000', label: 'Pre-Summer Corridor Ramp' },
        { time: 'Jun', x: 340.91, y: 62.1,   value: '₹2,81,00,000', label: 'Summer FMCG Peak Wave' },
        { time: 'Jul', x: 409.09, y: 50.18,  value: '₹2,93,00,000', label: 'Mid-Year Wholesale Peak' },
        { time: 'Aug', x: 477.27, y: 94.79,  value: '₹2,48,00,000', label: 'Monsoon Inventory Adjustment' },
        { time: 'Sep', x: 545.45, y: 136.21, value: '₹2,06,00,000', label: 'Monsoon Kirana Audit', checkpointDate: 'Sep · Annual Audit', checkpointDetail: '₹1,15,00,000 Reconciled across Corridors' },
        { time: 'Oct', x: 613.64, y: 107.2,  value: '₹2,35,00,000', label: 'Navratri Corridor Ramp-up' },
        { time: 'Nov', x: 681.82, y: 57.64,  value: '₹2,86,00,000', label: 'Diwali Fleet Peak Surge' },
        { time: 'Dec', x: 750,    y: 24,     value: '₹3,14,50,000', label: 'All-Time Corridor Peak' }
      ]
    }
  };

  const currentConfig = tabConfigs[activeTab] || tabConfigs['YTD'];
  const chartPoints = currentConfig.points;
  const safeIndex = Math.min(activePointIndex, chartPoints.length - 1);
  const activePt = chartPoints[safeIndex];

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    const config = tabConfigs[tab];
    setActivePointIndex(config ? config.defaultPointIndex : 6);
  };

  // place tooltip pill to the left of the active dot
  // avoids covering the spline curve
  const pillStyle = {
    position: 'absolute',
    left: activePt.x < 300 ? `calc(${(activePt.x / 800) * 100}% + 12px)` : 'auto',
    right: activePt.x >= 300 ? `calc(100% - ${(activePt.x / 800) * 100}% + 12px)` : 'auto',
    top: activePt.y <= 155 ? `calc(${(activePt.y / 292) * 100}% + 22px)` : 'auto',
    bottom: activePt.y > 155 ? `calc(100% - ${(activePt.y / 292) * 100}% + 20px)` : 'auto'
  };

  const checkpointDate = activePt.checkpointDate || `${activePt.time} · WhatsApp Verified`;
  const checkpointDetail = activePt.checkpointDetail || `${activePt.value} (${activePt.label})`;

  return (
    <motion.div
      className="hero-tilt-wrapper"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.85, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.div 
        className="hero-tilt-card"
        style={{ 
          translateY: cardTranslateY,
          rotateX: cardRotateX, 
          scale: cardScale,
          transformStyle: mobile ? undefined : "preserve-3d",
          transformOrigin: "center top"
        }}
      >
        <div className="card-glass-sheen" />

        {/* 2-col layout */}
        <div className="telemetry-card-grid">
          
          {/* left metrics */}
          <div className="telemetry-card-col-left">
            
            <div className="placed-balance-block">
              <span className="placed-balance-label">{currentConfig.title}</span>
              <div className="placed-balance-amount">
                <CountUp 
                  value={currentConfig.value} 
                  start={currentConfig.start} 
                  duration={0.9} 
                  prefix={currentConfig.prefix || ''} 
                  locale="en-IN" 
                />
                {currentConfig.unit && (
                  <span className="placed-balance-unit">{currentConfig.unit}</span>
                )}
              </div>
              <div className="reconciled-chip">
                <span className="arrow-trend" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <path d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span>{mobile ? currentConfig.chip.split(' · ')[0] : currentConfig.chip}</span>
              </div>
            </div>

            <div className="telemetry-submetrics-list">
              {currentConfig.submetrics.map((row, idx) => (
                <div key={idx} className="telemetry-submetric-row">
                  <span>{mobile ? row.label.replace(/\s*\([^)]*\)/g, '') : row.label}</span>
                  <strong>{mobile ? row.value.replace(/\s*\([^)]*\)/g, '') : row.value}</strong>
                </div>
              ))}
            </div>

          </div>

          {/* right chart + bar */}
          <div className="telemetry-card-col-right">
            
            {/* header + timeframe switcher */}
            <div className="telemetry-card-top-header">
              <span className="telemetry-card-subtitle">
                Demo account · illustrative fleet figures
              </span>
              <div className="time-range-pills">
                {['3M', 'YTD', '1Y'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => handleTabChange(tab)}
                    className={`time-pill-btn ${activeTab === tab ? 'active' : ''}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* spline chart */}
            <div className="chart-svg-container-telemetry">
              
              <div ref={chartRef} className="chart-spline-area">
                {/* active dot tooltip */}
                <motion.div
                  key={`pill-${activeTab}`}
                  className="chart-checkpoint-pill"
                  style={pillStyle}
                  initial={{ opacity: 0, y: 8 }}
                  animate={isChartInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                  transition={{ duration: 0.45, delay: 0.72, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="checkpoint-date">{checkpointDate}</div>
                  <div className="checkpoint-detail">{checkpointDetail}</div>
                </motion.div>

                {/* spline svg */}
                <svg 
                  className="silk-spline-svg"
                  viewBox="0 0 800 292" 
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id="silkAreaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#8BC53D" stopOpacity="0.28" />
                      <stop offset="55%" stopColor="#8BC53D" stopOpacity="0.10" />
                      <stop offset="100%" stopColor="#8BC53D" stopOpacity="0.00" />
                    </linearGradient>
                    <radialGradient id="electricBlueHalo" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.85" />
                      <stop offset="35%" stopColor="#00E5FF" stopOpacity="0.42" />
                      <stop offset="70%" stopColor="#00E5FF" stopOpacity="0.12" />
                      <stop offset="100%" stopColor="#00E5FF" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* y gridlines */}
                  <line x1="0" y1="24" x2="750" y2="24" stroke="rgba(226, 240, 204, 0.14)" strokeWidth="1" />
                  <line x1="0" y1="96" x2="750" y2="96" stroke="rgba(226, 240, 204, 0.14)" strokeWidth="1" />
                  <line x1="0" y1="168" x2="750" y2="168" stroke="rgba(226, 240, 204, 0.14)" strokeWidth="1" />
                  <line x1="0" y1="240" x2="750" y2="240" stroke="rgba(226, 240, 204, 0.20)" strokeWidth="1" />

                  {/* y labels */}
                  {currentConfig.yAxis.map((label, idx) => (
                    <text 
                      key={idx}
                      x="760" 
                      y={24 + idx * 72} 
                      fill="rgba(226, 240, 204, 0.65)" 
                      fontSize="11" 
                      fontFamily="var(--font-mono)" 
                      dominantBaseline="central"
                    >
                      {label}
                    </text>
                  ))}

                  {/* area fill */}
                  <motion.path
                    key={`area-${activeTab}`}
                    d={currentConfig.areaPath}
                    initial={{ opacity: 0 }}
                    animate={isChartInView ? { opacity: 1 } : { opacity: 0 }}
                    fill="url(#silkAreaGradient)"
                    transition={{ duration: 0.85, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  />

                  {/* drop line */}
                  <motion.line
                    key={`guide-${activeTab}`}
                    x1={activePt.x} 
                    y1={activePt.y} 
                    x2={activePt.x} 
                    y2="240" 
                    initial={{ opacity: 0 }}
                    animate={isChartInView ? { x1: activePt.x, y1: activePt.y, x2: activePt.x, y2: 240, opacity: 1 } : { opacity: 0 }}
                    stroke="rgba(255, 255, 255, 0.45)" 
                    strokeDasharray="3 3" 
                    strokeWidth="1"
                    transition={{
                      default: { duration: 0.4, ease: "easeOut" },
                      opacity: { duration: 0.4, delay: 0.65 }
                    }}
                  />

                  {/* main spline */}
                  <motion.path
                    key={`spline-${activeTab}`}
                    d={currentConfig.splinePath}
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={isChartInView ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    transition={{
                      pathLength: { duration: 1.25, ease: [0.16, 1, 0.3, 1] },
                      opacity: { duration: 0.2 }
                    }}
                  />

                  {/* subtle pulse along line */}
                  {isChartInView && (
                    <motion.path
                      key={`sheen-${activeTab}`}
                      d={currentConfig.splinePath}
                      pathLength={100}
                      fill="none"
                      stroke="#E2F0CC"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeDasharray="14 140"
                      initial={{ strokeDashoffset: 16, opacity: 0 }}
                      animate={{ strokeDashoffset: -116, opacity: [0, 0.72, 0.72, 0] }}
                      transition={{
                        strokeDashoffset: { duration: 2.4, repeat: Infinity, repeatDelay: 1.6, delay: 1.2, ease: [0.22, 1, 0.36, 1] },
                        opacity: { duration: 2.4, repeat: Infinity, repeatDelay: 1.6, delay: 1.2, times: [0, 0.12, 0.85, 1] }
                      }}
                    />
                  )}

                  {/* active dot */}
                  <motion.circle
                    key={`dot-${activeTab}`}
                    cx={activePt.x}
                    cy={activePt.y}
                    initial={{ opacity: 0, scale: 0.4 }}
                    animate={isChartInView ? { cx: activePt.x, cy: activePt.y, opacity: 1, scale: 1 } : { opacity: 0, scale: 0.4 }}
                    r="4.5"
                    fill="#FFFFFF"
                    style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                    transition={{
                      default: { duration: 0.4, ease: "easeOut" },
                      opacity: { duration: 0.35, delay: 0.65 },
                      scale: { duration: 0.35, delay: 0.65 }
                    }}
                  />

                  {/* end dot */}
                  <motion.g
                    key={`beacon-${activeTab}`}
                    className="electric-blue-beacon"
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={isChartInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 }}
                    style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                    transition={{ duration: 0.4, delay: 0.98, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <motion.circle
                      cx="750"
                      cy="24"
                      r="17"
                      fill="url(#electricBlueHalo)"
                      animate={{ scale: [0.9, 1.18, 0.9], opacity: [0.55, 0.95, 0.55] }}
                      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                      style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                    />
                    <circle
                      cx="750"
                      cy="24"
                      r="5.2"
                      fill="#00E5FF"
                    />
                  </motion.g>

                  {/* x labels */}
                  {chartPoints.map((pt, i) => (
                    <text
                      key={pt.time}
                      x={pt.x}
                      y="274"
                      textAnchor={i === 0 ? 'start' : i === chartPoints.length - 1 ? 'end' : 'middle'}
                      fill={safeIndex === i ? '#FFFFFF' : 'rgba(226, 240, 204, 0.65)'}
                      fontSize="12"
                      fontWeight={safeIndex === i ? '600' : '400'}
                      fontFamily="var(--font-sans)"
                      style={{ cursor: 'pointer', userSelect: 'none' }}
                      onClick={() => setActivePointIndex(i)}
                    >
                      {pt.time}
                    </text>
                  ))}
                </svg>
              </div>

            </div>

            {/* breakdown bar */}
            <div ref={barRef} className="distribution-progress-wrapper">
              <div className="distribution-progress-bar">
                <motion.div 
                  className="progress-segment fmcg" 
                  initial={{ width: '0%', opacity: 0 }}
                  animate={isBarInView ? { width: currentConfig.progress.fmcg, opacity: 1 } : { width: '0%', opacity: 0 }}
                  transition={{
                    width: { duration: 0.75, delay: barIntroDone ? 0 : 0.1, ease: [0.16, 1, 0.3, 1] },
                    opacity: { duration: 0.2, delay: barIntroDone ? 0 : 0.1 }
                  }}
                />
                <motion.div 
                  className="progress-segment dairy" 
                  initial={{ width: '0%', opacity: 0 }}
                  animate={isBarInView ? { width: currentConfig.progress.dairy, opacity: 1 } : { width: '0%', opacity: 0 }}
                  transition={{
                    width: { duration: 0.65, delay: barIntroDone ? 0 : 0.32, ease: [0.16, 1, 0.3, 1] },
                    opacity: { duration: 0.2, delay: barIntroDone ? 0 : 0.32 }
                  }}
                />
                <motion.div 
                  className="progress-segment pharma" 
                  initial={{ width: '0%', opacity: 0 }}
                  animate={isBarInView ? { width: currentConfig.progress.pharma, opacity: 1 } : { width: '0%', opacity: 0 }}
                  transition={{
                    width: { duration: 0.55, delay: barIntroDone ? 0 : 0.5, ease: [0.16, 1, 0.3, 1] },
                    opacity: { duration: 0.2, delay: barIntroDone ? 0 : 0.5 }
                  }}
                />
              </div>

              {/* legend */}
              <div className="distribution-legend-row">
                <motion.div
                  className="legend-item"
                  initial={{ opacity: 0, y: 6 }}
                  animate={isBarInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
                  transition={{ duration: 0.4, delay: barIntroDone ? 0 : 0.18, ease: [0.16, 1, 0.3, 1] }}
                >
                  <span className="legend-dot" style={{ backgroundColor: '#FFFFFF' }} />
                  <span>FMCG Cartons {currentConfig.progress.fmcg}</span>
                </motion.div>
                <motion.div
                  className="legend-item"
                  initial={{ opacity: 0, y: 6 }}
                  animate={isBarInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
                  transition={{ duration: 0.4, delay: barIntroDone ? 0 : 0.34, ease: [0.16, 1, 0.3, 1] }}
                >
                  <span className="legend-dot" style={{ backgroundColor: '#8BC53D' }} />
                  <span>Dairy Crates {currentConfig.progress.dairy}</span>
                </motion.div>
                <motion.div
                  className="legend-item"
                  initial={{ opacity: 0, y: 6 }}
                  animate={isBarInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
                  transition={{ duration: 0.4, delay: barIntroDone ? 0 : 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  <span className="legend-dot" style={{ backgroundColor: 'rgba(139, 197, 61, 0.35)' }} />
                  <span>Pharma Cold-Chain {currentConfig.progress.pharma}</span>
                </motion.div>
              </div>
            </div>

          </div>

        </div>

      </motion.div>
    </motion.div>
  );
}
