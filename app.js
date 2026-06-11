// マップの画像ファイルパスをルールごとに管理
// js/app.js の先頭部分

// 1. ルールキーと、その画像が格納されているフォルダ名（英語）の定義
const RULE_MAPPING = {
  'nb': 'turf',
  'ar': 'zones',
  'hk': 'rainmaker',
  'ya': 'tower',
  'as': 'clam'
};

// 2. 対応表に基づいたマップリスト
const MAP_LIST = [
  { key: 'yunohana',   en: 'Scorch_Gorge',          ja: 'ユノハナ大渓谷' },
  { key: 'gonzui',     en: 'Eeltail_Alley',         ja: 'ゴンズイ地区' },
  { key: 'yagara',     en: 'Hagglefish_Market',     ja: 'ヤガラ市場' },
  { key: 'mategai',    en: 'Undertow_Spilway',      ja: 'マテガイ放水路' },
  { key: 'namerou',    en: 'Mincemeat_Metalworks',  ja: 'ナメロウ金属' },
  { key: 'mahimahi',   en: 'Mahi-Mahi_Resort',      ja: 'マヒマヒリゾート＆スパ' },
  { key: 'kinme',      en: 'Museum_d\'Alfonsino',   ja: 'キンメダイ美術館' },
  { key: 'masaba',     en: 'Hammerhead_Bridge',     ja: 'マサバ海峡大橋' },
  { key: 'amabi',      en: 'Inkblot_Art_Academy',   ja: '海女美術大学' },
  { key: 'tyouzame',   en: 'Sturgeon_Shipyard',     ja: 'チョウザメ造船' },
  { key: 'zatou',      en: 'Mako_Mart',             ja: 'ザトウマーケット' },
  { key: 'sumesi',     en: 'Wahoo_World',           ja: 'スメーシーワールド' },
  { key: 'hirame',     en: 'Flounder_Heights',      ja: 'ヒラメが丘団地' },
  { key: 'kusaya',     en: 'Brinewater_Springs',    ja: 'クサヤ温泉' },
  { key: 'nanpura',    en: 'Um\'ami_Ruins',         ja: 'ナンプラー遺跡' },
  { key: 'manta',      en: 'Manta_Maria',           ja: 'マンタマリア号' },
  { key: 'tarapo',     en: 'Crableg_Capital',       ja: 'タラポートショッピングパーク' },
  { key: 'konbu',      en: 'Humpback_Pump_Track',   ja: 'コンブトラック' },
  { key: 'takaasi',    en: 'Barnacle_&_Dime',       ja: 'タカアシ経済特区' },
  { key: 'ohyou',      en: 'Shipshape_Cargo_Co.',   ja: 'オヒョウ海運' },
  { key: 'baigai',     en: 'Robo_ROM-en',           ja: 'バイガイ亭' },
  { key: 'negitoro',   en: 'Bluefin_Depot',         ja: 'ネギトロ炭鉱' },
  { key: 'kajiki',     en: 'Marlin_Airport',        ja: 'カジキ空港' },
  { key: 'ryuuguu',    en: 'Lemuria_Hub',           ja: 'リュウグウターミナル' },
  { key: 'urchin',     en: 'Urchin_Underpass',      ja: 'デカライン高架下' }
];

// 3. ループ処理で MAP_DATA オブジェクトを自動生成する
const MAP_DATA = MAP_LIST.reduce((acc, map) => {
  const images = {};
  
  for (const ruleKey in RULE_MAPPING) {
    const folderName = RULE_MAPPING[ruleKey];
    // パス例: './maps/turf/Scorch_Gorge.jpg'
    images[ruleKey] = `./maps/${folderName}/${map.en}.jpg`;
  }

  acc[map.key] = {
    displayName: map.ja,
    images: images
  };
  
  return acc;
}, {});

  // --- アプリケーションの状態管理（ステート） ---
  let selectedMapKey = 'amabi';
  let selectedRuleKey = 'nb';
  let pins = []; // 全てのピンのデータを保持する配列
  let activePin = null; // 現在編集・選択中のピンオブジェクト
  
  // DOM要素の取得
  const bgCanvas = document.getElementById('bg-canvas');
  const pinCanvas = document.getElementById('pin-canvas');
  const bgCtx = bgCanvas.getContext('2d');
  /** @type {CanvasRenderingContext2D} */
  const pinCtx = pinCanvas.getContext('2d');
  
  const mapSelect = document.getElementById('map-select');
  const ruleSelect = document.getElementById('rule-select');
  const coordXSpan = document.getElementById('coord-x');
  const coordYSpan = document.getElementById('coord-y');
  const memoTitleInput = document.getElementById('memo-title');
  const memoDescInput = document.getElementById('memo-desc');
  const saveBtn = document.getElementById('save-btn');
  const deleteBtn = document.getElementById('delete-btn');
  
  // --- 1. キャンバスリサイズ & 背景描画 ---
  function resizeCanvases() {
    const container = document.getElementById('canvas-container');
    if (!container) return;
    
    bgCanvas.width = container.offsetWidth;
    bgCanvas.height = container.offsetHeight;
    pinCanvas.width = container.offsetWidth;
    pinCanvas.height = container.offsetHeight;
  }
  
  function drawBackground() {
    bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    const mapInfo = MAP_DATA[selectedMapKey];
    if (!mapInfo) return;
  
    const imageSrc = mapInfo.images[selectedRuleKey];
    if (!imageSrc) {
      return;
    }

    const img = new Image();
    img.src = imageSrc;
    img.onload = () => {
      // タクティクスボードと同様のアスペクト比を保った描画ロジック
      const canvasAspect = bgCanvas.width / bgCanvas.height;
      const imgAspect = img.naturalWidth / img.naturalHeight;
      let drawWidth, drawHeight, offsetX, offsetY;
  
      if (imgAspect > canvasAspect) {
        drawWidth = bgCanvas.width;
        drawHeight = drawWidth / imgAspect;
      } else {
        drawHeight = bgCanvas.height;
        drawWidth = drawHeight * imgAspect;
      }
      offsetX = (bgCanvas.width - drawWidth) / 2;
      offsetY = (bgCanvas.height - drawHeight) / 2;
  
      bgCtx.fillStyle = '#222';
      bgCtx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);
      bgCtx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
      
      // 背景が変わったらピンも再描画
      redrawAllPins();
    };
  }
  
  // --- 2. ピンの描画システム ---
  function redrawAllPins() {
    pinCtx.clearRect(0, 0, pinCanvas.width, pinCanvas.height);
  
    // 現在の「マップ」と「ルール」に一致するピンだけをフィルターして描画
    const currentPins = pins.filter(p => p.mapKey === selectedMapKey && p.ruleKey === selectedRuleKey);
  
    currentPins.forEach(pin => {
      pinCtx.beginPath();
      pinCtx.arc(pin.x, pin.y, 10, 0, Math.PI * 2);
      
      // 選択中のピンはオレンジ、それ以外はシアン（水色）にする
      if (activePin && pin.id === activePin.id) {
        pinCtx.fillStyle = 'orange';
        pinCtx.strokeStyle = 'white';
      } else {
        pinCtx.fillStyle = 'cyan';
        pinCtx.strokeStyle = '#0088aa';
      }     
      pinCtx.lineWidth = 2;
      pinCtx.fill();
      pinCtx.stroke();

      onPinNote(pin);
    });
  }

  function onPinNote(pin){
    if(!(activePin && pin.id === activePin.id)) return;
    
    const title = memoTitleInput.value;
    const memo = memoDescInput.value;
    const maxWidth = 150;
    let textWidth = pinCtx.measureText(memo).width;
    if(maxWidth < textWidth) textWidth = maxWidth;
    const memoSplit = splitTextIntoLines(memo, maxWidth);
    const lineHeight = 20;
    const totalLines = 1 + memoSplit.length;
    const textHeight = lineHeight * totalLines;
    let currentY = pin.y - 10 - textHeight + 20;

    pinCtx.beginPath();
    pinCtx.rect(pin.x - (textWidth + 5) / 2, pin.y - 10 - textHeight, textWidth+5, textHeight+5);
    pinCtx.strokeStyle = 'black';
    pinCtx.lineWidth = 1;
    pinCtx.fillStyle = 'yellow';
    pinCtx.fill();
    pinCtx.stroke();  

    pinCtx.fillStyle = 'red';
    pinCtx.font = "16px sans-serif";
    pinCtx.textAlign = 'center';
    pinCtx.fillText(title, pin.x, currentY);
    currentY += lineHeight;
    memoSplit.forEach(line => {
      pinCtx.fillText(line, pin.x, currentY);
      currentY += lineHeight;
    });
    
  }

  // --- 長い文字列を maxWidth の幅で区切って配列にする関数 ---
function splitTextIntoLines(text, maxWidth) {
  const words = text.split("");
  const lines = [];
  let currentLine = "";

  for (let i = 0; i < words.length; i++) {
    const testLine = currentLine + words[i];
    const metrics = pinCtx.measureText(testLine);
    
    if (metrics.width > maxWidth && i > 0) {
      lines.push(currentLine);
      currentLine = words[i];
    } else {
      currentLine = testLine;
    }
  }
  lines.push(currentLine);
  return lines;
}

  // --- 3. サイドパネル（フォーム）の有効・無効制御 ---
  function updateEditorUI(pin) {
    if (pin) {
      activePin = pin;
      coordXSpan.textContent = Math.round(pin.x);
      coordYSpan.textContent = Math.round(pin.y);
      memoTitleInput.value = pin.title;
      memoDescInput.value = pin.description;
      
      memoTitleInput.disabled = false;
      memoDescInput.disabled = false;
      saveBtn.disabled = false;
      deleteBtn.disabled = false;
    } else {
      activePin = null;
      coordXSpan.textContent = '-';
      coordYSpan.textContent = '-';
      memoTitleInput.value = '';
      memoDescInput.value = '';
      
      memoTitleInput.disabled = true;
      memoDescInput.disabled = true;
      saveBtn.disabled = true;
      deleteBtn.disabled = true;
    }
    redrawAllPins();
  }
  
  // --- 4. イベントリスナー定義 ---
  // キャンバスクリック時（ピンの新規配置、または既存ピンの選択）
  pinCanvas.addEventListener('mousedown', (e) => {
    const rect = pinCanvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
  
    // まず、既存のピンをクリックしたか判定（半径12px以内）
    const clickedPin = pins.find(p => {
      return p.mapKey === selectedMapKey && 
             p.ruleKey === selectedRuleKey &&
             Math.hypot(p.x - clickX, p.y - clickY) < 12;
    });
  
    if (clickedPin) {
      // 既存のピンを選択状態にする
      updateEditorUI(clickedPin);
    } else {
      // 何もない場所をクリックした場合 ➔ 新しいピンを作成（仮保存状態）
      const newPin = {
        id: Date.now().toString(), // 一意のID
        mapKey: selectedMapKey,
        ruleKey: selectedRuleKey,
        x: clickX,
        y: clickY,
        title: '',
        description: ''
      };
      pins.push(newPin);
      updateEditorUI(newPin);
    }
  });
  
  // 保存ボタンクリック時
  saveBtn.addEventListener('click', () => {
    if (!activePin) return;
    
    // メモの内容を確定させて配列のデータを更新
    activePin.title = memoTitleInput.value;
    activePin.description = memoDescInput.value;
    
    alert('メモを一時保存しました。（バックエンド実装後に永続化されます）');
    updateEditorUI(null); // 選択解除
  });
  
  // 削除ボタンクリック時
  deleteBtn.addEventListener('click', () => {
    if (!activePin) return;
    
    // 配列から削除
    pins = pins.filter(p => p.id !== activePin.id);
    updateEditorUI(null);
  });
  
  // セレクター変更時
  mapSelect.addEventListener('change', (e) => {
    selectedMapKey = e.target.value;
    updateEditorUI(null); // 切り替え時は選択を解除
    drawBackground();
  });
  
  ruleSelect.addEventListener('change', (e) => {
    selectedRuleKey = e.target.value;
    updateEditorUI(null);
    drawBackground();
  });
  
  // 初期起動処理
  window.addEventListener('load', () => {
    resizeCanvases();
    drawBackground();
  });
  
  window.addEventListener('resize', () => {
    resizeCanvases();
    drawBackground();
  });