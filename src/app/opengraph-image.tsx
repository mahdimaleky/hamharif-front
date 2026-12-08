import { ImageResponse } from 'next/og';

export const alt = 'هم‌حریف | پلتفرم رزرو، رقابت و جامعه گیمینگ و ورزش';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background:
            'radial-gradient(circle at 20% 20%, rgba(163, 106, 255, 0.25), transparent 45%), radial-gradient(circle at 80% 80%, rgba(230, 49, 255, 0.22), transparent 45%), #090B18',
          color: '#F5F5FF',
          fontFamily: 'sans-serif',
          padding: '64px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '96px',
            height: '96px',
            borderRadius: '24px',
            background: 'linear-gradient(135deg, #7526E4, #962CDC)',
            color: '#F5F5FF',
            fontSize: '56px',
            fontWeight: 800,
            marginBottom: '28px',
          }}
        >
          H
        </div>
        <div
          style={{
            fontSize: '56px',
            fontWeight: 800,
            letterSpacing: '-0.02em',
            marginBottom: '16px',
          }}
        >
          HAMHARIF
        </div>
        <div
          style={{
            fontSize: '28px',
            color: '#ADB4D0',
          }}
        >
          Booking • Competitive Gaming & Sports • Escrow Store
        </div>
      </div>
    ),
    { ...size },
  );
}

