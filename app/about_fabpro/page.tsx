import Image from 'next/image';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FABPRO.jpについて | FABPRO',
  description: 'FABPRO.jpについて',
};

// XMLから取得したHTMLコンテンツ（Gutenbergブロックコメントを削除済み）
const htmlContent = `
<div style="height:20px" aria-hidden="true" class="wp-block-spacer"></div>

<h3 class="wp-block-heading has-text-align-left has-background" style="background-color:#69ad89; padding: 12px; color: white; margin: 0;">コンセプト</h3>

<div style="height:24px" aria-hidden="true" class="wp-block-spacer"></div>

<p>福岡の陸上競技・ランニング情報をまるっと詰め込んだ「かゆいところ」にも手が届くサイト</p>

<div style="height:48px" aria-hidden="true" class="wp-block-spacer"></div>

<div style="height:20px" aria-hidden="true" class="wp-block-spacer"></div>

<h3 class="wp-block-heading has-background" style="background-color:#69ad89; padding: 12px; color: white; margin: 0;">このサイトを作った理由</h3>

<div style="height:24px" aria-hidden="true" class="wp-block-spacer"></div>

<p>陸上競技協会のサイトやSNSでたくさんの陸上競技・ランニングに関する情報を日々入手することができるようになりました。<br>それは本当に便利で、たくさんの有名アスリートや違う県に住むランナーを身近に感じることができるようになっています。<br>でも、</p>

<p><strong>もっともっと身近な情報があったらいいな。<br>何なら、福岡の人のためにしかならないくらい、<br>福岡の陸上競技情報が詰まったサイトがあったらいいな。</strong></p>

<p>という気持ちが強くなり、このサイトを作ることになりました。<br>自分の知っている選手が取り上げられていたり、自分の知っているランニングコースが取り上げられていたり、福岡で陸上競技・ランニングを楽しむすべての方に寄り添った情報を発信する場にしていきます。<br>まだまだ情報が足りていません。<br>皆さんで一緒にこのサイトを作り上げていくことを目指しています。</p>

<div style="height:48px" aria-hidden="true" class="wp-block-spacer"></div>

<h3 class="wp-block-heading has-background" style="background-color:#69ad89; padding: 12px; color: white; margin: 0;">スタッフ紹介</h3>

<div style="height:24px" aria-hidden="true" class="wp-block-spacer"></div>

<div class="wp-block-media-text alignwide is-stacked-on-mobile" style="grid-template-columns:30% auto; display: grid; gap: 24px; margin: 24px 0; align-items: center;">
  <figure class="wp-block-media-text__media" style="margin: 0;">
    <img src="https://fukuokarunning.blob.core.windows.net/images/DSC04135_edited-300x256.jpg" alt="" class="wp-image-873 size-medium" style="width: 100%; height: auto;" />
  </figure>
  <div class="wp-block-media-text__content">
    <p class="has-medium-font-size" style="font-size: 1.125rem; margin-bottom: 12px;"><strong>まきし</strong><br>サイトプロジェクトリーダー</p>
    <p class="has-small-font-size" style="font-size: 0.875rem; margin: 0;">得意のデザイン分野を担当するとともに、現在も市民ランナーとして真剣に競技に向き合っている。その経験や知識を活かして、高いレベルのランナーにも有用な記事の投稿を行っていく。</p>
  </div>
</div>

<div style="height:40px" aria-hidden="true" class="wp-block-spacer"></div>

<div class="wp-block-media-text alignwide is-stacked-on-mobile" style="grid-template-columns:30% auto; display: grid; gap: 24px; margin: 24px 0; align-items: center;">
  <figure class="wp-block-media-text__media" style="margin: 0;">
    <img src="https://fukuokarunning.blob.core.windows.net/images/IMG_3796-e1656307603132.jpg" alt="" class="wp-image-935 size-medium" style="width: 100%; height: auto;" />
  </figure>
  <div class="wp-block-media-text__content">
    <p class="has-medium-font-size" style="font-size: 1.125rem; margin-bottom: 12px;"><strong>たつき</strong><br>サイトプログラマー</p>
    <p class="has-small-font-size" style="font-size: 0.875rem; margin: 0;">エンジニアでプログラミングを得意とし、このサイトの開設のメインを担当。800mを得意としており、出身中学校の陸上部の外部コーチを務めるなど、陸上競技を楽しみながら、かつ速くなる方法を日々模索している。</p>
  </div>
</div>

<div style="height:40px" aria-hidden="true" class="wp-block-spacer"></div>

<div class="wp-block-media-text alignwide is-stacked-on-mobile" style="grid-template-columns:30% auto; display: grid; gap: 24px; margin: 24px 0; align-items: center;">
  <figure class="wp-block-media-text__media" style="margin: 0;">
    <img src="https://fukuokarunning.blob.core.windows.net/images/S__39387164_edited.jpg" alt="" class="wp-image-876 size-medium" style="width: 100%; height: auto;" />
  </figure>
  <div class="wp-block-media-text__content">
    <p class="has-medium-font-size" style="font-size: 1.125rem; margin-bottom: 12px;"><strong>みずき</strong><br>サイトデザイナー</p>
    <p class="has-small-font-size" style="font-size: 0.875rem; margin: 0;">まきしとともにサイトのデザインを担当。自身は学生時代、短距離からハードル、幅跳びまで広く競技に取り組んでいたが、今はたまーにジョギングする程度。ゆるーく走る楽しさをサイトを通して伝えていく。</p>
  </div>
</div>

<div style="height:40px" aria-hidden="true" class="wp-block-spacer"></div>

<div class="wp-block-media-text alignwide is-stacked-on-mobile" style="grid-template-columns:30% auto; display: grid; gap: 24px; margin: 24px 0; align-items: center;">
  <figure class="wp-block-media-text__media" style="margin: 0;">
    <img src="https://fukuokarunning.blob.core.windows.net/images/DSC06585-1-1024x1024.jpg" alt="" class="wp-image-881 size-medium" style="width: 100%; height: auto;" />
  </figure>
  <div class="wp-block-media-text__content">
    <p class="has-medium-font-size" style="font-size: 1.125rem; margin-bottom: 12px;"><strong>おかべ</strong><br>ライターリーダー</p>
    <p class="has-small-font-size" style="font-size: 0.875rem; margin: 0;">社会人ランナー。学生のキャリア支援に関心を持ち、現在はその分野に関わる仕事を行っている。それと同時に大の陸上ファンで、暇さえあれば競技場に足を運んでいる。福岡ランナーの情報にも精通しているため、地域密着型サイト作成に大きく貢献してくれそう。</p>
  </div>
</div>

<div style="height:40px" aria-hidden="true" class="wp-block-spacer"></div>

<div class="wp-block-media-text alignwide is-stacked-on-mobile" style="grid-template-columns:30% auto; display: grid; gap: 24px; margin: 24px 0; align-items: center;">
  <figure class="wp-block-media-text__media" style="margin: 0;">
    <img src="https://fukuokarunning.blob.core.windows.net/images/DSC06475-1-1024x1024.jpg" alt="" class="wp-image-880 size-medium" style="width: 100%; height: auto;" />
  </figure>
  <div class="wp-block-media-text__content">
    <p class="has-medium-font-size" style="font-size: 1.125rem; margin-bottom: 12px;"><strong>あすき</strong><br>Withlete代表</p>
    <p class="has-small-font-size" style="font-size: 0.875rem; margin: 0;">本サイトの発起人でありFABPROのアイドル。トラックレースからマラソン、クロスカントリーまで幅広くこなす。企画の考案、実施を行うことが多く、このサイトでも身体を張った情報収集が期待されている。</p>
  </div>
</div>

<div style="height:48px" aria-hidden="true" class="wp-block-spacer"></div>

<h3 class="wp-block-heading has-background" style="background-color:#69ad89; padding: 12px; color: white; margin: 0;">FABPROについて</h3>

<div style="height:24px" aria-hidden="true" class="wp-block-spacer"></div>

<div class="wp-block-media-text alignwide is-stacked-on-mobile" style="grid-template-columns:30% auto; display: grid; gap: 24px; margin: 24px 0; align-items: center;">
  <figure class="wp-block-media-text__media" style="margin: 0;">
    <img src="https://fukuokarunning.blob.core.windows.net/images/fab_newlogo_02-300x300.jpg" alt="" class="wp-image-884 size-medium" style="width: 100%; height: auto;" />
  </figure>
  <div class="wp-block-media-text__content">
    <p class="has-medium-font-size" style="font-size: 1.125rem; margin-bottom: 12px;">陸上団体「Withlete」が運営するプロジェクト<br><strong>FABPRO（福岡アスリートビックバンプロジェクト）</strong></p>
    <p class="has-small-font-size" style="font-size: 0.875rem; margin-bottom: 12px;">福岡で陸上競技・ランニングを楽しむ人たちの輪をつくるきっかけとなるビックバンを起こすべく活動中！</p>
    <p class="has-small-font-size" style="font-size: 0.875rem; margin-bottom: 12px;">月一回の練習会の実施や運動会などのイベントの企画・運営を行っています。</p>
    <p class="has-small-font-size" style="font-size: 0.875rem; margin-bottom: 12px;">FABPRO.jpはそんな私たちがつくる福岡陸上情報サイトです！</p>
    <div class="wp-block-buttons" style="margin-top: 16px;">
      <div class="wp-block-button has-custom-width wp-block-button__width-50 has-custom-font-size is-style-outline has-small-font-size">
        <a class="wp-block-button__link has-text-color wp-element-button" href="https://fabprohp.wixsite.com/withlete-fukuoka" style="color:#16875e; border: 2px solid #16875e; padding: 8px 16px; text-decoration: none; display: inline-block; border-radius: 4px;" target="_blank" rel="noreferrer noopener">Withleteが取り組む活動</a>
      </div>
    </div>
  </div>
</div>

<div style="height:20px" aria-hidden="true" class="wp-block-spacer"></div>
`;

export default async function AboutFabproPage() {
  return (
    <div className="container mx-auto flex justify-between flex-col md:flex-row">
      <main className="main w-full md:w-auto">
        <article className="main__article bg-[#f8faf9] mt-5 shadow-[2px_2px_4px_rgba(0,0,0,0.2)]">
          <div className="main__article--title p-5">
            <h2 className="text-xl">FABPRO.jpについて</h2>
          </div>
          
          <div className="main__article--thumbnail text-center">
            <Image
              src="https://fukuokarunning.blob.core.windows.net/images/fab_logo.jpg"
              alt="FABPRO"
              width={400}
              height={400}
              className="w-[80%] h-auto mx-auto"
            />
          </div>

          <div
            className="main__article--contents p-5 leading-[2em]"
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />
        </article>
      </main>
    </div>
  );
}
