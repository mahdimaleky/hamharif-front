/**
 * Localized Persian fallback messages for backend domain error keys (Section 1.5).
 * Backend responses already localize `ErrorResponse.message` when `Accept-Language: fa` is sent;
 * this map provides safe client-side fallbacks when offline or when a raw errorKey is returned.
 */
export const ERROR_KEY_MESSAGES: Record<string, string> = {
  // Auth & OTP
  'error.otp.rate_limit_exceeded': 'تعداد درخواست کد تایید بیش از حد مجاز است. لطفاً کمی بعد دوباره تلاش کنید.',
  'error.otp.invalid_or_expired': 'کد تایید معتبر نیست یا منقضی شده است.',
  'error.auth.invalid_refresh_token': 'نشست شما منقضی شده است. لطفاً دوباره وارد شوید.',

  // Subscriptions & Quotas
  'error.subscription.daily_online_match_limit_reached': 'سهمیهٔ روزانه مسابقات آنلاین رایگان شما تکمیل شده است.',
  'error.subscription.quota_exceeded': 'سهمیه پلن فعلی شما به پایان رسیده است.',
  'error.subscription.feature_not_allowed': 'این قابلیت در پلن فعلی شما فعال نیست.',
  'error.subscription.cannot_host_tournaments': 'برگزاری تورنمنت نیازمند پلن حرفه‌ای مجموعه است.',

  // Bookings & Open Lobbies
  'error.booking.hold_expired': 'مهلت ۱۰ دقیقه‌ای قفل سانس تمام شد. لطفاً سانس را دوباره انتخاب کنید.',
  'error.booking.slot_already_taken': 'این سانس هم‌اکنون توسط کاربر دیگری رزرو شده است.',
  'error.booking.check_in_window_invalid': 'زمان پذیرش (۱۵ دقیقه قبل تا ۳۰ دقیقه بعد از شروع) معتبر نیست.',
  'error.booking.qr_invalid': 'کد QR رزرو نامعتبر است.',
  'error.booking.capacity_exceeded': 'ظرفیت ایستگاه یا سانس انتخاب‌شده تکمیل است.',
  'error.booking.lobby_full': 'ظرفیت لابی دنگی تکمیل شده است.',
  'error.booking.lobby_cancellation_expired': 'مهلت خروج بدون جریمه از لابی (تا ۲ ساعت پیش از شروع سانس) گذشته است.',
  'error.booking.cannot_cancel': 'امکان لغو این رزرو در وضعیت فعلی وجود ندارد.',

  // Billing & Store
  'error.billing.wallet_insufficient_balance': 'موجودی کیف پول برای انجام این تراکنش کافی نیست.',
  'error.billing.settlement_amount_below_minimum': 'مبلغ درخواستی کمتر از حداقل مجاز تسویه است.',
  'error.store.insufficient_available_balance': 'موجودی قابل برداشت فروشگاه کافی نیست.',
  'error.order.insufficient_stock': 'موجودی کالا برای تعداد درخواستی کافی نیست.',

  // Matches & Casual
  'error.match.payment_deadline_expired': 'مهلت ۱۵ دقیقه‌ای پرداخت سهم مسابقه به پایان رسیده است.',
  'error.match.revenge_window_expired': 'فرصت ۳۰ دقیقه‌ای دوئل انتقام به پایان رسیده است.',
  'error.match.dispute_window_expired': 'مهلت ۲۴ ساعته ثبت اعتراض به نتیجه مسابقه گذشته است.',
  'error.match.memorial_requires_completed_match': 'ثبت تصویر یادگاری فقط پس از تکمیل مسابقه مجاز است.',

  // Chat Guard
  'error.chat.prohibited_content':
    'ارسال شماره شبا (IR)، شماره کارت بانکی، شماره تماس مستقیم یا لینک در گفت‌وگو مجاز نیست.',
  'error.chat.conversation_blocked': 'امکان ارسال پیام در این گفت‌وگو مسدود شده است.',
  'error.chat.conversation_closed': 'این گفت‌وگو بسته شده و فقط قابل مشاهده است.',
  'error.chat.rate_limit_exceeded': 'سرعت ارسال پیام بیش از حد مجاز است. لطفاً چند لحظه صبر کنید.',

  // Guardian & Minors
  'error.guardian.mandatory_supervision_required': 'برای بازیکنان زیر ۱۲ سال اتصال به حساب والد الزامی است.',
  'error.guardian.venue_not_family_approved': 'این مجموعه دارای تأییدیه محیط خانوادگی نیست.',
  'error.guardian.spending_cap_exceeded': 'سقف هزینه مجاز تعیین‌شده توسط والد تکمیل شده است.',
  'error.guardian.play_time_limit_exceeded': 'سقف زمان بازی روزانه یا هفتگی تعیین‌شده توسط والد تکمیل شده است.',
  'error.guardian.booking_approval_required': 'این رزرو نیازمند تأیید والد/سرپرست است.',

  // Loyalty & Spectator Events
  'error.loyalty.daily_ticket_already_claimed': 'بلیت رایگان پیش‌بینی امروز قبلاً دریافت شده است.',
  'error.loyalty.no_active_daily_ticket': 'بلیت فعال پیش‌بینی روزانه ندارید.',
  'error.event.tier_sold_out': 'ظرفیت این جایگاه بلیت به اتمام رسیده است.',
  'error.event.ticket_already_used': 'این بلیت قبلاً در گیت ورودی اسکن و استفاده شده است.',
  'error.event.invalid_qr_signature': 'امضای دیجیتال QR بلیت نامعتبر است.',

  // Attachments
  'error.attachment.empty_file': 'فایل انتخاب‌شده خالی است.',
  'error.attachment.file_too_large': 'حجم فایل بیش از سقف مجاز است.',
  'error.attachment.invalid_mime_type': 'فرمت فایل انتخاب‌شده پشتیبانی نمی‌شود.',
  'error.attachment.entity_required': 'مشخصات موجودیت هدف برای پیوست فایل الزامی است.',
  'error.attachment.max_count_exceeded': 'تعداد فایل‌های مجاز به حداکثر رسیده است.',
  'error.attachment.primary_not_supported': 'تعیین تصویر اصلی برای این نوع فایل پشتیبانی نمی‌شود.',

  // Generic HTTP
  NETWORK_ERROR: 'ارتباط با سرور برقرار نشد. لطفاً اتصال اینترنت خود را بررسی کنید.',
  UNKNOWN_ERROR: 'خطای غیرمنتظره‌ای رخ داد. لطفاً دوباره تلاش کنید.',
};

