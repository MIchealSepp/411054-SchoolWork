/**
 * Google Apps Script for Flashcards app
 * Endpoints:
 *  - GET ?action=autofill&word=WORD  => returns JSON with translation/pos/example/root
 *  - POST ?action=save (JSON body)   => saves word data to Spreadsheet (creates one if missing)
 */

function doGet(e) {
  var action = e.parameter && e.parameter.action;
  if (action === 'autofill') return autoFill(e);
  if (action === 'save') return saveWordFromParams(e.parameter);
  return jsonResponse({ok:true, msg:'GAS running'});
}

function doOptions(e) {
  return jsonResponse({ok:true, msg:'CORS preflight'});
}

function autoFill(e) {
  var word = (e.parameter && e.parameter.word) || '';
  if (!word) return jsonResponse({ok:false, msg:'no word provided'});
  try {
    var dictUrl = 'https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(word);
    var transUrl = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(word) + '&langpair=' + encodeURIComponent('en|zh-CN');
    var dictResp = UrlFetchApp.fetch(dictUrl, {muteHttpExceptions:true});
    var transResp = UrlFetchApp.fetch(transUrl, {muteHttpExceptions:true});
    var dictJson = JSON.parse(dictResp.getContentText());
    var transJson = JSON.parse(transResp.getContentText());
    var dictEntry = Array.isArray(dictJson) ? dictJson[0] : dictJson;
    var meaning = dictEntry && dictEntry.meanings && dictEntry.meanings[0];
    var definition = meaning && meaning.definitions && meaning.definitions[0];

    var result = {
      ok: true,
      word: word,
      translation: (transJson && transJson.responseData && transJson.responseData.translatedText) || '',
      pos: (meaning && meaning.partOfSpeech) || '',
      example: (definition && definition.example) || (definition && definition.definition) || '',
      rootHint: generateRootHint(word),
      rawDict: dictJson,
      rawTranslation: transJson
    };
    return jsonResponse(result);
  } catch (err) {
    return jsonResponse({ok:false, msg: err.message});
  }
}

function doPost(e) {
  var action = e.parameter && e.parameter.action;
  if (action === 'save') return saveWordFromParams(e.parameter);
  return jsonResponse({ok:false, msg:'unknown action'});
}

function jsonResponse(payload) {
  var output = ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
  return output;
}

function saveWord(e) {
  var content = e.postData && e.postData.contents;
  var data;
  try { data = content ? JSON.parse(content) : {}; } catch (err) { data = {}; }
  return saveWordObject({
    word: data.word || e.parameter.word || '',
    translation: data.translation || e.parameter.translation || '',
    pos: data.pos || e.parameter.pos || '',
    example: data.example || e.parameter.example || '',
    root: data.root || e.parameter.root || '',
  });
}

function saveWordFromParams(params) {
  return saveWordObject({
    word: params.word || '',
    translation: params.translation || '',
    pos: params.pos || '',
    example: params.example || '',
    root: params.root || '',
  });
}

function saveWordObject(data) {
  var word = data.word || '';
  var translation = data.translation || '';
  var pos = data.pos || '';
  var example = data.example || '';
  var root = data.root || '';

  // 使用預設的試算表 ID
  var ssId = '19F99KcaAe9sFg6NKbiZi6RdHxstBFoN-Yeq-NJX2A4c';
  
  try {
    var ss = SpreadsheetApp.openById(ssId);
    var sheet = ss.getSheets()[0];
    
    // 檢查是否需要添加標題
    if (sheet.getLastRow() === 0) {
      var header = ['Timestamp', 'Word', 'Translation', 'POS', 'Example', 'Root'];
      sheet.appendRow(header);
    }
    
    sheet.appendRow([new Date(), word, translation, pos, example, root]);
    return jsonResponse({ok:true, spreadsheetId: ssId});
  } catch (err) {
    return jsonResponse({ok:false, msg: '無法存取試算表: ' + err.message});
  }
}

function generateRootHint(word) {
  var prefixes = ['un','re','dis','pre','post','sub','inter','trans','over','under'];
  var suffixes = ['ing','ed','ful','less','able','ible','ive','tion','sion','ment'];
  var w = word.toLowerCase();
  for (var i=0;i<prefixes.length;i++){
    var p = prefixes[i];
    if (w.startsWith(p) && w.length > p.length + 2) return '可能包含前綴 ' + p + '，字根為 "' + word.slice(p.length) + '"';
  }
  for (var j=0;j<suffixes.length;j++){
    var s = suffixes[j];
    if (w.endsWith(s) && w.length > s.length + 2) return '可能包含字尾 ' + s + '，字根為 "' + word.slice(0, -s.length) + '"';
  }
  return '';
}
