# 極限挑戰永久排名與首次達階獎勵（537）

極限挑戰不再以週期計分或發放排名獎勵。永久榜採每位玩家所有已完成挑戰中的最高總傷害；同分依較早完成時間、帳號 ID 排序。榜單顯示前 100 名，自己的名次即使在榜外也可顯示。到達階數沿用全部歷史最高階數（包含已保存的進行中挑戰）。

使用者確認舊玩家可依歷史最高階重新領新獎勵。12 個新 RewardKey 位於 `tools/planning/extreme537-rewards.json`；每一筆永久限領一次，不撤回之前已發獎品。槌子進 enhancementItems、粉末及寶盒進 consumables。

## 舊機制清理

- 前端移除賽季日期、當季排行榜文字、待領排名獎勵、排名獎勵預覽、相關紅點、圖鑑取得來源及專用 CSS。
- Edge 不再呼叫競技場賽季／排名獎勵企劃；使用不帶賽季參數的 start/status/ranks 537 RPC。
- 正式資料庫刪除四個舊賽季／目錄 RPC、ExtremeSeasons130 表及 ExtremeRuns130.season_id；目錄不再有 rankRows。
- 211 筆挑戰成績完整保留，11 位玩家納入永久排名。172 筆舊領獎紀錄、舊賽季與 run metadata 移入 extreme537_archive，沒有 public/anon/authenticated/service_role 的 schema/table 權限。備份不參與正式遊戲判定。
- 歷史 migrations 與 regression baseline fixture 保留，用來追溯及驗證升級，不是正式執行中的舊功能。

## 部署順序與企劃維護

1. `20261203013903_extreme_permanent537.sql`：切換永久排名、一次性新獎勵企劃及防止舊發布回復的 guard。
2. `20261203014638_extreme_runtime537.sql`：新增不含季別參數的正式 RPC。
3. 部署 game-api（本次 version 83），回讀確認檔案相同。
4. `20261203014640_extreme_retire_weekly537.sql`：私人備份後清理舊 RPC、資料表、欄位、快取欄位及舊 claims。
5. GitHub main → Cloudflare Pages 部署前端。

已發布企劃版本 `20261203014555-extreme537`。與先前版本比較，除 ExtremeStageRewards／ExtremeRankRewards 外的企劃完全一致，競技場未變動。沒有替任何真實玩家領獎或修改物資。

Google 試算表中的來源資料仍須同步：將完整 `tools/planning/maintenance482.gs` 更新至 Apps Script，再執行「備份並套用極限挑戰新獎勵」/ `applyExtreme537()`。它先備份整份工作簿，再更新 ExtremeStageRewards、移除 ExtremeRankRewards；重跑不會覆蓋已升級後自行調整的獎勵數值。正式遊戲已由後端發布完成，不需重發才能生效。新發布 guard 會拒絕舊 RewardKey／排名獎勵，避免未更新來源資料時回滾本次內容。

## 驗證

- `node supabase/tests/extreme537.mjs`：真實 SQL / API reward adapter；跨季與跨截止日成績、同分排序、進行中排除、歷史達階、舊獎勵封鎖、永久 start/resume、重複領取、revision 衝突、stage 40、新高分、失敗回滾、發布 guard、私人 RPC 及備份權限。
- `node tools/tests/extreme537-planning.cjs`：GS 預覽、備份、12 筆資料、刪舊排名表、保留競技場、重跑及發布驗證。
- `node tools/tests/extreme537-ui.cjs`：桌面 1280、手機 390/320，三頁籤、領取／已領／未達狀態、粉末中文名稱、沒有舊排名獎勵紅點及橫向溢出。
- 79 個內嵌 JS 與 248 個 CSS 區塊解析、Edge JS module 檢查、993 檔公開站打包。
- 線上回讀：211 runs／11 ranked players、舊表及四個函式已不存在、舊 claims 為 0、私人備份不允許 API 角色存取，歷史已達階可重新領取。
- Security advisors 沒有新增 WARN/ERROR。新增三項 INFO 是私人備份表啟用 RLS 且未設 policy（預設拒絕；另已撤銷所有遊戲角色權限）。既有非本次警告未更動。

截圖及前後備份在 `/workspace/outputs/extreme537/`，不打包至網站。
