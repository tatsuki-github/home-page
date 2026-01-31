'use client';

import { useState } from 'react';

// 競技場とカレンダーIDのマッピング
// 注: 実際のカレンダーIDは要確認
const STADIUMS = {
  hakatanomori: { name: '博多の森', calendarId: '1608' },
  heiwadai: { name: '平和台', calendarId: '1608' }, // 要確認
  honjo: { name: '本城', calendarId: '1608' }, // 要確認
  kurume_main: { name: '久留米メイン', calendarId: '1608' }, // 要確認
  kurume_sub: { name: '久留米サブ', calendarId: '1608' }, // 要確認
  ogori: { name: '小郡', calendarId: '1608' }, // 要確認
} as const;

type StadiumKey = keyof typeof STADIUMS;

export default function StadiumVacancyInfoPage() {
  const [selectedStadium, setSelectedStadium] = useState<StadiumKey>('hakatanomori');
  const stadium = STADIUMS[selectedStadium];

  return (
    <div className="container mx-auto flex justify-between flex-col md:flex-row">
      <main className="main w-full md:w-auto">
        <h2 className="main__title text-2xl md:text-3xl mb-6">今月の競技場 空き情報</h2>
        
        <div className="vacancyDiscription mt-10">
          <p>こちらでは毎月、福岡県内の陸上競技場の空き情報をまとめてお知らせいたします！</p>
          <p>なお、最新の情報は各競技場にお問い合わせください。</p>
          <small>情報の誤りによる不利益等が生じた場合にも、一切の責任を負いません。悪しからず。</small>
          <br />
          <b>掲載競技場：博多の森、平和台、本城、久留米メイン、久留米サブ、小郡</b>
          <br />
        </div>
        
        <small>以下の黄色のボタンをクリックすると、その競技場の空き情報カレンダーが表示されます！</small>
        
        <div className="studiumVacancy flex flex-wrap mt-6">
          {(Object.keys(STADIUMS) as StadiumKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedStadium(key)}
              className={`studium_switch mt-6 mr-2 px-4 py-2 rounded-[20px] text-sm font-semibold shadow-[2px_2px_4px_rgba(0,0,0,0.2)] transition-all ${
                selectedStadium === key
                  ? 'bg-[var(--color-mustard)] text-[var(--color-white)]'
                    : 'bg-[var(--color-mustard)] text-[var(--color-white)] hover:opacity-90'
              }`}
            >
              {STADIUMS[key].name}
            </button>
          ))}
        </div>
        
        <h3 className="text-xl md:text-2xl mt-8 mb-4">{stadium.name}</h3>
        
        <div className="googleCalendar mb-8">
          <iframe
            src={`https://calendar.google.com/calendar/embed?src=${stadium.calendarId}&ctz=Asia%2FTokyo`}
            style={{ border: 0 }}
            width="100%"
            height="600"
            frameBorder="0"
            scrolling="no"
            className="w-full h-[400px] md:h-[600px]"
          />
        </div>
        
        <button className="mt-6 px-4 py-2 bg-[var(--color-mustard)] text-[var(--color-white)] rounded-[20px] text-sm font-semibold shadow-[2px_2px_4px_rgba(0,0,0,0.2)]">
          <a
            href="https://drive.google.com/file/d/12Z-pHHT5F_RIzIsw9EcxbKIDocdTXwoO/view?usp=share_link"
            download=""
            className="text-inherit no-underline"
          >
            PDFのダウンロード
          </a>
        </button>
      </main>
    </div>
  );
}
