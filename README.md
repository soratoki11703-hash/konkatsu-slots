# 玉の輿スロットと初恋スロット

6つのリールを回して人生を進める、ブラウザ向けの婚活ゲームです。3回の選択とリールの出目で、物語の結末が変わります。

| 作品 | 物語 | 回転数 | 結末 |
| --- | --- | ---: | ---: |
| [玉の輿スロット](public/tamanokoshi/) | 6歳から32歳まで、自分を磨きながら進路や恋の行方を選びます。 | 12 | 25通り |
| [初恋スロット](public/first-love/) | 幼い頃に出会った相手と再会し、80歳までの人生をたどります。 | 16 | 16通り |

## 手元で遊ぶ

Python 3 があれば、リポジトリのルートで次のコマンドを実行できます。

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory public
```

ブラウザで[作品選択画面](http://127.0.0.1:8765/)を開き、遊びたい作品を選びます。終了するときはターミナルで Ctrl+C を押してください。

## コードを読む

- 作品ごとの入口は[玉の輿のHTML](public/tamanokoshi/index.html)と[初恋のHTML](public/first-love/index.html)です。
- [画面の進行](public/js/love/story-edition.js)、[抽選](public/js/love/slot-roll.js)、[選択と結末](public/js/love/story.js)は2作共通です。
- [画像](public/assets/love/)と[スタイル](public/css/)も共通フォルダーにあります。動かすときはリポジトリ全体をダウンロードしてください。
- [選択肢と全41通りの結末](docs/story-and-endings.md)には物語のネタバレが含まれます。

この共有版では[紙吹雪や光の演出](public/js/fx.js)を独自に実装しています。

## テストとビルド

Node.js 22 以降と npm を使います。追加パッケージのインストールは不要です。

```sh
npm test
npm run build
```

テストでは2作の進行、選択肢、結末への到達、素材の参照などを検証します。ビルドすると配信用の静的ファイルが `dist/` に生成されます。
