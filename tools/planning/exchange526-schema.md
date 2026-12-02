# 交換所企劃（526）

數值依使用者確認內容維護。完整維護程式為 maintenance482.gs（檔內版本 526）。
替換完整檔後先執行 previewExchange526，再執行 applyExchange526，驗證、發布並回讀。
套用前會建立整份試算表的獨立備份；移除退役模式工作表（含舊備份與 schema）、專用模組與解鎖設定。補齊新欄位與新 ID，保留既有商品的自訂價格及能力。
不要與舊完整 .gs 同時載入。原 doGet/doPost、驗證、發布、定期備份與清理保留。

| 表 | 欄位 | 用途 |
|---|---|---|
| ExchangeConfig | Key / Value | Enabled、PowderMin=2、PowderMax=5、WorldBossPowderMin=20、WorldBossPowderMax=50 |
| ExchangeRecipes | RecipeID / Enabled / DisplayOrder | 唯一配方、是否開放、排序 |
| ExchangeRecipes | CostType / CostID / CostQuantity | POWDER + gemPowder，或 GEM + GemID；正整數數量 |
| ExchangeRecipes | RewardType / RewardID / RewardQuantity | GEM、EQUIPMENT、CONSUMABLE；對應表 ID 與正整數數量 |
| Gems | GemID / Name / HP / DEF / PATK / MATK / Crit / CritDamage / EffectKey / VisualColor / Price / BossOnly | 新寶石能力 |
| WorldBossPool | BossID / Name / Weight / SkillKey / SkillParams / RewardGemID | 五名首領與各自寶石；world_raid525 使用獨立招式與 SkillParams |
| Consumables | ContentID=gemPowder / Kind=other / ShopEnabled=false | 背包「消耗品 → 其他」 |

交換只支援正式背包；迷霧專用物品不可攜出或分解成正式粉末。
粉末不進戰鬥消耗品技能欄，不自動出售。每顆寶石獨立、等機率產生粉末；一般來源 2–5 份，WorldBossPool.RewardGemID 對應來源 20–50 份。BossOnly 不用作來源判斷。
配方只消耗未鑲嵌且未鎖定／收藏的寶石。裝備使用 Equipment.BaseSockets，初始 +0。

## 世界 BOSS 招式參數

五隻使用 SkillKey=world_raid525。SkillParams 可調整 attackKind、multiplier、name、burstTurns／burstKind／burstMultiplier／burstName、extraHitsPerTurn、status（id／stacks／duration／turns）、missingHpDamageScale。未指定異常 duration 時沿用 StatusEffects；魔巫第 2、4 回合每次命中中毒 +1，首回合 1 擊，每回合 +1。幻影的缺血增傷以 BOSS 當前 HP／最大 HP 計算。

## 新寶石 EffectKey

| 寶石 | EffectKey | 規則 |
|---|---|---|
| 審判稜晶 | fx_incoming_crit_minus_10 | 受爆擊機率 −10 個百分點，最低 0% |
| 魔巫咒晶 | fx_cast_heal_maxhp_5_enemy_debuff | 施放技能且敵方有減益，恢復最大 HP 5%；沿用治療阻擋與治療加成 |
| 賽博核心 | fx_magic_reduce_per_def_100_percent_5_cap_90 | 每完整 100 當前防禦，魔法減傷 +5%，上限 90% |
| 薄暮龍心 | fx_dual_attack_per_enemy_burning_8 | 每層敵方燃燒，雙攻 +8%；層數改變或消失即重新計算 |
| 幻影英魂 | fx_oncrit_status_enemy_stun_8_1_1 | 爆擊時 8% 機率敵方暈眩一回合 |

五件指定裝備的指定寶石交換皆為各 1 顆；粉末交換為另一獨立配方，不同時收取兩種材料。

火龍寶石（cfiredragon）與傳說冒險者（starterGem）各售 100 粉末，RewardQuantity=1。六個新 ICON 已加入前端，不需在試算表填圖檔網址。
