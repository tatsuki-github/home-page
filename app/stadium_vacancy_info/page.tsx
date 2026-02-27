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
              className={`mt-4 mr-2 px-5 py-2.5 rounded-lg text-sm font-semibold min-h-[44px] transition-all duration-200 ${
                selectedStadium === key
                  ? 'bg-[var(--green-600)] text-white'
                  : 'bg-[var(--neutral-100)] text-[var(--neutral-700)] hover:bg-[var(--neutral-200)]'
              }`}
              style={{ boxShadow: selectedStadium === key ? 'var(--shadow-md)' : 'var(--shadow-sm)' }}
            >
              {STADIUMS[key].name}
            </button>
          ))}
        </div>
        
        <h3 className="text-xl md:text-2xl mt-8 mb-4">{stadium.name}</h3>
        
        <div className="googleCalendar mb-8">
          <iframe
            src={`https://calendar.google.com/calendar/embed?src=${stadium.calendarId}&ctz=Asia%2FTokyo`}
            title={`${stadium.name}の空き情報カレンダー`}
            style={{ border: 0 }}
            width="100%"
            height="600"
            className="w-full h-[400px] md:h-[600px]"
          />
        </div>
        
        <a
          href="https://drive.google.com/file/d/12Z-pHHT5F_RIzIsw9EcxbKIDocdTXwoO/view?usp=share_link"
          download
          className="inline-flex items-center justify-center mt-6 px-6 py-3 bg-[var(--mustard-500)] text-white rounded-lg text-sm font-semibold min-h-[44px] transition-all duration-200 hover:bg-[var(--mustard-600)] hover:-translate-y-0.5 active:translate-y-0"
          style={{ boxShadow: 'var(--shadow-sm)' }}
        >
          PDFのダウンロード
        </a>
      </main>
    </div>
  );
}
