# گزارش پیشرفت پروژه فرانت‌اند هم‌حریف (`PROGRESS_LOG.md`)

این فایل تاریخچه فنی تکمیل هر گام و نتایج گیت کنترل صحت (`typecheck`، `lint`، `build`) را ثبت می‌کند.

---

## گام ۱ تا ۵ (تکمیل‌شده و تاییدشده)
- **گام ۱:** راه‌اندازی Next.js 16 (App Router)، TypeScript Strict، Tailwind CSS v4، توکن‌های `globals.css`، `api-client.ts` (JWT Refresh یک‌باره، `Accept-Language: fa`، `X-Correlation-Id`، `X-Trace-Id`، `Idempotency-Key`، نرمال‌سازی ۹ مسیر `Spring Page<T>`، `CursorPageResponse<T>`)، `ws-client.ts` (STOMP) و زیرساخت SEO/PWA.
- **گام ۲:** تایپ‌ها و سرویس‌های ۲۱ ماژول بک‌اند، هوک‌های TanStack Query و مشترک (`useWorkspace`، `useAttachmentUpload`، `useCountdown`، `useChatSocket`)، کامپوننت‌های UI و ۵ پوسته اصلی.
- **گام ۳:** لندینگ SEO-First (`M05`, `R01`) با `JSON-LD` و جریان کامل احراز هویت و آنبوردینگ (`M01–M03`, `R04`, `X05`, `X10`).
- **گام ۴:** خانه بازیکن (`M04`, `R02`)، کشف مجموعه (`M06–M07`)، رزرو با هولد ۱۰ دقیقه‌ای (`M08–M09`, `X06–X07`)، لابی دنگی (`M11`)، بلیت رزرو و لغو (`M10`, `X12`, `X17`) و کیف پول ریالی (`M12`).
- **گام ۵:** گذرنامه بازیکن و پروفایل عمومی SEO (`M13`)، بازی‌ها/رتبه‌ها (`M14` با Feature Flag برای دستگاه شخصی)، کلکسیون تاییدشده (`M27`)، جدول امتیازات (`M15`)، تیم‌ها (`M16`)، میدان رقابت و چالش (`M17–M18`, `X18`)، نتیجه/تایید/یادگاری/اعتراض/دوئل انتقام (`M19–M20`, `X08–X09`, `X13`) و تورنمنت و براکت زنده (`M21`).

---

## گام ۶ — رویدادها، فروشگاه امانی، وفاداری، فید، چت زنده، پشتیبانی و مودال‌ها
- **مسیرها و ویژگی‌های پیاده‌سازی‌شده:**
  - **رویدادها و بلیت تماشا (`M22–M23`, `X20`):** صفحات SEO-First در `/events` و `/events/[id]`، خرید بلیت جایگاه، همتایابی حضوری تماشاگران در سالن و مودال QR پویا (`EventTicketQrModal`).
  - **فروشگاه امانی (`M24–M26`, `X14`):** صفحات `/shop`، `/shop/[slug]` و `/shop/orders`، شیت خرید امانی (`EscrowPurchaseModal`)، وضعیت `HELD_IN_ESCROW`، تایمر ۴۸ ساعته تایید خودکار تحویل (`autoCompleteAt`)، ثبت تیکت اختلاف `STORE_DISPUTE` و اتصال خودکار به کلکسیون تاییدشده (`M27`).
  - **مأموریت‌ها، گردونه، پیش‌بینی و اشتراک (`M28–M30`, `X21–X24`):** صفحه `/missions` با تب‌های مأموریت روزانه/هفتگی، کارت رایگان روزانه و پیش‌بینی مسابقه، گردونه قرعه‌کشی (`RaffleTicketModal`)، تراز وفاداری (`LoyaltyTierModal`)، دعوت دوستان (`ReferralInviteModal`) و مدیریت/لغو اشتراک (`SubscriptionManageModal`).
  - **فید اجتماعی (`M31`, `X15`):** صفحه SEO-First در `/feed`، لایک، دیدگاه و مودال انتشار پست (`CreateSocialPostModal`) با رعایت حذف دکمه گزارش از فید.
  - **چت زنده STOMP (`M32`):** صفحه `/chat` با اتصال STOMP `/ws/chat`، بارگذاری تاریخچه کرسری (`CursorPageResponse`)، ارسال از طریق REST، گارد محتوا (شماره کارت، شبا `IR`، لینک و شماره تماس) و حالت بایگانی `READ_ONLY`.
  - **پشتیبانی و مودال‌های سیستمی (`M33`, `X01`, `X03`, `X04`):** صفحه `/support` با ثبت تیکت و آپلود پیوست `TICKET_ATTACHMENT`، پاسخ‌دهی، بستن و امتیازدهی، به علاوه `SplashScreenOverlay`، `WorkspaceSwitcherModal` و `PwaInstallSheet`.
- **نتیجه گیت کنترل صحت گام ۶:**
  - `npm run typecheck`: موفق (Exit code `0`).
  - `npm run lint`: موفق (Exit code `0`, `0` warnings/errors).
  - `npm run build`: موفق (Exit code `0`، بیلد کامل ۳۲ مسیر استاتیک و مسیرهای داینامیک).

---

## گام ۷ — هاب والدین (G01–G04، X11) و پنل اپراتور شعبه و پذیرش تبلت 1024px (O01–O04، R03)
- **مسیرها و ویژگی‌های پیاده‌سازی‌شده:**
  - **هاب والدین (`G01–G04`, `X11`):** صفحه `/guardian` شامل اتصال فرزند و مودال `GuardianConsentModal` (`X11`) با تایید کد پیامکی ۵ رقمی و بارگذاری مدرک سرپرستی (`GUARDIAN_KYC_DOCUMENT`) همراه با تضمین صریح امحای فیزیکی و دائمی مدرک پس از بررسی ادمین؛ گزارش هفتگی تعادل تفریح دیجیتال/فیزیکی (`G02`)؛ کارتابل تایید و رد رزروهای فرزند (`G03`)؛ و تنظیمات سقف بودجه هفتگی (تومان در UI با تبدیل خودکار به ریال `IRR`)، سقف زمان بازی و قفل سالن‌های خانوادگی (`G04`).
  - **پنل اپراتور و تبلت ۱۰۲۴px (`O01–O04`, `R03`):**
    - `/operator` (`O01`): سالن زنده، کارت‌های ۴گانه KPI، وضعیت ایستگاه‌ها، مدیریت سانس زنده (تمدید و پایان سانس) و برنامه روز بر پایه `user.managedVenues` بدون هدر ساختگی.
    - `/operator/check-in` (`O02`, `R03`): پذیرش سریع حضوری با گرید ۳ ستونه ایستگاه‌ها برای تبلت `1024px` و کسر آنی ظرفیت آنلاین.
    - `/operator/scan` (`O03`): اسکنر دوربین (`html5-qrcode`) و ورودی دستی برای پذیرش رزرو باجه، گیت بلیت تماشاگران رویداد و ابطال بن‌های وفاداری.
    - `/operator/referee` (`O04`): کنسول داوری مسابقات رسمی سالن با ثبت حضور بازیکنان، شروع مسابقه و ثبت نتیجه رسمی برای محاسبه ELO و قهرمان سالن.
- **نتیجه گیت کنترل صحت گام ۷:**
  - `npm run typecheck`: موفق (Exit code `0`).
  - `npm run lint`: موفق (Exit code `0`, `0` warnings/errors).
  - `npm run build`: موفق (Exit code `0`، بیلد کامل ۳۷ مسیر استاتیک و مسیرهای داینامیک).

---

## گام ۸ (نهایی) — پنل مالک مجموعه (V01–V07)، پنل فروشنده فروشگاه (S01–S05) و کنسول سوپرادمین (A01–A12)
- **مسیرها و ویژگی‌های پیاده‌سازی‌شده:**
  - **پنل مالک مجموعه و برگزارکننده (`V01–V07`):**
    - `/venue` (`V01–V02`): مدیریت شعب تحت مالکیت (`user.managedVenues` و `getMyVenues`)، ثبت شعبه جدید، CRUD ایستگاه‌ها و زمین‌ها، اتصال بازی به ایستگاه و پیکربندی ساعت خوش (`Happy Hour`).
    - `/venue/staff` (`V03`): انتساب و حذف پرسنل باجه و داوران، و پاسخگویی به نظرات بازیکنان.
    - `/venue/finance` (`V04–V05`): دفترکل مالی به `IRR`، ثبت درخواست تسویه پایا/ساتنا (حداقل ۱۰۰,۰۰۰ ریال) و به‌روزرسانی مشخصات بانکی و شبا قرارداد.
    - `/venue/events` (`V06–V07`): ایجاد تورنمنت و تولید براکت زنده (`V06`)، ایجاد و انتشار رویداد تماشاگران (`V07`) و اشتراک تجاری `Venue Pro`.
  - **پنل فروشنده فروشگاه امانی (`S01–S05`):**
    - `/seller` (`S01–S02`): ثبت و مدیریت فروشگاه، افزودن کالاهای دیجیتال و فیزیکی با تبدیل نمایش تومان به `IRR`.
    - `/seller/orders` (`S03`): میز سفارش‌ها با ثبت کد ۲۴ رقمی رهگیری پستی پیشتاز یا تحویل دیجیتال و آغاز تایمر ۴۸ ساعته تایید خریدار.
    - `/seller/finance` (`S04–S05`): دفترکل امانی فروشنده (`holdingBalanceIrr` / `availableBalanceIrr`)، درخواست تسویه و ثبت نسخه جدید قرارداد تجاری.
  - **کنسول کامل سوپرادمین پلتفرم (`A01–A12`):**
    - `/admin` (`A01–A02`): KPIهای کل پلتفرم، ردیابی توزیع‌شده `X-Correlation-Id`/`X-Trace-Id`، تایید/رد ثبت مجموعه و اعطای نشان خانواده.
    - `/admin/moderation` (`A03–A05`): صف ممیزی مدارک سرپرستی والدین با **امحای فیزیکی فوری KYC** (`A03`)، تایید مسابقات آنلاین و داوری اختلافات و عکس‌های یادگاری گزارش‌شده (`A04`)، و تایید ادعاهای رتبه و داوری اختلاف سفارش‌های امانی فروشگاه (`STORE_DISPUTE`) (`A05`).
    - `/admin/finance` (`A06–A08`): تایید تسویه‌حساب‌ها با کد پیگیری و رسید (`A06`)، افزودن بازی به کاتالوگ، مأموریت‌ها و قرعه‌کشی `SecureRandom` (`A07`) و استارلیگ/رویدادها (`A08`).
    - `/admin/system` (`A09–A12`): تیکتینگ پشتیبانی با یادداشت محرمانه سازمانی `isInternalNote` (`A09`)، کمپین و بنرهای تبلیغاتی در ۶ اسلات (`A10`)، لندینگ هدلس `CMS` (`A11`) و متغیرهای پویای `hh_business_config` + سئو (`A12`).
- **نتیجه گیت کنترل صحت گام ۸ (نهایی):**
  - `npm run typecheck`: موفق (Exit code `0`).
  - `npm run lint`: موفق (Exit code `0`, `0` warnings/errors).
  - `npm run build`: موفق (Exit code `0`، بیلد کامل ۴۸ مسیر استاتیک و کلیه مسیرهای داینامیک در ۶ محیط کاری).

---

## ممیزی و نهایی‌سازی جامع ۱۰۰٪ یوزکیس‌ها (UI/UX + Senior Frontend Audit)
- **تکمیل فرم‌ها و یوزکیس‌های عمومی، بازیکن و امنیت حساب:**
  - ایجاد صفحه عمومی SEO-First ثبت درخواست عضویت مجموعه (`/venues/register` — `UC-VEN-01`) متصل به `submitRegistrationRequest` و سلسله‌مراتب جغرافیایی استان/شهر/محله و لینک از `LandingShell` و `/venues`.
  - اصلاح لینک «گفتگو با مجموعه» (`conversationId`) و افزودن نمایش پست‌های مجموعه (`listVenuePosts`) در `M07` (`VenueDetailView`).
  - تکمیل چرخه حیات مسابقه (`M19–M20`) با افزودن اکشن‌های پذیرش چالش رسمی/آنلاین، رد چالش، لغو چالش توسط چالش‌گر و انصراف از مسابقه (`forfeitMatch`).
  - تکمیل مدیریت تیم و کلن (`M16`) با فرم ویرایش تیم (`updateTeam`) و تغییر نقش اعضا (`changeMemberRole`) توسط کاپیتان.
  - تکمیل گذرنامه عمومی/شخصی (`M13`) با ویترین کلکسیون تاییدشده (`getPlayerCollection` / `getMyCollection`)، پست‌های اخیر بازیکن (`listUserPosts`) و نمایش محدودیت‌های فعال محافظت خانواده (`getMinorSafetyLimits`).
  - افزودن دکمه امنیتی «خروج از همه دستگاه‌ها» (`logoutAllDevices`) در مرکز اعلان‌ها و نشست (`NotificationsView`).
- **تکمیل پنل اپراتور شعبه (`O05`):**
  - اضافه شدن مسیر `/operator/chat` (`OperatorChatView`, `useOperatorChatPage`) و تب ناوبری آن در `OperatorShell` برای دریافت گفتگوهای شعبه (`getVenueConversations`)، پاسخ زنده STOMP با نقش `VENUE`، اعمال گارد محتوا و مسدودسازی/رفع مسدودی.
- **تکمیل پنل‌های مالک مجموعه، فروشنده و سوپرادمین (`V01–V07`, `S01–S05`, `A01–A12`):**
  - **مالک مجموعه:** ویرایش اطلاعات شعبه (`updateVenue`)، مدیریت گالری و تصویر کاور اصلی (`uploadVenueAttachment`, `getManagementAttachments`, `setPrimaryVenueAttachment`, `deleteVenueAttachment`)، حذف بازی از ایستگاه (`removeResourceGame`)، مشاهده نسخه‌های قرارداد تجاری (`getContractVersions`)، و لغو تورنمنت/رویداد شعبه (`cancelVenueTournament`, `cancelVenueEvent`).
  - **فروشنده فروشگاه:** ویرایش مشخصات فروشگاه (`updateMyStore`)، ویرایش مستقیم قیمت/موجودی محصول (`updateProduct`) و نمایش تاریخچه نسخه‌های قرارداد تجاری (`contract.versions`).
  - **سوپرادمین پلتفرم:** مدیریت رزروهای کل پلتفرم و لغو اضطراری (`getAdminBookings`, `forceCancelBooking`)، اجرای جاب‌های نگهداری و آزادسازی امانی (`runHoldExpiryJob`, `runNoShowJob`, `runSessionCompletionJob`, `runReleaseHoldingJob`)، تایید نسخه قرارداد فروشگاه (`verifyAdminStoreContractVersion`)، تعریف پاداش وفاداری (`createAdminReward`) و طرح اشتراک (`createAdminPlan`)، تولید براکت و لغو استارلیگ (`generateAdminBracket`, `cancelAdminTournament`)، ارجاع تیکت پشتیبانی به ادمین (`assignAdminTicket`) و بازچیدمان سکشن‌های لندینگ Headless CMS (`reorderAdminLandingSections`).
- **نتیجه گیت کنترل صحت نهایی (پس از ممیزی جامع):**
  - بررسی انطباق `Thin View` در کل `src/components` و `src/app`: `0` خطای نقض الگو (`useState`/`useEffect`/`useQuery`/`useMutation`/`useForm`).
  - `npm run typecheck`: موفق (Exit code `0`).
  - `npm run lint`: موفق (Exit code `0`, `0` warnings/errors).
  - `npm run build`: موفق (Exit code `0`، تولید کامل ۵۰ صفحه استاتیک و کلیه مسیرهای داینامیک بدون هیچ خطا یا هشدار).

### دور دوم — اصلاحات عمیق UI/UX و رفع ایرادهای تجربه‌کاربری (UI/UX Deep Polish Pass)
- **رفع مشکل خالی ماندن لیست بازی‌ها و سرویس‌های پایه (`api-client.ts`, `venue.service.ts`, `geo.service.ts`, `useVenueBookingQueries.ts`):**
  - افزودن آداپتور `normalizeListPayload<T>` و `apiGetList<T>` با نرمال‌سازی پاسخ‌های آرایه مستقیم، `ApiResponse<T[]>` و `SpringPage/PagedResponse` و ریترای خودکار بدون هدر احراز هویت روی اندپوینت‌های عمومی در صورت دریافت ۴۰۱.
  - جلوگیری از پنهان‌شدن خطای شبکه/سرور در `useGamesQuery` (`staleTime: 5m`, `retry: 2`, `refetchOnMount` روی داده خالی) و نمایش وضعیت لودینگ، لیست خالی و دکمه «تلاش مجدد» در فرم‌های `OnboardingView` و `MyGamesView`.
- **تکمیل بخش پروفایل، موقعیت مکانی و آپلود/نمایش آواتار (`useProfilePassportPage.ts`, `ProfilePassportView.tsx`, `useOnboardingPage.ts`, `OnboardingView.tsx`, `auth-session.ts`):**
  - جایگزینی مسیر ثابت `/images/avatar-pro.svg` با واکشی آواتار اصلی کاربر (`PLAYER_AVATAR`)، پیش‌نمایش آنی تصویر انتخابی/آپلودی (`URL.createObjectURL`) در مرحله اول آنبوردینگ و پروفایل و سایدبار، و Fallback خودکار روی `onError`.
  - افزودن فرم «تکمیل و ویرایش مشخصات کاربری» در صفحه پروفایل شامل تغییر آواتار، نام نمایشی، بیوگرافی کوتاه، تاریخ تولد شمسی (تبدیل به `ISO-8601` میلادی)، سلسله‌مراتب استان/شهر/محله، و دریافت مختصات `GPS` (`navigator.geolocation`) همگام با `useWorkspaceStore`.
- **افزودن دکمه خروج از حساب کاربری:**
  - افزودن دکمه «خروج از حساب کاربری» در `ProfilePassportView` و سایدبارهای `PlayerShell`، `OperatorShell` و `ConsoleShell` متصل به `useLogoutMutation`، پاک‌سازی نشست (`clearSession`) و `queryClient.clear()`.
- **اصلاح دکمه ورود با Gmail (`LoginView.tsx`, `login/page.tsx`):**
  - تغییر عنوان دکمه گوگل به **«ورود با Gmail»** به همراه لوگوی استاندارد Gmail.
- **یکدست‌سازی فارسی و حذف کدهای مستنداتی داخلی (`src/lib/labels.ts` و کلیه Viewها):**
  - حذف کدهای داخلی مانند `(M32)`, `(X14)`, `(G01–G04)`, `(O01–O05)`, `(V01–V07)`, `(S01–S05)`, `(A01–A12)` و وضعیت‌های خام انگلیسی (`HELD_IN_ESCROW`, `READ_ONLY`, `STORE_DISPUTE`, `CONNECTING`, `APPROVED`, `PENDING` و ...) از تمام عنوان‌ها، تب‌ها، مودال‌ها و بج‌های قابل مشاهده کاربر با مترجم متمرکز `src/lib/labels.ts`.
- **تایید گیت نهایی:**
  - بررسی انطباق `Thin View` در `src/components` و `src/app`: `0` مورد نقض.
  - `npm run typecheck`: موفق (`Exit code 0`).
  - `npm run lint`: موفق (`Exit code 0`, `0 warnings/errors`).
  - `npm run build`: موفق (`Exit code 0`, ۵۰/۵۰ صفحه استاتیک + مسیرهای داینامیک).

### دور سوم — پالایش چیدمان خانه، پروفایل گرد، تصاویر واقعی و حذف گزینه‌های شلوغ‌کننده
- **به‌روزرسانی تصاویر واقعی (`public/images/*.png` و کل صفحات):**
  - استخراج تصاویر باکیفیت و بدون متن از خروجی‌های نهایی فیگما و تصاویر ارسالی کاربر (`hero-arena.png`, `venue-gaming.png`, `venue-futsal.png`, `shop-gear.png`, `trophy-compete.png`, `avatar-cyber.png`, `avatar-pro.png`) و جایگزینی تصاویر قبلی در `AuthShell`، خانه بازیکن، لندینگ، رقابت، کلکسیون، لیدربرد، تیم‌ها، جزئیات مجموعه و آنبوردینگ.
- **حذف دکمه «مجموعه‌دار هستید؟ ثبت سالن» در جستجوی نقش بازیکن (`VenuesDiscoveryView.tsx`, `useVenuesPage.ts`):**
  - عدم نمایش این دکمه زمانی که کاربر در نقش `PLAYER` قرار دارد تا صفحه جستجو و کشف مجموعه‌ها خلوت و متمرکز بماند.
- **محدودسازی نمایش تغییر نقش به کاربران چندنقشه (`TopBar.tsx`, `PlayerShell.tsx`, `ConsoleShell.tsx`, `OperatorShell.tsx`, `NotificationsView.tsx`, `PlayerHomeView.tsx`):**
  - کنترل نمایش دکمه/منوی انتخاب نقش با شرط `availableRoles.length > 1`؛ کاربران تک‌نقشه گزینه تغییر نقش نمی‌بینند.
- **پالایش کارت پاسپورت بازیکن (`ProfilePassportView.tsx`, `useProfilePassportPage.ts`):**
  - گرد کردن کامل تصویر پروفایل بازیکن (`rounded-full`) با قاب نئونی بنفش و به‌روزرسانی آواتارهای لیست‌ها و آنبوردینگ.
  - انتقال گزینه‌های «ویرایش» و «خروج» به صورت دکمه‌های کوچک و ظریف روی گوشه بالای کارت پاسپورت و حذف کامل کارت «نشست حساب کاربری» در پایین صفحه پروفایل.
  - اصلاح شرط نمایش «تنظیمات فعال محافظت خانواده» به‌طوری‌که در صورت نبود اتصال واقعی و فعال سرپرستی نمایش داده نشود.
- **افزودن ریل فشرده «فروشگاه» و فروشگاه‌های تاییدشده در خانه بازیکن (`usePlayerHomePage.ts`, `PlayerHomeView.tsx`):**
  - اضافه شدن ریل افقی کارت‌های فشرده فروشگاه (عنوان، تصویر مربعی و قیمت/دسترسی سریع به `/shop`) به همراه نوار «فروشگاه‌های تاییدشده» در صفحه خانه (`/home`).
- **تایید گیت نهایی:**
  - `npm run typecheck`: موفق (`Exit code 0`).
  - `npm run lint`: موفق (`Exit code 0`, `0 warnings/errors`).
  - `npm run build`: موفق (`Exit code 0`، ۵۰/۵۰ صفحه استاتیک + مسیرهای داینامیک).

### دور چهارم — اصلاح لاگین و هدایت نقش ادمین، رفع باگ چیدمان KPI، و تکمیل منوهای ۱۲گانه کنسول سوپرادمین (`A01–A12`)
- **اصلاح جریان احراز هویت و هدایت هوشمند نقش‌ها (`workspace.ts`, `useLoginPage.ts`, `useVerifyPage.ts`, `usePasswordLoginModal.ts`, `useOnboardingPage.ts`):**
  - افزودن `getPrimaryWorkspaceForUser`, `getDefaultRouteForUser` و `isManagementUser` در `workspace.ts` و بروزرسانی خودکار `activeRole` هنگام ورود کاربر جدید تا `ROLE_ADMIN`، `ROLE_VENUE_OWNER` و `ROLE_VENUE_OPERATOR` مستقیماً به کنسول اختصاصی خود (`/admin`, `/venue`, `/operator`) هدایت شوند و هرگز به `/onboarding` یا پروفایل گیمر نفرستند.
  - افزودن گارد دسترسی `useConsoleAccessGuard` در `ConsoleShell` و `OperatorShell` برای هدایت کاربران احرازنشده به `/login?next=...` و نمایش صفحه محدودیت دسترسی در صورت نداشتن نقش مجاز.
- **رفع باگ تودرتو شدن گرید کارت‌های KPI (`ConsoleShell.tsx`):**
  - حذف گرید اضافی `grid-cols-4` دور `kpiStrip` در `ConsoleShell` که باعث جمع‌شدن هر ۴ کارت KPI در یک ستون در نمای ادمین، مالک مجموعه و فروشنده می‌شد.
- **بازطراحی منوهای ۱۲گانه کنسول مدیریت مطابق `A01–A12` و افزودن تعریف مجموعه (`admin-nav.ts`, `AdminOverviewView.tsx`, `AdminModerationView.tsx`, `AdminFinanceView.tsx`, `AdminSystemView.tsx`):**
  - تکمیل سایدبار ۱۲تایی هماهنگ با طراحی فیگما با همگام‌سازی پارامتر `?tab=...` و `<Suspense>` روی صفحات `/admin/*`.
  - تقویت نرمال‌سازی `apiGet` و `apiGetPaged` در `api-client.ts` برای پشتیبانی از خروجی‌های `PagedResponse`، `SpringPage` و آرایه‌های مستقیم، به همراه نمایش پیام خطا و دکمه «تلاش مجدد» در کلیه صفحات ادمین.
  - افزودن فرم کامل **«تعریف و ثبت مستقیم مجموعه جدید»** (`createVenue` + تایید فوری و نشان خانواده) و **«ثبت قرارداد تجاری»** (`createVenueContract`) در کنسول ادمین به همراه فیلتر وضعیت صف تایید درخواست‌های مجموعه (`ALL`, `PENDING`, `APPROVED`, `REJECTED`) و جایگزینی `No-Show` با «پردازش عدم حضور».
- **تایید گیت نهایی:**
  - انطباق `Thin View` در `src/components` و `src/app`: `0` مورد نقض.
  - `npm run typecheck`: موفق (`Exit code 0`).
  - `npm run lint`: موفق (`Exit code 0`, `0 warnings/errors`).
  - `npm run build`: موفق (`Exit code 0`، ۵۰/۵۰ صفحه استاتیک + تمامی مسیرهای داینامیک).

---

### دور پنجم — یکپارچه‌سازی API ثبت‌نام همکاران (`VENUE` و `STORE`) در لندینگ و پنل ادمین
- **به‌روزرسانی قرارداد تایپ‌ها، لیبل‌ها و سرویس‌ها (`enums.ts`, `venue.ts`, `labels.ts`, `query-keys.ts`, `venue.service.ts`, `useVenueBookingQueries.ts`):**
  - جایگزینی کامل اندپوینت‌ها و مدل‌های منسوخ `/venues/registration-requests` و `/admin/venue-registrations*` با قرارداد یکپارچه `partner-registrations`:
    - عمومی (`permitAll`): `POST /api/v1/partner-registrations` از طریق `useSubmitPartnerRegistrationMutation`.
    - ادمین (`ROLE_ADMIN`): `GET /api/v1/admin/partner-registrations` (با فیلترهای `requestType`، `status`، `cityId`، `search`، `sort`)، `GET /api/v1/admin/partner-registrations/{id}`، `POST /api/v1/admin/partner-registrations/{id}/approve` (برگشت `PartnerRegistrationResponse` شامل `createdVenueId` یا `createdStoreId`) و `POST /api/v1/admin/partner-registrations/{id}/reject`.
  - افزودن `RegistrationTypeEnum`، `CreatePartnerRegistrationRequest`، `PartnerRegistrationFilter`، `RejectPartnerRegistrationRequest`، `PartnerRegistrationResponse` و توابع مترجم `translateRegistrationType`، `translateVenueCategory` و `translateStoreCategory`.
- **فرم عمومی یکپارچه لندینگ (`useVenueRegisterPage.ts`, `VenueRegisterView.tsx`, `LandingView.tsx`, `LandingShell.tsx`, `/venues/register`):**
  - اتصال کارت B2B لندینگ (`شروع همکاری`) به مسیر عمومی `ROUTES.VENUE_REGISTER` (`/venues/register`).
  - پیاده‌سازی سوییچر گام اول برای انتخاب نوع کسب‌وکار (`VENUE` مجموعه بازی/ورزشی یا `STORE` فروشگاه تجهیزات و کالا) با تغییر پویا در عنوان و فیلدها و حذف کامل فیلدهای غیرمرتبط از Payload ارسالی.
  - نمایش مستقیم پیام‌های خطای ۴۲۲/۴۰۹ سرور (`resolveErrorMessage`) درون فرم و نمایش کارت تایید با نام کسب‌وکار و نوع همکار پس از ثبت موفق (`201 Created`).
- **صف مدیریت همکاران و مودال جزئیات در پنل ادمین (`useAdminOverviewPage.ts`, `AdminOverviewView.tsx`, `admin-nav.ts`):**
  - افزودن فیلتر نوع (`همه / مجموعه / فروشگاه`)، فیلتر وضعیت، جستجو، مرتب‌سازی (`createdAt`، `businessName`، `applicantName`، `requestType`، `status`) و فیلتر استان/شهر.
  - افزودن بج نوع درخواست (`مجموعه` / `فروشگاه`) روی کارت‌ها، مودال **«جزئیات درخواست»** با واکشی از `getAdminPartnerRegistrationById` (نمایش فیلدهای اختصاصی `VENUE` یا `STORE`) و نمایش لینک دسترسی مستقیم به بخش مدیریت مجموعه یا فروشگاه ایجادشده (`createdVenueId` / `createdStoreId`) پس از تایید.
- **تایید گیت نهایی:**
  - جستجوی ارجاعات قدیمی (`venue-registrations` / `registration-requests`): `0` مورد باقیمانده.
  - انطباق `Thin View` در `src/components` و `src/app`: `0` مورد نقض.
  - `npm run typecheck`: موفق (`Exit code 0`).
  - `npm run lint`: موفق (`Exit code 0`, `0 warnings/errors`).
  - `npm run build`: موفق (`Exit code 0`، ۵۰/۵۰ صفحه استاتیک + مسیرهای داینامیک).

---

### دور ششم — حذف `ROLE_SUPER_ADMIN`، یکسان‌سازی هدر و گاردهای ادمین، نقشه و لوکیشن، پوش نوتیفیکیشن PWA و پاکسازی کدهای مرده
- **حذف کامل `ROLE_SUPER_ADMIN` / `سوپرادمین` و یکپارچه‌سازی روی `ROLE_ADMIN` (`مدیر کل`):**
  - بررسی مخزن بک‌اند (`D:\projects\hamharif`): `UserRoleEnum`، `SecurityConfig` و اسکریپت‌ها فاقد `ROLE_SUPER_ADMIN` هستند (تنها تست `QuestControllerIntegrationTest.java` عدم وجود آن را بررسی می‌کند).
  - در فرانت‌اند کلیه برچسب‌ها و متادیتاهای «سوپرادمین» در صفحات `/admin*`، `AdminOverviewView`، `AdminFinanceView`، `AdminModerationView`، `AdminSystemView`، `useWorkspace.ts` و `useAdminOverviewPage.ts` به `مدیر کل` / `کنسول مدیریت` تغییر یافتند.
- **یکسان‌سازی هدر پنل ادمین و رفع ریدایرکت ناخواسته به نمای بازیکن (`ConsoleShell.tsx`, `WorkspaceAwareShell.tsx`, `PlayerShell.tsx`, `workspace.ts`, `useShellNavigation.ts`, `SupportView.tsx`, `NotificationsView.tsx`, `ChatView.tsx`):**
  - یکسان‌سازی هدر و سایدبار کنسول مدیریت در تمام صفحات ادمین (حذف سوییچر شعبه/نام سالن از هدر ادمین، هدایت لوگوی کنسول به ریشه کنسول `/admin`، و اتصال دکمه‌های هدر و پشتیبانی به `/notifications` و `/admin/system?tab=support` به‌جای `/chat` و `/support` بازیکن).
  - اصلاح `deriveAvailableWorkspaces` و افزودن `resolveSafeNextRoute` در `workspace.ts` تا نقش `ROLE_ADMIN` صرفاً محیط `ADMIN` داشته باشد و در ورود (`useLoginPage`, `useVerifyPage`) یا گارد `usePlayerAccessGuard` به نمای بازیکن یا صفحات غیرمجاز هدایت نشود.
  - ایجاد `WorkspaceAwareShell` و `useWorkspaceShellContext` برای صفحات مشترک (`/support`، `/notifications`، `/chat`) تا کاربر مهمان در `LandingShell`، مدیر کل در `ConsoleShell` ادمین، اپراتور در `OperatorShell` و بازیکن در `PlayerShell` بماند و پس از ثبت تیکت یا ورود، بازگشت به نمای بازیکن رخ ندهد.
- **لوکیشن کاربر و نقشه تعاملی سبک (`useGeolocation.ts`, `useVenueMap.ts`, `VenueMap.tsx`, `useVenuesPage.ts`, `VenuesDiscoveryView.tsx`, `VenueDetailView.tsx`, `useProfilePassportPage.ts`):**
  - پیاده‌سازی هوک متمرکز `useGeolocation` با مدیریت مجوزها (`prompt`/`granted`/`denied`/`unsupported`) و خطاهای بومی‌سازی‌شده فارسی، و اتصال آن به فیلتر «نزدیک‌ترین به من» (`latitude`, `longitude`, `maxDistanceKm`) در کشف مجموعه‌ها و ویرایش پروفایل.
  - پیاده‌سازی کامپوننت سبک `VenueMap` (نمایش کاشی‌های OpenStreetMap روی شبکه برداری تیره به‌عنوان fallback آفلاین، کنترل بزرگنمایی/بازنشانی، موقعیت کاربر، پین‌های کلیک‌پذیر با فاصله تقریبی و دسترسی سریع به رزرو/مسیریابی) در کشف مجموعه‌ها و جزئیات مجموعه.
- **پوش نوتیفیکیشن PWA (`public/sw.js`, `usePushNotifications.ts`, `NotificationsView.tsx`, `useNotificationsPage.ts`):**
  - افزودن رویدادهای `push` و `notificationclick` به `public/sw.js`، پیاده‌سازی هوک `usePushNotifications` هماهنگ با `/notifications/devices/register` و `/unregister` و پاکسازی خودکار توکن دستگاه هنگام خروج از حساب.
- **بهینه‌سازی و حذف کدهای مرده:**
  - حذف فایل‌ها و هوک‌های بدون استفاده `PwaInstallSheet.tsx`، `SplashScreenOverlay.tsx`، `WorkspaceSwitcherModal.tsx` و `useSystemSheets.ts` و اشتراک‌گذاری کوئری کش‌شده `usePlayerAvatarQuery` به جای فراخوانی‌های تکراری در هدر، خانه و پروفایل، و شرطی‌سازی `useMyBookingsQuery` به وضعیت احراز هویت.
- **سرویس‌های نیازمند پیاده‌سازی/تکمیل در بک‌اند (`D:\projects\hamharif`):**
  1. ذخیره و ویرایش پروفایل کاربر و مختصات مکانی (`PATCH /api/v1/auth/me` یا `PATCH /api/v1/players/me/profile` برای `displayName`, `birthDate`, `bio`, `provinceId`, `cityId`, `districtId`, `latitude`, `longitude`).
  2. تشخیص خودکار شهر/محله از مختصات GPS (`GET /api/v1/geo/reverse-geocode?lat=...&lng=...`).
  3. پشتیبانی استاندارد Web Push (VAPID): اندپوینت عمومی `GET /api/v1/notifications/push/vapid-public-key` و پذیرش آبجکت `PushSubscription` (`endpoint`, `p256dh`, `auth`) در `DeviceTokenController` / `PushNotificationPort` در کنار FCM.
  4. ارسال و مدیریت پوش نوتیفیکیشن از پنل ادمین (`POST /api/v1/admin/notifications/broadcast` و ارسال پوش تست).
  5. اندپوینت تجمیعی داشبورد ادمین (`GET /api/v1/admin/dashboard/summary`) برای دریافت یکجای شمارنده‌های KPI به‌جای ۴ فراخوانی جداگانه.
- **تایید گیت نهایی:**
  - جستجوی ارجاعات `SUPER_ADMIN|سوپرادمین`: `0` مورد باقیمانده.
  - انطباق `Thin View` در `src/components` و `src/app`: `0` مورد نقض.
  - `npm run typecheck`: موفق (`Exit code 0`).
  - `npm run lint`: موفق (`Exit code 0`, `0` warnings/errors).
  - `npm run build`: موفق (`Exit code 0`، ۵۰/۵۰ صفحه استاتیک + تمامی مسیرهای داینامیک).


---

### دور هفتم — مهاجرت کامل پروفایل سالن به شناسه UUID (`/venues/[id]`) و حذف اندپوینت منسوخ `slug`
- **تغییر روت‌ها، سرویس‌ها و کوئری‌های مجموعه (`routes.ts`, `query-keys.ts`, `venue.service.ts`, `useVenueBookingQueries.ts`):**
  - تغییر `ROUTES.VENUE_DETAIL(id)` و `ROUTES.VENUE_BOOK(id)` به مسیرهای مبتنی بر UUID (`/venues/${id}` و `/venues/${id}/book`).
  - حذف کامل `getVenueBySlug`، `useVenueBySlugQuery` و `VENUE_BY_SLUG` و تثبیت واکشی پروفایل سالن روی اندپوینت عمومی استاندارد `GET /api/v1/venues/{id}` (`useVenueByIdQuery`).
  - افزودن هوک‌های اختصاصی `useVenueResourcesQuery`، `useVenueGamesQuery` و `useVenueHappyHourQuery` در کنار `useVenueSlotsQuery` و `useVenueReviewsQuery` برای فراخوانی هم‌زمان ۵ ساب‌اندپوینت سالن با `id` (UUID).
- **مسیرهای App Router و حفظ SEO / JSON-LD (`src/app/(player)/venues/[id]/page.tsx`, `[id]/book/page.tsx`, `sitemap.ts`):**
  - انتقال صفحات `/venues/[slug]` و `/venues/[slug]/book` به `/venues/[id]` و `/venues/[id]/book` و حذف پوشه قدیمی `[slug]`.
  - واکشی `VenueResponse` از `GET /api/v1/venues/{id}` و دریافت متادیتا و `JSON-LD` سئو از `GET /api/v1/seo/venues/${venue.slug}` با بهره‌گیری از `VenueResponse.slug` (همراه با ریدایرکت ایمن لینک‌های قدیمی اسلاگ به مسیر UUID از طریق جستجوی لیست عمومی `/venues`).
  - بروزرسانی `sitemap.ts` به آدرس‌های `/venues/${venue.id}`.
- **بروزرسانی هوک‌ها و ویوهای Thin View (`useVenueDetailPage.ts`, `VenueDetailView.tsx`, `useVenueBookPage.ts`, `VenueBookView.tsx`, `useCreateChallengePage.ts`, `useLandingPage.ts`, `LandingView.tsx`, `PlayerHomeView.tsx`, `VenuesDiscoveryView.tsx`, `VenueMap.tsx`, `EventDetailView.tsx`, `AdminOverviewView.tsx`, `HoldExpiredModal.tsx`):**
  - انتقال کلیه لینک‌ها و ناوبری کارت‌های سالن، نقشه، ایونت، چالش، پیشنهاد سانس جایگزین و جدول ادمین به `venue.id`.
  - اتصال ۵ ساب‌اندپوینت `/venues/{id}/resources`، `/games`، `/available-slots`، `/happy-hour` و `/reviews` در `useVenueDetailPage` و نمایش بازی‌های پشتیبانی‌شده، سانس‌های آزاد امروز و ساعت خوش در `VenueDetailView`.
- **تایید گیت نهایی:**
  - جستجوی فراخوانی‌های منسوخ (`getVenueBySlug` / `useVenueBySlugQuery` / `VENUE_BY_SLUG` / `/venues/slug`): `0` مورد استفاده کدی.
  - انطباق `Thin View` در `src/components` و `src/app`: `0` مورد نقض.
  - `npm run typecheck`: موفق (`Exit code 0`).
  - `npm run lint`: موفق (`Exit code 0`, `0 warnings/errors`).
  - `npm run build`: موفق (`Exit code 0`، ۵۰/۵۰ صفحه استاتیک + تمامی مسیرهای داینامیک شامل `/venues/[id]` و `/venues/[id]/book`).

---

### دور هشتم — یکپارچه‌سازی ساختار پروژه (D:\projects\hamharif\frontend) و تجمیع مستندات (D:\projects\hamharif\docs)
- **تجمیع مستندات مرجع در D:\projects\hamharif\docs:**
  - تایید و حفظ D:\projects\hamharif\docs\FRONTEND_API_CONTRACT.md به‌عنوان مرجع واحد قرارداد API/WebSocket پس از تطبیق با  2-backend-api-and-ws-contract.md.
  - انتقال ۹۴ فایل تصویر igma-exports به D:\projects\hamharif\docs\05-ui-ux-design\figma-exports و ثبت  1-frontend-architecture-and-ux-guide.md در D:\projects\hamharif\docs\05-ui-ux-design\03-frontend-architecture-and-ux-guide.md با حفظ نسخه به‌روزتر  1-ui-ux-api-and-domain-service-catalog.md.
  - تضمین حضور use-case-catalog.md و use-case-specifications.md در D:\projects\hamharif\docs\ (در کنار مسیر docs/02-domain-analysis/).
- **انتقال پروژه فرانت‌اند به D:\projects\hamharif\frontend و پاکسازی ارجاعات قدیمی:**
  - انتقال کامل کد، تنظیمات، PROGRESS_LOG.md، ENGINEERING_RULES.md، .git اختصاصی فرانت‌اند و 
ode_modules به D:\projects\hamharif\frontend بدون ایجاد تغییر در D:\projects\hamharif\backend.
  - بروزرسانی کلیه ارجاعات handoff/ و  2-backend-api-and-ws-contract.md در کامنت‌ها و مستندات فرانت‌اند به مسیر ../docs/ و حذف پوشه قدیمی D:\projects\hamharif-frontend\handoff.
- **تایید ساخت و اجرای سرور در مسیر جدید:**
  - 
pm run typecheck: موفق (Exit code 0).
  - 
pm run lint: موفق (Exit code 0,   خطا و هشدار).
  - 
pm run build: موفق (Exit code 0، ۵۰/۵۰ صفحه استاتیک + مسیرهای داینامیک).
  - بررسی اجرای سرور تولید (
ext start روی پورت موقت): پاسخ 200 OK در مسیرهای /, /venues/register و /admin و توقف ایمن پس از تست.
