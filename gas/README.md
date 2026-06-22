Google Apps Script 範例 - Flashcards

用途
- 提供 `autofill` (GET) 端點：以伺服器端呼叫字典 API，回傳翻譯、詞性、例句、字根提示。
- 提供 `save` (POST) 端點：將單字資料儲存至 Google 試算表（若不存在則建立並將 ID 存入 Script Properties）。

部署步驟
1. 在 Google Drive 建立一個新的 Apps Script 專案，將 `Code.gs` 的內容貼上。
2. 在 Apps Script 編輯器的「專案設定」確認 `runtimeVersion` 為 V8。
3. 部署 → 新增部署 → 選擇「Web 應用程式」，設定執行者與存取權限（例如：任何人都可存取 或 僅特定使用者）。取得部署後的 URL。
4. 可在 Apps Script 的環境變數（Script Properties）手動設定 `SPREADSHEET_ID`，或第一次呼叫 `save` 時由程式自動建立試算表並存入該值。

前端呼叫範例
GET 自動填入：
```
fetch('GAS_WEBAPP_URL?action=autofill&word=journey')
  .then(r => r.json()).then(console.log)
```

POST 儲存單字（JSON body）：
```
fetch('GAS_WEBAPP_URL?action=save', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ word: 'journey', translation: '旅程', pos: 'noun', example: 'The journey was long.', root: 'jour-' })
}).then(r => r.json()).then(console.log)
```

安全性與限制
- 伺服器端會呼叫第三方 API，注意配額與回傳格式。若需要加入 API 金鑰或限制存取，請在 Apps Script 中加入驗證邏輯或使用 Cloud Endpoints。
