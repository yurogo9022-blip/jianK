// 人物關係網資料：之後只要改這個檔
//
// nodes：人物
//   id     代號（英數字，不能重複）
//   name   顯示名稱
//   group  分類（要對應 groups 裡的名稱）
//   role   身分（顯示在名字下方，可留空）
//   desc   介紹（點人物時顯示在右側，可留空）
//   pin    固定位置 [x, y]，畫面中心是 0，-1～1 是左右／上下邊緣；不填就自動排
//   main   true＝事件主角（圓圈較大）
//   size   自訂圓圈大小（一般 18、主角 30）
//   tip    滑鼠碰到人物時跳出的說明
//   aiScore AI評價量表 -5（負面）～ +5（正面）
//   ai     AI評語（點人物後顯示在右側最下方，沒寫就不顯示）
//   dots   用幾個小點代表一群人（例：5）
//   img    頭貼圖片路徑（放在 img 資料夾，例：img/luogou.jpg）
// links：關係（source → target）
//   label  線上的短字
//   desc   關係表裡的說明
//   both   true＝雙向（不畫箭頭）
//   twoWay true＝兩端都有箭頭
//   order  事件發生順序（數字，同時發生可用同一個號碼）
//   bg     true＝事件前就存在的背景關係（不編號）
//   sub    同一個號碼裡的先後（數字越小越前面，不填＝1）
//   main   true＝事件主因（特大紅箭頭＋白框）
//   route  多個經過點 [[x,y],...]（pin 座標），線會平滑穿過每一點
//   via    兩個經過點 [[x,y],[x,y]]（pin 座標），用來畫大繞圈的線
//   color  線的顏色（不填＝預設灰）
//   curve  線的彎度（0＝直線，正負代表往兩側彎，建議 -0.4～0.4）
//   labelAt 線上文字的位置（0＝起點，1＝終點，預設 0.5）
//   labelShift 線上文字額外平移 [x, y]（px）
//   offset 整條線往側邊平移幾 px（兩條來回的線都填同一個數字就會並排）
window.RELATION_DATA = {
  title: "簡K事件 全網最詳細關係網",
  groups: {
    "事件主角": "#d9a35b",
    "問爆幫": "#c96a5e",
    "攪屎棍": "#8a7cc9",
    "民眾黨": "#3cc0c8",
    "藏鏡人": "#0a0a0a",
    "其他": "#9a9a9a",
    "較無關": "#6b645a"
  },
  nodes: [
    { id: "rude", aiScore: -3, ai: "- 以網紅身分協助曝光，在司法認定前就把「偷拍」說死，有提前定罪的風險\n- 錯誤轉述KK的態度，讓洛狗、鶴鶴、迷因台式民主、洪寶寶誤判情勢，後續言論又引發KK不滿，等於讓多方承擔了資訊錯誤的代價\n- 被批評被問爆幫當槍使；以頻道斗內募款支付官司，涉及觀眾資金的用途，透明度容易受到質疑\n- 察覺問爆幫的動機後保持距離，也協助澄清洛狗、鶴鶴被造謠一事，算是有所修正\n- 前後發布十多支影片替KK發聲，聲量大、影響面廣，資訊一旦有誤，傷害也會被放大\n- 迷因台式民主公開的私訊中提到「阿甫只是馬前卒，後面的人才真的是硬查」，本人承認說過；顯示其介入時帶有黨內派系的判斷，與「單純替KK發聲」的形象有落差\n- 被指控私下說過「就算他沒有偷拍、沒有搞人妻，其他做過的事還是該死」，回應時未正面否認，而是改談女方是受害者；若屬實，代表公審的理由不只偷拍一事，與公開時以偷拍為主軸的說法有落差\n- 反對對方公開私訊，但自己先前也公開KK與簡幸甫的私訊來公審男方，被批雙重標準", img: "img/rude.jpg", name: "不禮貌鄉民團", group: "其他", role: "", desc: "", tip: "爭議：\n- 曾向洪寶寶、迷因台式民主、洛狗等人轉述「KK對你們沒有意見」\n- 事後發現是解讀錯誤，KK的立場實際上始終站在問爆幫那邊\n- 導致洛狗、鶴鶴、迷因台式民主、洪寶寶誤判KK的態度，後續據此發表的言論引發KK不滿\n- 被批評「被問爆幫當槍使」\n- 使用頻道的斗內募款替KK打官司，遭質疑騙斗內\n後續：\n- 意識到問爆幫的目的是鬥許甫和陳世軒後，開始與其保持距離\n- 但仍協助KK的官司進行", pin: [-0.66, 0.42] },
    { id: "logic", aiScore: -5, ai: "- 以「一串肉粽」等隱喻影射他人同流合汙，屬未經證實的指控\n- 與洛狗曾有過節，主導攻擊時容易讓外界質疑動機是否摻雜私怨\n- 被外界視為「問爆幫」的核心人物；這群人的肉搜、造謠、擴大攻擊等行為，他身為帶頭者要負最大責任\n- 親自發文引用肉搜得來的資訊（店家、親屬關係等）攻擊2CHILL，有截圖佐證", img: "img/logic.jpg", name: "邏輯思考", group: "問爆幫", role: "問爆幫老大", desc: "", pin: [-0.49, -0.85], size: 26 },
    { id: "teddy", aiScore: -4, ai: "- 身為KK親友，在此事中的立場本就難以客觀\n- 被外界歸為「問爆幫」的一員，是攻擊不同立場網友的帶頭人之一，經常可在社群看到其留言和文章，個人參與程度高\n- 這群人的肉搜、造謠等行為，他身為主要參與者同樣要承擔評價\n- 公開與廖志杰的私下對話來爆破對方，揭露了甘蔗前後說法不一的問題，但同樣是以公開私訊作為攻擊手段", img: "img/teddy.jpg", name: "泰迪熊（KK的親友）", group: "問爆幫", role: "", desc: "KK的親友\n相關截圖：\n![泰迪熊留言攻擊洛狗、鶴鶴：指兩人「跟土丘一樣」、「連土丘這種智障論述都不敢譴責」](img/teddy_attack_luogou.jpg)", tip: "KK的親友", pin: [-0.61, -0.64] },
    { id: "juequing", aiScore: -3, ai: "- 被外界歸為「問爆幫」的一員，與其他人一同參與攻擊；這群人的肉搜、造謠、擴大攻擊等行為，參與者同樣要承擔評價\n- 粉專具一定擴散力，參與攻擊時造成的影響比一般帳號更大\n- 本圖中沒有其個人單獨行為的紀錄，評價主要來自共同行動", img: "img/juequing.jpg", name: "進擊的覺青", group: "問爆幫", role: "", desc: "", pin: [-0.37, -0.64] },
    { id: "wenbao_many", aiScore: -3, ai: "- 被外界一併歸為「問爆幫」、跟著一起出手的多個帳號；擴大了攻擊範圍，讓中立網友也被貼上「挺簡」標籤\n- 多個帳號一起出手容易形成網路圍攻，對被攻擊者的壓力遠大於單一個人", name: "複數人", group: "問爆幫", role: "", desc: "", pin: [-0.49, -0.6], size: 24, dots: 5 },
    { id: "xufu", aiScore: 0, ai: "- 「幾分證據說幾分話」的表態合理\n- 但選舉看板掛在當事人的水果攤上，事件爆發後應更早處理，避免被聯想", img: "img/xufu.jpg", name: "許甫", group: "較無關", role: "", desc: "", tip: "- 表示跟簡幸甫並沒有太認識\n- 認為幾分證據說幾分話\n爭議：\n- 在簡幸甫的水果攤上掛選舉看板", pin: [0.5, -0.27] },
    { id: "chenshixuan", aiScore: 0, ai: "- 被問爆幫指為包庇文化的一員、協助掩蓋簡幸甫到其服務處道歉一事，但目前沒有公開證據\n- 本圖中沒有他主動參與此事的行為紀錄，資訊不足，暫不給正負評價", img: "img/chenshixuan.jpg", name: "陳世軒", group: "較無關", role: "", desc: "", pin: [0.64, -0.27] },
    { id: "nana", aiScore: -1, ai: "- 在輿論一面倒時預告會有反轉，卻沒有提出具體資訊，容易被視為帶風向", img: "img/nana.jpg", name: "NANA", group: "其他", role: "", desc: "在輿論為女方優勢時，預告未來會有反轉\n「神反轉」直播：\n1.[DearNaNa 直播：100萬鎂迴立標．姑弟要來刮鬍子了](https://www.youtube.com/watch?v=PhRdgSvaBvk)", pin: [0.08, -0.86],
      tip: "在輿論為女方優勢時，預告未來會有反轉" },
    { id: "luogou", aiScore: -1, ai: "- 與邏輯思考曾有過節，介入此事時容易被解讀為私人恩怨\n- 事件期間與許甫一起直播宣傳選戰，雖屬正常合作，但時機上容易被對手借題發揮\n- 花大量時間與問爆幫爭吵，在大選前壓縮了議題討論的空間，也讓自己更深地被捲入事件\n- 曾依不禮貌鄉民團的錯誤轉述誤判KK的態度；主因在資訊來源，但轉述的資訊仍應再查證\n- 身為機掰亂洨二人組成員，整體立場相對克制，也連帶承擔標籤式批評的部分（受群體表現影響）\n- 事件初期曾發文偏向女方，後來隨資訊增加改為「等待證據」，立場有隨資訊修正\n- 直播中雖多次強調「羅生門」「主觀推測、不是客觀事實」，但也出現「他幹的事情」「心虛」「大家心裡大概知道」等措辭，容易被解讀為已預設男方有做", img: "img/luogou.jpg", name: "洛狗", group: "攪屎棍", role: "", desc: "", tip: "爭議：\n- 遭批評花太多時間跟問爆幫吵架；時逢大選將近，被認為不該讓這類事件壓縮議題討論空間\n事件初期偏向女方的貼文：\n- [洛狗 YouTube 社群貼文](https://youtube.com/post/UgkxhPrgcZYKknhA90Q4LBorJqjQqXMxWK00)\n相關影片：\n1.[回應洪寶寶罵爆我的部分／洛狗遭邏輯等人造謠最後回應／說明簡男開除理由](https://youtu.be/avp0ftZHPJ8)", pin: [-0.83, -0.05] },
    { id: "hehe", aiScore: -2, ai: "- 屬於機掰亂洨二人組，整體主張等待證據、建議走合法途徑，相對克制（受群體表現影響）\n- 吵架時以黃腔攻擊對方，即使是玩梗也屬失當，反而給了對方以「性騷」反擊的口實\n- 事後的道歉影片帶有陰陽怪氣的成分；出發點是認為自己才是先被造謠的一方，情緒可以理解，但這種道歉難以真正化解爭議，也讓失言的部分顯得沒有被正視\n- 為了反諷問爆幫的「挺簡」指控，用最極端的言詞辱罵簡幸甫；動機是自證清白，但等於把簡幸甫當成證明自己的工具，形成對當事人的人身攻擊，與「等待證據」的立場也互相矛盾", img: "img/hehe.jpg", name: "鶴鶴", group: "攪屎棍", role: "", desc: "", tip: "爭議：\n- 吵架過程中曾以黃腔攻擊邏輯思考和進擊的覺青，使其兩人發文反擊稱性騷\n- 事後發道歉影片，解釋是在玩館長「素頭溝通」梗\n- 為了諷刺問爆幫指控的「極端挺簡證據」，故意用最極端的方式辱罵簡幸甫；雖是為了自證沒有挺簡，但也對簡幸甫造成人身攻擊\n道歉影片：\n1.[正式向一哥道歉 被指控騷擾事件](https://youtu.be/j3_sR7JK5bQ)", pin: [-0.67, -0.05] },
    { id: "liao", aiScore: -4, ai: "- 身為前中評委，在直播中公開中評會不可公開的內容，違反保密義務\n- 告知風評並慫恿當事人公開爆破，介入他人私事，動機值得檢視\n- 不希望不適任者擔任黨內要職，出發點可以理解；但透過慫恿爆料、公開內部資訊來處理，手段並不恰當\n- 對簡幸甫的立場前後反覆，先替其聲明無辜、後又轉為持續攻擊，降低了其說法的可信度\n- 據泰迪熊公開的對話，甘蔗 7 月曾私下向KK爆料「偷拍影片是簡幸甫拿給別人看的」，卻要求不要說是他講的；選後又與簡幸甫談和、稱一切是誤會。簡幸甫則指甘蔗是被爆破後才再轉向。兩邊說法都指向同一點：甘蔗私下與公開的說法不一致，是此事中說法最難採信的人之一", img: "img/liao.jpg", name: "廖志杰（甘蔗）", group: "其他", role: "", desc: "", tip: "前民眾黨中評委\n爭議：\n- 曾將中評會不可公開內容，於2CHILL直播中公開\n- 對簡幸甫的立場前後反覆：先發聲明替簡幸甫說話、稱其無辜，之後又轉為批評、持續攻擊簡幸甫", pin: [-0.05, 0.76] },
    { id: "tpp", aiScore: 0, img: "img/tpp.jpg", ai: "- 處理速度偏慢，讓爭議在網路上長時間發酵\n- 最終把「黨紀處分」與「偷拍真偽」分開處理，不替司法下結論，這點值得肯定", name: "民眾黨中評會", group: "民眾黨", role: "", desc: "", pin: [0.42, -0.02] },
    { id: "tppcentral", aiScore: 0, ai: "- 被質疑出現包庇文化，處理速度也遭批評\n- 但實際處分由中評會作出，黨中央在本圖中的具體作為資訊不足，難以判斷", img: "img/tpp.jpg", name: "民眾黨中央", group: "民眾黨", role: "", desc: "", pin: [0.7, -0.78] },
    { id: "2chill", aiScore: -2, ai: "- 強調「無法確定、要等證據」的立場本身合理\n- 但直播中的比喻失當引發誤解，又以「蟑螂」等字眼回擊，讓對立更激化\n- 2CHILL本身也使用4X貓肉搜來的對方資料反擊問爆幫；即使是被攻擊後的回應，拿肉搜個資當武器同樣越界，也讓「譴責對方肉搜」失去立場\n- 質疑不禮貌鄉民團用斗內打官司，屬於合理的監督意見\n- 另有發影片說明「要看證據」的立場，論點本身清楚", img: "img/2chill.jpg", name: "2CHILL", group: "其他", role: "", desc: "",
      tip: "立場：\n- 強調「偷拍事件無法確定」\n- 質疑不禮貌鄉民團的做法存在諸多問題\n解釋立場與證據重要性的影片：\n1.[你代表正義嗎？](https://youtu.be/wRMj_UfWxd0)\n爭議：\n- 直播中的舉例較為不當，被部分網友認為是在「護航簡幸甫」，進而遭到圍攻\n- 後續邀請簡幸甫上直播，也引起部分網友不滿", pin: [0.2, -0.45] },
    { id: "meme", aiScore: -2, ai: "- 前期僅依單方說法，就跟著問爆幫一起攻擊簡幸甫、中評會、許甫、2CHILL、NANA，顯示在資訊未明時下重手評論的風險\n- 曾依不禮貌鄉民團的錯誤轉述誤判KK的態度；主因在資訊來源\n- 比對資訊後公開道歉並賠償，勇於認錯值得肯定\n- 在洛狗訪問許甫的直播中斗內，追問與許甫無關的「幹人妻事件」，把個人質疑帶進別人的節目，打亂直播節奏\n- 後期公開指控團長在電話中說過「就算他沒有偷拍、沒有搞人妻，其他做過的事還是該死」，質疑團長公審的標準；目前公開資料只有迷因的轉述、未見通話錄音，但團長的回應也未正面否認這段話\n- 為佐證而公開與團長的私訊，雖以「對方也曾公開私訊」為由，仍是用同樣手段回應，讓爭議從事件本身轉成互揭私訊\n- 前後兩種立場都下重話，轉換幅度大，外界難以判斷哪一次才是定論", img: "img/meme.jpg", name: "迷因台式民主", group: "其他", role: "", desc: "", tip: "立場變化：\n1.不禮貌鄉民團協助KK公開曝光後，跟著問爆幫攻擊簡幸甫、中評會、許甫、2CHILL、NANA\n2.問爆幫開始攻擊洛狗後，轉向洛狗立場、協助反擊問爆幫\n3.與簡幸甫接觸、比對資訊後公開道歉並賠償\n4.開始質疑不禮貌鄉民團，並與問爆幫開戰\n爭議：\n- 曾在洛狗訪問許甫的直播中斗內，質問許甫與他無關的「幹人妻事件」，打斷直播節奏", pin: [-0.22, 0.76] },
    { id: "hidden1", aiScore: -2, ai: "- 身分暫不公開，資訊有限\n- 被指協助「問爆幫」（外界對這群帳號的稱呼）；若屬實，評價會受到這群人整體行為的影響", name: "暫不公開", group: "藏鏡人", role: "", desc: "", tip: "（協助問爆幫）", ring: "#8a8a8a", pin: [-0.8, -1.08] },
    { id: "hidden2", aiScore: -2, ai: "- 身分暫不公開，資訊有限\n- 被指協助「問爆幫」（外界對這群帳號的稱呼）；若屬實，評價會受到這群人整體行為的影響", name: "暫不公開", group: "藏鏡人", role: "", desc: "", tip: "（協助問爆幫）", ring: "#8a8a8a", pin: [-0.67, -1.08] },
    { id: "hidden3", aiScore: -2, ai: "- 身分暫不公開，資訊有限\n- 被指協助「問爆幫」（外界對這群帳號的稱呼）；若屬實，評價會受到這群人整體行為的影響", name: "暫不公開", group: "藏鏡人", role: "", desc: "", tip: "（協助問爆幫）", ring: "#8a8a8a", pin: [-0.735, -0.95] },
    { id: "hong", aiScore: -1, ai: "- 立場雖傾向不禮貌鄉民團，但對KK保持警惕，評論相對中肯\n- 遭造謠身分、家務事被公開，屬於受害的一方\n- 循法律途徑提告是正當作法\n- 但被造謠後，也在影片中公開邏輯思考的資訊和照片並嘲笑其外觀；以牙還牙的人身攻擊同樣越界，也削弱了自己「受害者」的立場\n- 曾勸洛狗、鶴鶴不要理會問爆幫，並批評兩人的回應幼稚；但自己遭問爆幫攻擊後，反擊時公開了邏輯思考的個資，被網友質疑言行不一、雙重標準\n- 曾依不禮貌鄉民團的錯誤轉述誤判KK的態度；主因在資訊來源", img: "img/hong.jpg", name: "洪寶寶", group: "其他", role: "", desc: "", tip: "- 拍影片評論簡K事件\n- 立場傾向不禮貌鄉民團，但對KK保持警惕\n後續：\n- 因批評邏輯思考，遭到問爆幫報復式造謠攻擊\n評論影片：\n1.[【簡K事件終局】白營KOL撕破臉！真正的亂源浮出來了](https://youtu.be/rVuJF-PNxK4)", pin: [-0.57, 0.66] },
    { id: "kk", aiScore: -3, ai: "- 指控內容重大，選擇先在網路公開而非循司法途徑，使事件在證據未明前就進入輿論審判\n- 與問爆幫合作攻擊挺2CHILL、挺簡幸甫甚至中間立場的網友，把焦點從「指控是否屬實」擴大成網路對立\n- 親友攻擊不同立場網友時未公開制止，自己這方被反擊時才出面表示不願被當成吵架籌碼，標準前後不一\n（偷拍等指控是否屬實仍待司法認定，此評語不對真偽下判斷）", img: "img/kk.jpg", name: "KK", group: "事件主角", role: "", desc: "", tip: "簡幸甫前女友\n爭議：\n- 親友在網路上攻擊不同立場的網友時，未見其公開制止\n- 洛狗等人被攻擊期間未出面喊停；但邏輯思考等人遭到反擊時，發文表示「不接受自己的事情變成其他網紅吵架的籌碼」\n- 前後態度不一，被部分網友認為有雙重標準", pin: [-0.22, 0.40], main: true },
    { id: "jian", aiScore: -2, ai: "- 被指控後辭職並委由律師聲明、提出告訴，屬於循法律程序回應\n- 後續對各項指控提出說明，但除了律師聲明外多為單方說法，缺少可供外界查證的佐證\n- 下跪事件以「已與雙方協議不再打擾彼此生活」為由不便多談；尊重當事人的考量可以理解，但也讓外界只能在流言與否認之間自行判斷\n- 自己承認把水果店監視器畫面分享到群組，即使是玩笑性質、群組非黨務用途，未經同意散布他人影像仍有隱私疑慮\n- 中評會調查認定有洩密、濫用權力等情事，若屬實，與其中評委的職責明顯相悖", img: "img/jian.jpg", name: "簡幸甫", group: "事件主角", role: "", desc: "",
      tip: "原民眾黨中評委\n- 被指控後主動辭職\n- 發表律師聲明稱偷拍指控不實\n- 後來因輿論影響，被民眾黨中評會開除\n面對指控的回應：\n1.偷拍事件：主張自己沒有偷拍（同律師聲明）\n2.陳世軒服務處下跪事件：表示事實與外傳版本不符，但當時已與雙方協議不再打擾彼此生活，因此不便多談\n3.水果店監視器看妹分享到群組：不否認分享監視器畫面，但主張該群組不是黨的空戰群，只是網友之間的幹話群，分享屬於玩笑性質\n4.黨內獵豔指控：表示自己從未主動搭訕女性；當初只是邀請KK加入空戰群，後續是KK比較主動聯繫\n（以上為簡幸甫的說法）", pin: [0.22, 0.40], main: true }
  ],
  links: [
    { source: "kk", target: "jian", label: "指控（主線重點）", order: 3, main: true,
      desc: "KK女士的指控：\n1.交往期間親密行為偷拍影像\n2.幹人妻破壞他人家庭，到陳世軒服務處向對方老公下跪\n3.利用水果店監視器看妹分享" },
    { source: "liao", target: "kk", label: "慫恿爆破簡幸甫", order: 2, desc: "- 告知KK女士關於簡幸甫的風評\n- 慫恿KK女士公開爆破簡幸甫", labelAt: 0.47 },
    { source: "teddy", target: "liao", label: "爆破", order: 19, sub: 2, color: "#d8574b", curve: 0.38, labelAt: 0.3, desc: "泰迪熊在 Threads 發文（26/12/4）點名廖志杰：\n- 指甘蔗 7 月時自己向KK和泰迪熊爆料「偷拍影片是簡幸甫拿給別人看的」，當時還說「我不想搞到我自己」「我都跟別人說不是我跟你說的」\n- 指甘蔗選前說「選後會幫KK報仇」，選後卻跟簡幸甫談好，說這一切都是「誤會一場」\n- 質疑甘蔗一發文，NANA 一分鐘就截圖說「神反轉」，2CHILL 也立刻跟上\n- 要求甘蔗說清楚「誤會了什麼」\n貼文截圖：\n![泰迪熊在 Threads 發文爆料廖志杰，附KK與甘蔗的對話截圖](img/teddy_expose_liao.png)" },
    { source: "liao", target: "jian", label: "發文澄清", order: 19, color: "#5fb36f", curve: -0.3, labelAt: 0.2, desc: "- 甘蔗發文澄清，替簡幸甫說話、稱其無辜，表示一切是誤會一場\n- 發文後 NANA 隨即截圖稱「神反轉」，2CHILL 也跟進" },
    { source: "liao", target: "jian", label: "反轉攻擊", order: 19, sub: 3, color: "#d8574b", curve: 0.35, labelAt: 0.6, desc: "- 被泰迪熊爆破之後，甘蔗連發三篇文章反轉立場，轉而攻擊簡幸甫" },
    { source: "jian", target: "liao", label: "認為背叛兄弟", order: 21, sub: 2, offset: 10, labelAt: 0.5, desc: "簡幸甫的說法：\n- 認為甘蔗原本是自己的兄弟，不知道甘蔗為什麼要向KK慫恿爆破自己\n- 指控甘蔗明明自己來找簡幸甫談和解，後來被泰迪熊爆破，才又轉變立場、貼出後續批評的文章\n（以上為簡幸甫單方說法；泰迪熊的爆料見「泰迪熊 → 廖志杰」）" },
    { source: "liao", target: "jian", label: "有意見", order: 1, offset: 10, desc: "認為簡幸甫將政黨當做獵豔場所，不希望簡幸甫這種人繼續擔任要職\n立場變化（Facebook 貼文，依時間順序）：\n1.[替簡幸甫聲明，稱簡幸甫無辜](https://www.facebook.com/liao.zhi.jie.653265/posts/pfbid02cTf4j2hNboVXTGzXR2iNiZbWPJJUNFLsPjEREEA3QfC14EQpFavUuE8xRb38pdXBl)\n2.[轉向反對簡幸甫](https://www.facebook.com/liao.zhi.jie.653265/posts/pfbid02EakBMU55iSHskZ7GG5BpuUJ3zgqytCeokHKdtfRjxeUoLtTdTJe9ykq4ukNTdRPTl)\n3.[繼續批評簡幸甫（一）](https://www.facebook.com/share/p/1GGEwM7dAr/)\n4.[繼續批評簡幸甫（二）](https://www.facebook.com/share/p/1KLC624Lbx/)" },
    { source: "tpp", target: "jian", label: "開除", order: 16, labelAt: 0.72,
      desc: "開除理由：\n- 認定簡幸甫行為影響政黨風評\n- 調查中發現簡幸甫有洩密、濫用權力等事\n（但無法確認偷拍事件是否屬實）\n公告截圖：\n![台灣民眾黨中央評議委員會聲明公告：依紀律評議裁決準則第二條、第二十七條、第三十六條，予以開除黨籍處分](img/tpp_expel_notice.jpg)" },
    { source: "rude", target: "kk", label: "公開協助曝光", order: 4, color: "#5fb36f", labelAt: 0.68, offset: 12,
      desc: "- 發布數支影片\n- 配合KK女士指控批評簡幸甫\n- 輿論施壓民眾黨中評會\n替KK發聲的影片（依時間順序）：\n1.[民眾黨小草事件，請大家接住她](https://youtu.be/FPdkHCYehnM)\n2.[很累了，剩下的給大家自己判斷](https://youtu.be/BL7A2UIcDiA)\n3.[KK事件後，我想對民眾黨說..](https://youtu.be/-S6yfuoOvA4)\n4.[kk給大家一段話，本人正式回應指控](https://youtu.be/PiHfafwBZm0)\n5.[我用頻道當抵押，回應這些指控](https://youtu.be/WHOO0gdjUI8)\n6.[KK事件即將進入尾聲，最新進度回報](https://youtu.be/vWp9Dsld5yg)\n回應2CHILL：\n7.[民眾黨前中評委偷拍小草KK事件](https://youtu.be/ouFimXZpeME)\n繼續幫KK：\n8.[讓我反胃的一集，民眾黨中評委偷拍事件(完結篇)](https://youtu.be/93kK6PFFGdU)\n9.[緊急! 民眾黨簡幸甫被拍到，報警抓志工](https://youtu.be/fndBrCkgqy4)\n10.[不禮貌鄉民團傷害了民眾黨?](https://youtu.be/WNMwvwt48E8)\n11.[民眾黨前中評委被開除黨籍，接下來需要大家幫忙](https://youtu.be/pjDk0xF1Nec)\n12.[真相在這裡，民眾黨前中評委跟KK調解破局](https://youtu.be/jcvG9F-3lUw)\n13.[前民眾黨中評委提告KK後續進度](https://youtu.be/1OHjehdCx08)" },
    { source: "kk", target: "wenbao", label: "合作關係", order: 6, color: "#5fb36f", twoWay: true, labelAt: 0.82,
      desc: "問爆幫在網路上協助KK攻擊所有挺2CHILL或挺簡幸甫的網友\n（甚至包含不少中間立場的，也被問爆幫攻擊為支持簡幸甫）" },
    // 問爆幫攻擊（source 是群體框的 id）
    { source: "wenbao", target: "duo", label: "攻擊", order: 13, desc: "指控狗鶴兩人：\n1.暗助簡幸甫\n2.不敢罵2CHILL\n3.被民眾黨派系吸收\n4.上過2CHILL直播批評問爆幫，被指控暗助2CHILL\n相關截圖：\n![邏輯思考開始替洛狗貼標籤：「洛狗，你一直以來，都是偏2秋那邊的」](img/logic_tag_luogou.jpg)\n![泰迪熊留言攻擊洛狗、鶴鶴：指兩人「跟土丘一樣」、「連土丘這種智障論述都不敢譴責」](img/teddy_attack_luogou.jpg)", color: "#d8574b", offset: 45, labelAt: 0.45 },
    { source: "wenbao", target: "jian", label: "攻擊", order: 7, desc: "", color: "#d8574b", offset: 14 },
    { source: "wenbao", target: "xufu", label: "攻擊", order: 11, desc: "認為許甫、簡幸甫、陳世軒等人為派系、共犯結構", color: "#d8574b", curve: -0.15, offset: 10, labelAt: 0.65 },
    { source: "wenbao", target: "2chill", label: "攻擊", order: 10, desc: "- 使用4X貓肉搜對方的資料，進行個資和人身攻擊\n- 指控2CHILL護航簡幸甫\n相關截圖：\n![邏輯思考引用肉搜資訊（店家、親屬關係等）攻擊2CHILL；個資部分已打碼](img/logic_doxx_2chill.jpg)", color: "#d8574b", offset: 11 },
    { source: "2chill", target: "wenbao", label: "攻擊", order: 10, desc: "- 使用4X貓肉搜對方的資料，進行個資和人身攻擊\n- 認為問爆幫是蟑螂，只會搗亂攻擊民眾黨", color: "#d8574b", offset: 11 },
    { source: "2chill", target: "rude", label: "攻擊", order: 9, desc: "- 質疑為何網紅能協助案件\n- 認為不禮貌鄉民團把「偷拍」一事說死有問題\n- 批評其用頻道收來的斗內幫KK打官司", color: "#d8574b", offset: 11, labelAt: 0.55 },
    { source: "rude", target: "2chill", label: "發影片回擊", order: 9, desc: "回應影片：\n1.[民眾黨前中評委偷拍小草KK事件](https://youtu.be/ouFimXZpeME)", color: "#d8574b", offset: 11, labelAt: 0.25 },
    { source: "wenbao", target: "chenshixuan", label: "攻擊", order: 11, color: "#d8574b", curve: -0.15, offset: -10, labelAt: 0.82,
      desc: "質疑：\n- 陳世軒是包庇文化的一員\n- 協助掩蓋簡幸甫到陳世軒服務處道歉一事，使簡幸甫成為中評委" },
    { source: "meme", target: "wenbao", label: "後期開戰", order: 22, color: "#d8574b", offset: 12, labelAt: 0.35, desc: "- 邏輯思考留言嘲諷迷因只斗內KK 1681元，卻給簡幸甫10萬（60倍），並暗指迷因是為了「緩刑」、怕被簡幸甫提告才付這10萬\n- 迷因截圖回應，表示會將邏輯思考一起提告\n截圖：\n![迷因台式民主截圖回應邏輯思考的留言](img/meme_vs_logic.jpg)" },
    { source: "wenbao", target: "meme", label: "攻擊", order: 14, color: "#d8574b", labelAt: 0.47,
      desc: "- 早期迷因台式民主支持KK時，指控其暗助簡幸甫\n- 後期迷因台式民主向簡幸甫道歉後，問爆幫貼文痛批迷因洗白簡幸甫" },
    { source: "wenbao", target: "tpp", label: "攻擊", order: 10, color: "#d8574b", curve: 0.12, offset: -14, labelAt: 0.25, desc: "- 質疑處理速度\n- 質疑包庇簡幸甫" },
    { source: "wenbao", target: "tppcentral", label: "質疑包庇文化誕生", order: 10, desc: "", color: "#d8574b", curve: -0.2 },
    { source: "2chill", target: "jian", label: "邀請上直播澄清", order: 17, desc: "直播影片：\n1.[2CHILL直播：男方線上直球對決](https://www.youtube.com/live/KbeXRdTdfkg)", color: "#5fb36f", labelAt: 0.26 },
    { source: "logic", target: "luogou", label: "曾經有過節", bg: true, both: true, via: [[-0.95, -0.55], [-1.12, 0.1]], labelAt: 0.2,
      desc: "詳見：\n1.[起因](https://youtu.be/1VEVQiHB3Qw)\n2.[洛狗回應](https://youtu.be/YoWBK-lg4D4)\n3.[邏輯思考回應](https://youtu.be/_mv_SNOAozQ)" },
    { source: "meme", target: "jian", label: "攻擊", order: 7, sub: 2, color: "#d8574b", offset: 9, labelAt: 0.4, desc: "- 前期跟著問爆幫一起攻擊（不禮貌鄉民團協助KK公開曝光之後）\n- 相信女方說法，對簡幸甫進行大量攻擊和批評" },
    { source: "meme", target: "nana", label: "攻擊", order: 8, sub: 2, color: "#d8574b", curve: 0.12, labelAt: 0.62, desc: "- 前期跟著問爆幫一起攻擊（不禮貌鄉民團協助KK公開曝光之後）" },
    { source: "meme", target: "2chill", label: "攻擊", order: 10, sub: 2, color: "#d8574b", curve: 0.08, labelAt: 0.6, desc: "- 前期跟著問爆幫一起攻擊（不禮貌鄉民團協助KK公開曝光之後）" },
    { source: "meme", target: "tpp", label: "攻擊", order: 10, sub: 2, color: "#d8574b", curve: -0.12, labelAt: 0.6, desc: "- 前期跟著問爆幫一起攻擊（不禮貌鄉民團協助KK公開曝光之後）" },
    { source: "meme", target: "xufu", label: "攻擊", order: 11, sub: 2, color: "#d8574b", curve: -0.12, labelAt: 0.72, desc: "- 前期跟著問爆幫一起攻擊（不禮貌鄉民團協助KK公開曝光之後）\n- 洛狗直播採訪許甫時，迷因斗內 170 元提問，打斷直播節奏：\n1.許甫知道阿甫的人妻事件嗎？\n2.陳世軒幫忙調解有考公證人證照嗎？\n斗內截圖：\n![迷因台式民主在洛狗採訪許甫的直播中斗內提問](img/meme_superchat_xufu.jpg)" },
    { source: "meme", target: "wenbao", label: "協助洛狗反擊", order: 13, sub: 2, color: "#d8574b", offset: -12, labelAt: 0.62, desc: "- 問爆幫開始攻擊洛狗、鶴鶴後，迷因轉向支持洛狗的立場，協助反擊問爆幫\n- 之後也因此遭問爆幫指控暗助簡幸甫（見問爆幫→迷因「攻擊」）" },
    { source: "meme", target: "rude", label: "前期相信", order: 5, offset: -8, labelAt: 0.4, desc: "- 相信女方，所以對簡幸甫進行大量攻擊和批評" },
    { source: "meme", target: "rude", label: "後期質疑", order: 22, color: "#d8574b", offset: 8, labelAt: 0.62, desc: "- 質疑不禮貌鄉民團成為問爆幫的槍手，藉此鬥爭民眾黨內派系\n- 公開指控團長：團長在電話中曾說「就算他沒有偷拍、沒有搞人妻，但是就其他做過的事還是該死」，質疑團長明知迷因看到的資訊，仍執意帶頭公審簡幸甫\n不禮貌鄉民團回應：\n- 已與伙伴溝通，伙伴掌握的情報是女方找律師陳述時就提過的內容\n- 女方是受害者的立場沒有改變，男方友人趁機洗「神反轉」不會洗白男方\n- 暗指有人利用此事影響民眾黨黨代表投票\n雙方貼文截圖：\n![迷因台式民主指控團長，與不禮貌鄉民團的回應](img/meme_accuse_rude.jpg)\n公開私訊：\n- 迷因接著公開與不禮貌鄉民團團長的私訊，內容提到「其實阿甫只是馬前卒，後面的人才真的是硬查，以後還有的打」，涉及民眾黨內派系鬥爭\n- 不禮貌鄉民團承認話是自己說的，表示自己不是黨員、沒有派系，只是看不慣有人搞小圈圈、用不正當手段打壓異己；但無法接受迷因為了幫簡幸甫公開兩人之前的私訊\n- 迷因則認為，不禮貌鄉民團當初公開KK與簡幸甫的私訊來公審男方，現在卻無法接受同樣的事發生在自己身上，屬於雙重標準\n![迷因公開與不禮貌鄉民團的私訊，與雙方留言](img/meme_leak_dm.jpg)\n洛狗註解：\n- 爭點在於團長「私下說法」與「公開立場」是否一致；目前只有迷因的轉述，未見通話錄音等直接證據\n- 不禮貌鄉民團的回應沒有正面否認電話中說過「就算他沒有偷拍、沒有搞人妻……其他做過的事還是該死」，而是改談「女方是受害者」「男方糟事不只一件」\n- 若迷因所述屬實，代表團長認為不論偷拍是否成立都該公審，公審的理由不只偷拍一事；若不屬實，則是對團長的不實指控，兩者都需要更多證據釐清\n- 雙方都把對方的動機連結到民眾黨內部選舉，可見爭議已從事件本身延燒到黨內派系" },
    { source: "meme", target: "jian", label: "索取資訊", order: 20, offset: -9, labelAt: 0.8, desc: "比對過雙方資訊後，公開向簡幸甫道歉並賠償10萬元新台幣\n道歉貼文：\n- [迷因台式民主 Facebook 道歉貼文](https://www.facebook.com/meme1681/posts/pfbid0ryn4SFznXhXpNiJ8j8iaVQJaMGcWL3W9xRobBTA1XeAYnYjBaVERypcoZb7jJyyhl)" },
    { source: "meme", target: "nana", label: "道歉", order: 20, sub: 2, color: "#5fb36f", curve: -0.12, labelAt: 0.4, desc: "- 迷因後來在道歉貼文中替NANA、2CHILL說話：希望大家不要對NANA跟2CHILL失望\n- 認為兩人只是選擇尊重簡幸甫、遵守不公開截圖的承諾，為此被攻擊、不被諒解實在無辜，請大家繼續支持他們\n![迷因道歉貼文：「最後希望大家不要對nana跟2chill失望，他們只是選擇尊重簡幸甫，希望能夠遵守承諾的想法，還有不公開截圖的善良」](img/meme_apology_nana_2chill.png)" },
    { source: "meme", target: "2chill", label: "道歉", order: 20, sub: 2, color: "#5fb36f", curve: -0.1, labelAt: 0.52, desc: "- 迷因後來在道歉貼文中替NANA、2CHILL說話：希望大家不要對NANA跟2CHILL失望\n- 認為兩人只是選擇尊重簡幸甫、遵守不公開截圖的承諾，為此被攻擊、不被諒解實在無辜，請大家繼續支持他們\n![迷因道歉貼文：「最後希望大家不要對nana跟2chill失望，他們只是選擇尊重簡幸甫，希望能夠遵守承諾的想法，還有不公開截圖的善良」](img/meme_apology_nana_2chill.png)" },
    { source: "meme", target: "hong", label: "希望拍片聊此事", order: 18, labelAt: 0.5, desc: "希望洪寶寶拍片聊此事" },
    { source: "wenbao", target: "hong", label: "攻擊", order: 18, color: "#d8574b", offset: 10, labelAt: 0.1, desc: "- 造謠其為陳世軒服務處人員\n- 聯合洪寶寶親妹妹，將洪寶寶家務事公開" },
    { source: "hong", target: "duo", label: "評為幼稚", order: 18, color: "#d8574b", desc: "後續：\n- 洛狗、鶴鶴兩人虛心接受\n洪寶寶的第一支影片：\n1.[【簡K事件終局】白營KOL撕破臉！真正的亂源浮出來了](https://youtu.be/rVuJF-PNxK4)", curve: -0.5, labelAt: 0.5 },
    { source: "hong", target: "wenbao", label: "拍影片回擊", order: 18, color: "#d8574b", offset: 10, labelAt: 0.5, labelShift: [42, -6], desc: "- 事後有向問爆幫部分人士提起法律告訴\n反擊邏輯思考：\n1.[不禮貌鄉民團對話曝光！KK竟替「廈門邏輯一哥」背書？民眾黨請出面](https://youtu.be/9Xz6TOSW0S4)\n家務事被公開後的回應：\n1.[洪寶寶家暴、欠債、沒照顧母親？這次我把錄音與完整對話全部攤開](https://youtu.be/Z734Y7i_vTs)" },
    // 機掰亂洨二人組
    { source: "rude", target: "tpp", label: "施壓、溝通", order: 16, sub: 0, desc: "陪同KK與中評會見面，表示中評委已了解事件經過，並承諾會以最快時間召開會議做出決議\n貼文截圖：\n![不禮貌鄉民團發文：參加中評會與KK的見面](img/rude_tpp_talk.jpg)", labelAt: 0.5 },
    { source: "duo", target: "meme", label: "偶爾交換意見", bg: true, desc: "", twoWay: true, labelAt: 0.8 },
    { source: "duo", target: "xufu", label: "建議撤掉選舉看板", order: 11, via: [[-1.3, 1.6], [1.25, 1.1]], labelAt: 0.55,
      desc: "建議撤掉和簡幸甫有關的水果店選舉看板\n爭議：\n- 部分民眾黨支持者認為，不該以尚未確定的事情要求候選人撤看板，有未審先判之虞\n- 洛狗則認為這是選戰輿論上的需求，撤掉比較好\n許甫回應：\n- 站在選戰角度，確實撤掉比較好\n- 但撤掉等於一種表態，不符合他面對事情的查證精神" },
    { source: "luogou", target: "xufu", label: "一起直播宣傳選戰", order: 11, sub: 0, color: "#5fb36f", via: [[-1.45, 1.78], [1.45, 1.15]], labelAt: 0.5,
      desc: "直播中問到對簡K事件感想：\n- 許甫表示和簡幸甫並沒這麼熟\n- 希望勿枉勿縱，但還是要等待證據\n後續：\n- 此直播被問爆幫指控為幫許甫洗白和簡的關係\n- 問爆幫以此認定洛狗被許甫等人派系吸收\n直播影片：\n1.[洛狗：許甫直球回應簡K事件？是什麼讓他踏上從政之路？](https://youtu.be/sQdOnzRpQSI)" },
    { source: "duo", target: "jian", label: "索取資訊", order: 21, desc: "已取得簡幸甫對各項指控的回應：\n1.偷拍事件\n2.陳世軒服務處下跪事件\n3.水果店監視器看妹分享到群組\n4.黨內獵豔指控\n（內容詳見簡幸甫的人物備註「面對指控的回應」）", via: [[-1.15, 1.42], [0.5, 0.9]] },
    { source: "duo", target: "rude", label: "索取資訊", order: 15, offset: 14, curve: 0.25, labelAt: 0.42,
      desc: "- 維持合作關係\n- 建議不禮貌鄉民團走合法調解路徑" },
    { source: "rude", target: "duo", label: "協助澄清", order: 15, color: "#5fb36f", desc: "澄清洛狗、鶴鶴被問爆幫造謠的事件\n澄清截圖：\n![不禮貌鄉民團發文澄清：洛狗並非外界認為的暗助男方，團隊也曾協助收集網路輿情、分析男方戰術](img/rude_clarify_luogou.jpg)", offset: 14, labelAt: 0.3 },
    { source: "duo", target: "wenbao", label: "評為攪屎棍", order: 12, desc: "- 指控莫名擴大戰場\n- 認為問爆幫證據不足，僅憑猜測就攻擊他人\n影片：\n1.[洛狗直播：批評攪屎棍（尼古喵喵全面下架！？董氏基金會VS動漫迷）](https://www.youtube.com/live/qwFuxVY_HDY)", color: "#d8574b", offset: 10, labelAt: 0.35 },
    { source: "duo", target: "2chill", label: "評為攪屎棍", order: 12, desc: "指控：\n- 不該隨問爆幫起舞\n- 更不該使用低級嘴砲回應\n- 看不懂2CHILL的比喻，覺得比喻得很爛，爛到是在給問爆幫遞刀子\n影片：\n1.[洛狗直播：批評攪屎棍（尼古喵喵全面下架！？董氏基金會VS動漫迷）](https://www.youtube.com/live/qwFuxVY_HDY)", color: "#d8574b", labelAt: 0.3 },
    { source: "wenbao", target: "nana", label: "攻擊", order: 8, desc: "指控：\n- 神反轉言論是騙人\n- 包庇簡幸甫\n被指控的直播：\n1.[DearNaNa 直播：100萬鎂迴立標．姑弟要來刮鬍子了](https://www.youtube.com/watch?v=PhRdgSvaBvk)", color: "#d8574b", curve: -0.04, labelAt: 0.6 }
  ],
  // 群體：在圖上用一個框把成員圈起來；有 id 的群體可以當箭頭的起點或終點
  clusters: [
    { id: "wenbao", aiScore: -5, ai: "（「問爆幫」是外界對這群帳號的稱呼，並非他們自稱的組織；以下評價針對被歸在此標籤下的人在事件中的共同行為）\n- 依本圖整理，多次在缺乏證據下以猜測攻擊他人（派系共犯、造謠洪寶寶身分等）\n- 肉搜個資、聯合家屬公開他人家務事，已超出評論範圍，可能涉及誹謗與個資問題\n- 製造大量AI圖羞辱洛狗、鶴鶴、洪寶寶、簡幸甫，屬於純粹的人身攻擊，與事件真相無關\n- 攻擊範圍擴及中立網友與多位YTR，模糊了事件本身的焦點\n- 引用肉搜得來的個資攻擊他人已有截圖佐證，加上大量AI圖羞辱，是本事件中行為最越界的一方", name: "問爆幫", members: ["logic", "teddy", "juequing", "wenbao_many"],
      tip: "（「問爆幫」為外界給予的稱呼，並非當事人自稱的群體名稱）\n動機：\n- 認為洛狗、鶴鶴都被民眾黨派系（許甫、陳世軒）吸收\n- 希望透過簡幸甫事件，一口氣鬥垮包含許甫和陳世軒的派系，所以才同時攻擊如此多人\n- 希望鬥垮2CHILL和NANA\n（以上動機中的派系說法，純屬問爆幫猜測）\n手法：\n- 邏輯思考於社群不斷發送「一串肉粽」等隱喻文，指控洛狗、鶴鶴和簡幸甫同流合汙\n- 製造大量AI圖，羞辱洛狗、鶴鶴、洪寶寶、簡幸甫" },
    { id: "duo", aiScore: -1, ai: "- 保持「資訊不足、等待證據」的立場相對克制，建議走合法途徑、撤除爭議看板也屬建設性意見\n- 但以「攪屎棍」等標籤批評他人，同樣可能加深對立\n- 曾依不禮貌鄉民團的錯誤轉述誤判KK的態度，後續言論引發KK不滿\n- 被問爆幫騷擾後，花了太多版面回應問爆幫，占用了原本可以討論事件本身與選戰議題的空間，客觀上也讓爭端持續延燒\n- 成員的個人爭議（黃腔、為反諷而極端辱罵簡幸甫）也拉低了整體評價", name: "機掰亂洨二人組AKA攪屎棍說法創始人", group: "攪屎棍", members: ["luogou", "hehe"],
      tip: "立場：\n- 依照初期資訊揭露，判斷KK女士為受害者機率較高\n- 但強調「偷拍指控」一事為羅生門\n- 希望簡幸甫可以主動揭露更多資訊，否則資訊尚且不足\n爭議：\n- 被問爆幫等人指控為暗助男方\n- 被部分人士指控為無腦上不禮貌鄉民團的車，影響選舉結果\n- 上過2CHILL直播批評問爆幫，被指控暗助2CHILL" }
  ]
};
