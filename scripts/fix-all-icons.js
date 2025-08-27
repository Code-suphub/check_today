/**
 * 修复所有计算器的图标
 * 为每个计算器提供专门的定制化图标
 */

const fs = require('fs');
const path = require('path');

console.log('🎨 修复所有计算器图标...\n');

// 完整的图标模板库
const iconTemplates = {
  // 金融类图标
  finance: {
    investment: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M3 3v18h18"/>
      <path d="M7 12l3 3 7-7"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>`,
    loan: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
      <line x1="16" y1="2" x2="16" y2="6"/>
      <line x1="8" y1="2" x2="8" y2="6"/>
      <line x1="3" y1="10" x2="21" y2="10"/>
      <path d="M8 14h.01"/>
      <path d="M12 14h.01"/>
      <path d="M16 14h.01"/>
      <path d="M8 18h.01"/>
      <path d="M12 18h.01"/>
      <path d="M16 18h.01"/>
    </svg>`,
    tax: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M9 14l6-6"/>
      <path d="M9.5 8.5h5"/>
      <path d="M9.5 11.5h5"/>
      <path d="M9.5 14.5h5"/>
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
    </svg>`,
    enterprise_tax: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
      <path d="M9 7h6"/>
      <path d="M9 11h6"/>
      <path d="M9 15h6"/>
      <path d="M7 7v10"/>
      <path d="M17 7v10"/>
    </svg>`,
    personal_tax: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="8" r="5"/>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <path d="M9 12h6"/>
      <path d="M9 16h6"/>
    </svg>`,
    vat: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      <path d="M8 12h8"/>
      <path d="M8 16h8"/>
    </svg>`
  },
  
  // 生活类图标
  lifestyle: {
    electricity: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
    </svg>`,
    fuel: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
    </svg>`,
    currency: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="10"/>
      <path d="M14.8 9A2 2 0 0 0 13 8h-2a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4h-2a2 2 0 0 1-1.8-1"/>
      <path d="M12 6v2m0 8v2"/>
    </svg>`,
    unit: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M3 6h18"/>
      <path d="M7 12h10"/>
      <path d="M10 18h4"/>
      <path d="M12 6v12"/>
    </svg>`,
    decoration: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
      <path d="M9 9h6v6H9z"/>
      <path d="M12 3v18"/>
    </svg>`,
    date: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
      <line x1="16" y1="2" x2="16" y2="6"/>
      <line x1="8" y1="2" x2="8" y2="6"/>
      <line x1="3" y1="10" x2="21" y2="10"/>
    </svg>`,
    time: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="10"/>
      <polyline points="12,6 12,12 16,14"/>
    </svg>`,
    education: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
      <path d="M6 12v5c3 3 9 3 12 0v-5"/>
    </svg>`,
    wedding: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      <path d="M8 12h8"/>
      <path d="M8 16h8"/>
    </svg>`,
    childcare: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
      <path d="M9 14h6"/>
      <path d="M9 18h6"/>
    </svg>`,
    pet: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M3 21v-7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v7"/>
      <path d="M7 3v4"/>
      <path d="M17 3v4"/>
      <path d="M7 7h10"/>
    </svg>`,
    travel: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M3 7l9-4 9 4-9 4z"/>
      <path d="M3 7v10l9 4 9-4V7"/>
      <path d="M3 7l9 4 9-4"/>
    </svg>`,
    renovation: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
    </svg>`,
    carbon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      <path d="M12 2v20"/>
    </svg>`,
    house: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      <polyline points="9,22 9,12 15,12 15,22"/>
    </svg>`,
    power: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M18.36 6.64A9 9 0 1 1 3.64 6.64"/>
      <path d="M12 2v10"/>
    </svg>`,
    parking: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
      <path d="M9 7h6v10H9z"/>
      <path d="M9 11h6"/>
    </svg>`,
    area: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
      <path d="M7 7h10v10H7z"/>
    </svg>`
  },
  
  // 健康类图标
  health: {
    bmi: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
    </svg>`,
    calorie: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M18 8h1a4 4 0 0 1 0 8h-1"/>
      <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/>
      <line x1="6" y1="1" x2="6" y2="4"/>
      <line x1="10" y1="1" x2="10" y2="4"/>
      <line x1="14" y1="1" x2="14" y2="4"/>
    </svg>`,
    medical: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
    </svg>`,
    weight_loss: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      <path d="M12 2v20"/>
      <path d="M8 12h8"/>
    </svg>`,
    menstrual: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="10"/>
      <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
      <path d="M9 9h.01"/>
      <path d="M15 9h.01"/>
    </svg>`,
    pregnancy: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
      <path d="M12 11v10"/>
      <path d="M8 15h8"/>
    </svg>`,
    biorhythm: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M3 3v18h18"/>
      <path d="M7 12l3 3 7-7"/>
      <path d="M7 8l3-3 7 7"/>
    </svg>`
  },
  
  // 数学类图标
  math: {
    calculator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="4" y="2" width="16" height="20" rx="2"/>
      <line x1="8" y1="6" x2="16" y2="6"/>
      <line x1="8" y1="10" x2="10" y2="10"/>
      <line x1="14" y1="10" x2="16" y2="10"/>
      <line x1="8" y1="14" x2="10" y2="14"/>
      <line x1="14" y1="14" x2="16" y2="14"/>
      <line x1="8" y1="18" x2="16" y2="18"/>
    </svg>`,
    geometry: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5"/>
    </svg>`,
    percentage: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <line x1="19" y1="5" x2="5" y2="19"/>
      <circle cx="6.5" cy="6.5" r="2.5"/>
      <circle cx="17.5" cy="17.5" r="2.5"/>
    </svg>`,
    base_converter: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M3 6h18"/>
      <path d="M7 12h10"/>
      <path d="M10 18h4"/>
      <path d="M12 6v12"/>
      <path d="M6 6v12"/>
      <path d="M18 6v12"/>
    </svg>`,
    sequence: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M3 3v18h18"/>
      <path d="M7 8l3 3 7-7"/>
      <path d="M7 16l3-3 7 7"/>
    </svg>`,
    statistics: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M3 3v18h18"/>
      <path d="M7 14l3-3 7 7"/>
      <path d="M7 10l3 3 7-7"/>
    </svg>`
  },
  
  // 工具类图标
  tools: {
    color: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="13.5" cy="6.5" r="2.5"/>
      <circle cx="17.5" cy="10.5" r="2.5"/>
      <circle cx="8.5" cy="7.5" r="2.5"/>
      <circle cx="6.5" cy="12.5" r="2.5"/>
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>
    </svg>`,
    text: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M17 6H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2z"/>
      <path d="M9 10h6"/>
      <path d="M9 14h6"/>
    </svg>`,
    network: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="3"/>
      <path d="M12 1v6m0 6v6"/>
      <path d="M21 12h-6m-6 0H3"/>
    </svg>`,
    password: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
      <circle cx="12" cy="16" r="1"/>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>`,
    qr: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="3" y="3" width="7" height="7"/>
      <rect x="14" y="3" width="7" height="7"/>
      <rect x="14" y="14" width="7" height="7"/>
      <rect x="3" y="14" width="7" height="7"/>
      <path d="M10 10h4v4h-4z"/>
    </svg>`,
    age: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
      <path d="M12 11v10"/>
      <path d="M8 15h8"/>
    </svg>`,
    countdown: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="10"/>
      <polyline points="12,6 12,12 16,14"/>
      <path d="M12 2v4"/>
    </svg>`,
    holiday: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
      <line x1="16" y1="2" x2="16" y2="6"/>
      <line x1="8" y1="2" x2="8" y2="6"/>
      <line x1="3" y1="10" x2="21" y2="10"/>
      <path d="M8 14h.01"/>
      <path d="M12 14h.01"/>
      <path d="M16 14h.01"/>
    </svg>`,
    meeting: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>`,
    solar_term: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="5"/>
      <path d="M12 1v2"/>
      <path d="M12 21v2"/>
      <path d="M4.22 4.22l1.42 1.42"/>
      <path d="M18.36 18.36l1.42 1.42"/>
      <path d="M1 12h2"/>
      <path d="M21 12h2"/>
      <path d="M4.22 19.78l1.42-1.42"/>
      <path d="M18.36 5.64l1.42-1.42"/>
    </svg>`,
    timezone: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="10"/>
      <polyline points="12,6 12,12 16,14"/>
      <path d="M12 2v4"/>
      <path d="M12 18v4"/>
    </svg>`,
    workday: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
      <line x1="16" y1="2" x2="16" y2="6"/>
      <line x1="8" y1="2" x2="8" y2="6"/>
      <line x1="3" y1="10" x2="21" y2="10"/>
      <path d="M8 14h.01"/>
      <path d="M12 14h.01"/>
      <path d="M16 14h.01"/>
      <path d="M8 18h.01"/>
      <path d="M12 18h.01"/>
      <path d="M16 18h.01"/>
    </svg>`,
    random: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
      <path d="M9 14h6"/>
      <path d="M9 18h6"/>
    </svg>`
  },
  
  // 保险社保类图标
  insurance: {
    social: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      <path d="M9 12l2 2 4-4"/>
    </svg>`,
    medical: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
      <path d="M12 8v8"/>
      <path d="M8 12h8"/>
    </svg>`,
    pension: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
      <path d="M12 11v10"/>
      <path d="M8 15h8"/>
      <path d="M12 15v6"/>
    </svg>`
  },
  
  // 默认图标
  default: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <circle cx="12" cy="12" r="10"/>
    <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
    <line x1="9" y1="9" x2="9.01" y2="9"/>
    <line x1="15" y1="9" x2="15.01" y2="9"/>
  </svg>`
};

// 完整的计算器类型映射
const calculatorTypeMap = {
  // 金融类
  'advanced-investment-calculator': 'finance.investment',
  'mortgage-calculator': 'finance.loan',
  'loan-calculator': 'finance.loan',
  'investment-calculator': 'finance.investment',
  'investment-return-calculator': 'finance.investment',
  'retirement-planning-calculator': 'finance.investment',
  'enterprise-income-tax': 'finance.enterprise_tax',
  'personal-income-tax': 'finance.personal_tax',
  'vat-calculator': 'finance.vat',
  
  // 生活类
  'electricity-calculator': 'lifestyle.electricity',
  'air-conditioner-calculator': 'lifestyle.electricity',
  'fuel-consumption-calculator': 'lifestyle.fuel',
  'currency-converter': 'lifestyle.currency',
  'unit-converter': 'lifestyle.unit',
  'advanced-unit-converter': 'lifestyle.unit',
  'decoration-calculator': 'lifestyle.decoration',
  'date-calculator': 'lifestyle.date',
  'time-calculator': 'lifestyle.time',
  'education-cost-calculator': 'lifestyle.education',
  'wedding-cost-calculator': 'lifestyle.wedding',
  'childcare-cost-calculator': 'lifestyle.childcare',
  'pet-cost-calculator': 'lifestyle.pet',
  'travel-cost-calculator': 'lifestyle.travel',
  'renovation-calculator': 'lifestyle.renovation',
  'carbon-footprint-calculator': 'lifestyle.carbon',
  'house-area-calculator': 'lifestyle.house',
  'power-consumption-calculator': 'lifestyle.power',
  'parking-calculator': 'lifestyle.parking',
  'area-calculator': 'lifestyle.area',
  
  // 健康类
  'bmi-calculator': 'health.bmi',
  'calorie-calculator': 'health.calorie',
  'weight-loss-calculator': 'health.weight_loss',
  'medical-insurance-calculator': 'health.medical',
  'health-calculator': 'health.medical',
  'health-metrics-calculator': 'health.medical',
  'drug-dosage-calculator': 'health.medical',
  'menstrual-cycle-calculator': 'health.menstrual',
  'pregnancy-calculator': 'health.pregnancy',
  'biorhythm-calculator': 'health.biorhythm',
  
  // 数学类
  'scientific-calculator': 'math.calculator',
  'geometry-calculator': 'math.geometry',
  'percentage-calculator': 'math.percentage',
  'base-converter': 'math.base_converter',
  'sequence-calculator': 'math.sequence',
  'statistics-calculator': 'math.statistics',
  'equation-solver': 'math.calculator',
  'function-calculator': 'math.calculator',
  
  // 工具类
  'color-converter': 'tools.color',
  'text-tools': 'tools.text',
  'network-tools': 'tools.network',
  'password-strength': 'tools.password',
  'qr-generator': 'tools.qr',
  'age-calculator': 'tools.age',
  'countdown-calculator': 'tools.countdown',
  'holiday-calculator': 'tools.holiday',
  'meeting-time-calculator': 'tools.meeting',
  'solar-term-calculator': 'tools.solar_term',
  'timezone-calculator': 'tools.timezone',
  'workday-calculator': 'tools.workday',
  'random-generator': 'tools.random',
  
  // 保险社保类
  'social-insurance': 'insurance.social',
  'medical-reimbursement': 'insurance.medical',
  'pension-calculator-insurance': 'insurance.pension'
};

// 生成定制化图标
function generateCustomIcon(calculatorId) {
  const typePath = calculatorTypeMap[calculatorId];
  if (!typePath) {
    return iconTemplates.default;
  }
  
  const [category, type] = typePath.split('.');
  if (iconTemplates[category] && iconTemplates[category][type]) {
    return iconTemplates[category][type];
  }
  
  return iconTemplates.default;
}

// 读取统一配置管理器文件
const configPath = path.join(__dirname, '../services/unified-config-manager.js');
let content = fs.readFileSync(configPath, 'utf8');

// 获取所有计算器ID
const calculatorIds = [];
const idPattern = /id:\s*'([^']+)'/g;
let match;

while ((match = idPattern.exec(content)) !== null) {
  calculatorIds.push(match[1]);
}

console.log(`📊 找到 ${calculatorIds.length} 个计算器`);

// 为每个计算器生成定制化图标
const iconsDir = path.join(__dirname, '../images/icons');
let generatedCount = 0;
let defaultCount = 0;

calculatorIds.forEach(calculatorId => {
  const iconFileName = `${calculatorId}.svg`;
  const iconPath = path.join(iconsDir, iconFileName);
  
  // 检查文件是否存在
  if (fs.existsSync(iconPath)) {
    const customIcon = generateCustomIcon(calculatorId);
    fs.writeFileSync(iconPath, customIcon, 'utf8');
    const typePath = calculatorTypeMap[calculatorId];
    if (typePath) {
      console.log(`✅ 更新: ${iconFileName} (${typePath})`);
      generatedCount++;
    } else {
      console.log(`⚠️  默认: ${iconFileName} (default)`);
      defaultCount++;
    }
  }
});

console.log(`\n🎉 完成！`);
console.log(`✅ 定制化图标: ${generatedCount} 个`);
console.log(`⚠️  默认图标: ${defaultCount} 个`);

// 显示未映射的计算器
const unmappedCalculators = calculatorIds.filter(id => !calculatorTypeMap[id]);
if (unmappedCalculators.length > 0) {
  console.log('\n📝 未映射的计算器 (使用默认图标):');
  unmappedCalculators.forEach(id => {
    console.log(`  - ${id}`);
  });
} 