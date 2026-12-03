// Catatan Minum Si Kecil - penyimpanan di Google Sheets (Apps Script)
// Tempel di Extensions > Apps Script pada spreadsheet kamu.
//
// 1. GANTI kode rahasia di bawah (minimal 12 huruf/angka, tanpa spasi).
// 2. Simpan, lalu Deploy > New deployment > Web app:
//      Execute as: Me      Who has access: Anyone
// 3. Setiap kali kode ini diubah: Deploy > Manage deployments > pensil > Version: New version > Deploy.
//
// Data disimpan di lembar "Data" (jangan diubah manual).
// Untuk melihat tabel yang mudah dibaca, buka menu "Catatan Bayi > Buat tabel ringkas".

const KODE = 'ganti-kode-ini-12';
const DATA = 'Data';

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(DATA);
  if (!s) {
    s = ss.insertSheet(DATA);
    s.getRange('A:C').setNumberFormat('@');
    s.getRange(1, 1, 1, 5).setValues([['koleksi', 'id', 'json', 'diperbarui', 'hapus']]);
    s.setFrozenRows(1);
  }
  return s;
}

// Baca: ?kode=...&since=ms  -> baris yang berubah sejak waktu itu
function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    if (p.kode !== KODE) return out_({ ok: false, error: 'kode' });
    if (p.action === 'ping') return out_({ ok: true, now: Date.now() });
    const since = Number(p.since) || 0;
    const s = sheet_();
    const n = s.getLastRow() - 1;
    const rows = [];
    if (n > 0) {
      const v = s.getRange(2, 1, n, 5).getValues();
      for (let i = 0; i < n; i++) {
        if (Number(v[i][3]) > since) rows.push([String(v[i][0]), String(v[i][1]), v[i][4] ? null : String(v[i][2]), Number(v[i][3])]);
      }
    }
    return out_({ ok: true, now: Date.now(), rows: rows });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  }
}

// Tulis: body JSON {kode, ops:[{c:'feeds', id:'abc', d:{...} atau null untuk hapus}]}
function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.kode !== KODE) return out_({ ok: false, error: 'kode' });
    const ops = body.ops || [];
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      const s = sheet_();
      const n = s.getLastRow() - 1;
      const idx = {};
      if (n > 0) {
        const k = s.getRange(2, 1, n, 2).getValues();
        for (let i = 0; i < n; i++) idx[k[i][0] + '|' + k[i][1]] = i + 2;
      }
      const now = Date.now();
      const adds = [];
      ops.forEach(function (o) {
        const key = o.c + '|' + o.id;
        const del = o.d === null || o.d === undefined;
        const json = del ? '' : JSON.stringify(o.d);
        if (idx[key]) {
          const r = idx[key];
          if (del) s.getRange(r, 4, 1, 2).setValues([[now, 1]]);
          else s.getRange(r, 3, 1, 3).setValues([[json, now, 0]]);
        } else if (!del) {
          adds.push([o.c, o.id, json, now, 0]);
        }
      });
      if (adds.length) {
        const r = s.getLastRow() + 1;
        s.getRange(r, 1, adds.length, 3).setNumberFormat('@');
        s.getRange(r, 1, adds.length, 5).setValues(adds);
      }
      return out_({ ok: true, now: now });
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  }
}

// Menu untuk membuat tabel yang mudah dibaca (Profil, Minum, Berat, Tinggi)
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Catatan Bayi').addItem('Buat tabel ringkas', 'ringkas').addToUi();
}
function ringkas() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const v = sheet_().getDataRange().getValues().slice(1).filter(function (r) { return !r[4] && r[2]; });
  const by = { profiles: [], feeds: [], weights: [], heights: [] };
  v.forEach(function (r) { if (by[r[0]]) { try { by[r[0]].push(JSON.parse(r[2])); } catch (e) {} } });
  const nama = {};
  by.profiles.forEach(function (p) { nama[p.id] = p.nama; });
  const tgl = function (ms) { return Utilities.formatDate(new Date(ms), ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd'); };
  const jam = function (ms) { return Utilities.formatDate(new Date(ms), ss.getSpreadsheetTimeZone(), 'HH:mm'); };
  const JENIS = { dbf: 'ASI DBF', perah: 'ASI perah', sufor: 'Sufor' };
  const tulis = function (n, head, rows) {
    let s = ss.getSheetByName(n);
    if (s) s.clear(); else s = ss.insertSheet(n);
    s.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
    if (rows.length) s.getRange(2, 1, rows.length, head.length).setValues(rows);
    s.setFrozenRows(1);
  };
  tulis('Profil', ['Nama', 'Lahir', 'Jenis kelamin', 'Berat (kg)', 'Tinggi (cm)'],
    by.profiles.map(function (p) { return [p.nama, p.lahir, p.jk === 'L' ? 'Laki-laki' : p.jk === 'P' ? 'Perempuan' : '', p.bb || '', p.tb || '']; }));
  tulis('Minum', ['Tanggal', 'Jam', 'Jenis', 'ml', 'Bayi'],
    by.feeds.sort(function (a, b) { return a.t - b.t; }).map(function (f) { return [tgl(f.t), jam(f.t), JENIS[f.type] || f.type, f.ml || '', nama[f.bayi] || '']; }));
  tulis('Berat', ['Tanggal', 'Berat (kg)', 'Catatan', 'Bayi'],
    by.weights.sort(function (a, b) { return a.t - b.t; }).map(function (w) { return [tgl(w.t), w.kg, w.cat || '', nama[w.bayi] || '']; }));
  tulis('Tinggi', ['Tanggal', 'Tinggi (cm)', 'Catatan', 'Bayi'],
    by.heights.sort(function (a, b) { return a.t - b.t; }).map(function (h) { return [tgl(h.t), h.cm, h.cat || '', nama[h.bayi] || '']; }));
}
