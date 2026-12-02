# 試算表仍要求 BoxingUnlockFloor

使用者截圖的錯誤為「企劃驗證未通過：缺少遊戲設定：BoxingUnlockFloor」。這表示執行中的驗證器仍含退役拳擊機設定的必填檢查；不能據此判定其他企劃資料有錯。

目前 main 的 `tools/planning/maintenance482.gs` 已移除這項要求。網站更新不會更新 Google Apps Script；只貼入獨立的清理／資源同步 helper，也不會替換主程式內的舊驗證器。尚未取得使用者 Apps Script 原始碼，無法區分是整份主程式尚未換版，或另有舊檔案覆蓋定義。

## 處理方式

不要為繞過錯誤將 `BoxingUnlockFloor` 填回 GameConfig，也不要停用全部企劃驗證。

## 本機核對

- 最新完整 GS 語法解析通過。
- 實際執行 GS 中的 RPG411 驗證器：沒有 BoxingUnlockFloor 的 65 關合成企劃通過；刪除仍使用的 WorldBossUnlockFloor 後正確拒絕。
- 未讀取或變更使用者的 Apps Script、試算表、憑證、排程與正式企劃；完整工作簿是否另有錯誤，需更新 GS 後執行驗證確認。
