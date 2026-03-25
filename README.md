# Vehicle Tracking SA — Playwright Tests

## โครงสร้างไฟล์

```
playwright-tests/
├── playwright.config.ts        # Config หลัก
├── fixtures.ts                 # Custom fixtures & Page Objects
├── pages/
│   ├── LoginPage.ts            # Login POM
│   ├── DashboardPage.ts        # Dashboard / Map POM
│   └── VehiclePage.ts          # Vehicle CRUD POM
└── tests/
    ├── auth.spec.ts            # ทดสอบ Login / Logout
    ├── dashboard.spec.ts       # ทดสอบ Map & Real-time
    ├── vehicle.spec.ts         # ทดสอบ CRUD ยานพาหนะ
    ├── history.spec.ts         # ทดสอบประวัติการเดินทาง
    └── alerts.spec.ts          # ทดสอบ Alert & Geofence
```

## ติดตั้ง

```bash
npm install
npx playwright install
```

## ตั้งค่า Environment Variables

```bash
# .env หรือ export ก่อนรัน
BASE_URL=http://localhost:3000
TEST_USERNAME=admin
TEST_PASSWORD=1234
```

## รันเทส

```bash
# รันทั้งหมด
npm test

# รัน headless + ดู browser
npm run test:headed

# รัน UI mode (แนะนำสำหรับ debug)
npm run test:ui

# รันเฉพาะ module
npm run test:auth
npm run test:dashboard
npm run test:vehicle
npm run test:history
npm run test:alerts

# ดู HTML Report
npm run report
```

## หมายเหตุการปรับแต่ง

ถ้า selector ใน Page Objects ไม่ตรง (เช่น class name ต่างออกไป) ให้แก้ใน `pages/*.ts`:

| ไฟล์ | สิ่งที่ควรปรับ |
|------|----------------|
| `LoginPage.ts` | `input[name="username"]` → ชื่อ field จริง |
| `DashboardPage.ts` | `#map` → id หรือ class ของ map จริง |
| `VehiclePage.ts` | URL `/vehicles` → path จริงของหน้า |
| `history.spec.ts` | URL `/history` → path จริง |
| `alerts.spec.ts` | URL `/alerts` → path จริง |
