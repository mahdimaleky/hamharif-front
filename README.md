# هم‌حریف | HAMHARIF Frontend

پلتفرم وب اپلیکیشن پیش‌رونده (PWA) و راست‌به‌چپ (RTL) پروژه **هم‌حریف** با Next.js App Router، TypeScript Strict و Tailwind CSS.

## اسناد مرجع
تمام اسناد مرجع و خروجی‌های فیگما در پوشه مشترک `../docs/` قرار دارند:
- `../docs/05-ui-ux-design/03-frontend-architecture-and-ux-guide.md`
- `../docs/FRONTEND_API_CONTRACT.md`
- `../docs/05-ui-ux-design/01-ui-ux-api-and-domain-service-catalog.md`
- `../docs/use-case-catalog.md`
- `../docs/use-case-specifications.md`
- `../docs/05-ui-ux-design/figma-exports/`

## اجرا در محیط توسعه
```bash
npm install
npm run dev
```

## قوانین معماری
- **Thin View / Fat Hook:** منطق صفحات، فرم‌ها، تایمرها، WebSocket و کوئری‌ها در `src/hooks/` قرار می‌گیرد.
- **واحد پولی:** تمامی مبالغ در API و state به **ریال (`IRR`)** هستند و تبدیل به تومان تنها در لایه نمایش (`formatCurrencyIrr`) انجام می‌شود.
- **تاریخ و زمان:** ارتباط با API به صورت ISO-8601 میلادی است و تبدیل به تقویم جلالی تنها در لایه نمایش (`formatJalali`) انجام می‌شود.

