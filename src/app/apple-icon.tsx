import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};

export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#141210',
          borderRadius: 42,
        }}
      >
        <div
          style={{
            width: 118,
            height: 108,
            borderRadius: 54,
            backgroundColor: '#C7F25A',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            gap: 12,
            paddingBottom: 26,
          }}
        >
          <div
            style={{
              width: 18,
              height: 32,
              borderRadius: 8,
              backgroundColor: '#184E3B',
            }}
          />
          <div
            style={{
              width: 18,
              height: 54,
              borderRadius: 8,
              backgroundColor: '#141210',
            }}
          />
          <div
            style={{
              width: 18,
              height: 42,
              borderRadius: 8,
              backgroundColor: '#B83B28',
            }}
          />
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
