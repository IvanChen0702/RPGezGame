# 561 驗證紀錄

- `node tools/tests/chaos561.cjs`：45 項機制檢查，含半血邊界、實際傷害路徑、原復活協調器、冷卻自然倒數後重置、終焉回合鉤點、完美通關條件。
- `node tools/tests/chaos558.cjs`：既有 66–68 關全部通過。
- `node tools/tests/golden-armor552.cjs`：共用傷害／治療、持續傷害、吸血、護盾、反傷、禁療／詛咒及競技場回歸通過。
- `node tools/tests/chaos561-ui.cjs`：1280×900 與 390×844 戰鬥畫面，專屬圖解析成功、朝向左、沒有瀏覽器腳本錯誤。
- `node tools/tests/title561.cjs`：128×28、動畫前後文字位置不變、底圖不重用舊款、減少動態支援。
- `python3 tools/package_site.py`：999 個公開檔案；素材引用檢查通過。

本機模擬未使用玩家帳號或改動玩家存檔；正式發布後另驗證 API 的新增企劃及公開素材雜湊。
