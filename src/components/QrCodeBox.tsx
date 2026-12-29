import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeBoxProps {
  url: string;
  size?: number;
}

export const QrCodeBox: React.FC<QrCodeBoxProps> = ({ url, size = 168 }) => {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(url, {
      width: size * 2,
      margin: 1,
      color: {
        dark: '#081121',
        light: '#F8FAFC',
      },
    })
      .then((res) => {
        if (active) setDataUrl(res);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [url, size]);

  if (!dataUrl) {
    return (
      <div
        className="rounded-xl bg-slate-100 flex items-center justify-center text-xs text-slate-500"
        style={{ width: size, height: size }}
      >
        QR…
      </div>
    );
  }

  return (
    <div className="p-2.5 bg-[#F8FAFC] rounded-2xl inline-block shadow-lg">
      <img
        src={dataUrl}
        alt="QR code pour rejoindre la partie"
        width={size}
        height={size}
        className="rounded-lg block"
        referrerPolicy="no-referrer"
      />
    </div>
  );
};
