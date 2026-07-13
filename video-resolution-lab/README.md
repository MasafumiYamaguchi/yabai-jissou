# 可変解像度動画プレイヤー検証

640×360から320×240へ切り替わる小さなH.264テスト動画を、次の方法で比較するためのローカルページです。

- Native `<video>` + 高さ自動
- Native `<video>` + 16:9固定枠
- 非表示の`<video>`から`canvas`へ描画
- iframe内のNative + 高さ自動
- iframe内のNative + 固定枠

## 起動

PowerShellでこのフォルダをカレントディレクトリにして、次を実行します。

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

ブラウザで <http://127.0.0.1:8765/> を開きます。

`videoWidth` / `videoHeight` と `resize`イベントを各プレイヤーの下に表示します。
