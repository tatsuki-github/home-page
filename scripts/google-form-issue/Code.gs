/**
 * Google フォーム → GitHub Issue 起票
 *
 * 使い方は README.md を参照。
 *  1. setGithubToken() の TOKEN を埋めて 1 回実行（実行後は TOKEN を消す）
 *  2. createIssueForm() を実行 → フォームと送信トリガーが作られる
 */

const REPO = 'tatsuki-github/home-page';

const TYPES = {
  'バグ報告': { label: 'bug', prefix: '[Bug]' },
  '機能要望・改善提案': { label: 'enhancement', prefix: '[Feature]' },
  'ドキュメント': { label: 'documentation', prefix: '[Docs]' },
  '質問': { label: 'question', prefix: '[Question]' },
};

const Q = {
  type: '種別',
  title: 'タイトル',
  body: '内容',
  steps: '再現手順（バグ報告の場合）',
  url: '対象ページのURL',
  contact: 'お名前（任意）',
};

/** GitHub トークンを Script Properties に保存する（1回だけ実行）。 */
function setGithubToken() {
  const TOKEN = ''; // fine-grained PAT（対象リポジトリの Issues: Read and write）。実行後は必ず消す
  if (!TOKEN) throw new Error('TOKEN を設定してから実行してください');
  PropertiesService.getScriptProperties().setProperty('GITHUB_TOKEN', TOKEN);
}

/** フォームを作成し、送信時トリガーを登録する。 */
function createIssueForm() {
  const form = FormApp.create('福岡ランニング ホームページ Issue起票フォーム');
  form
    .setDescription(
      'ホームページに関する不具合・要望・質問をお寄せください。' +
        '送信内容は開発用のGitHub（非公開リポジトリ）にIssueとして登録され、関係者のみが閲覧します。'
    )
    .setConfirmationMessage('送信ありがとうございます。Issueとして登録しました。')
    .setAllowResponseEdits(false)
    .setCollectEmail(false);

  form
    .addMultipleChoiceItem()
    .setTitle(Q.type)
    .setChoiceValues(Object.keys(TYPES))
    .setRequired(true);
  form.addTextItem().setTitle(Q.title).setRequired(true);
  form.addParagraphTextItem().setTitle(Q.body).setRequired(true);
  form.addParagraphTextItem().setTitle(Q.steps).setRequired(false);
  form.addTextItem().setTitle(Q.url).setRequired(false);
  form.addTextItem().setTitle(Q.contact).setRequired(false);

  ScriptApp.newTrigger('onFormSubmit').forForm(form).onFormSubmit().create();

  Logger.log('編集URL: ' + form.getEditUrl());
  Logger.log('回答URL: ' + form.getPublishedUrl());
}

/** フォーム送信時に GitHub Issue を作成する。 */
function onFormSubmit(e) {
  const answers = {};
  e.response.getItemResponses().forEach(function (r) {
    answers[r.getItem().getTitle()] = r.getResponse();
  });

  const type = TYPES[answers[Q.type]] || TYPES['質問'];
  const sections = ['## 内容\n' + answers[Q.body]];
  if (answers[Q.steps]) sections.push('## 再現手順\n' + answers[Q.steps]);
  if (answers[Q.url]) sections.push('## 対象ページ\n' + answers[Q.url]);
  if (answers[Q.contact]) sections.push('## お名前\n' + answers[Q.contact]);
  sections.push('---\n_Googleフォームから起票_');

  const token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
  if (!token) throw new Error('GITHUB_TOKEN が未設定です（setGithubToken を実行）');

  const res = UrlFetchApp.fetch('https://api.github.com/repos/' + REPO + '/issues', {
    method: 'post',
    contentType: 'application/json',
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    payload: JSON.stringify({
      title: type.prefix + ' ' + answers[Q.title],
      body: sections.join('\n\n'),
      labels: [type.label],
    }),
    muteHttpExceptions: true,
  });

  if (res.getResponseCode() !== 201) {
    throw new Error('Issue作成に失敗: ' + res.getResponseCode() + ' ' + res.getContentText());
  }
}
