const zcatalyst = require('zcatalyst-sdk-node');

/**
 * Escapes single quotes and backslashes for ZCQL string literals.
 */
function escapeZcql(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

/**
 * Normalizes ZCQL rows: Catalyst returns [{ tableName: { ROWID, ... } }]
 */
function unwrapRows(rows, tableName) {
  if (!Array.isArray(rows)) return [];
  return rows.map((r) => (tableName && r[tableName] ? r[tableName] : r[Object.keys(r)[0]] || r));
}

function getCatalystApp(req) {
  if (req && req._catalystApp) return req._catalystApp;
  const app = req ? zcatalyst.initialize(req) : zcatalyst.initialize();
  if (req) req._catalystApp = app;
  return app;
}

async function zcqlQuery(app, sql) {
  const zcql = app.zcql();
  return zcql.executeZCQLQuery(sql);
}

async function insertRow(app, tableName, data) {
  const table = app.datastore().table(tableName);
  return table.insertRow(data);
}

async function updateRow(app, tableName, rowDataWithId) {
  const table = app.datastore().table(tableName);
  return table.updateRow(rowDataWithId);
}

async function deleteRow(app, tableName, rowId) {
  const table = app.datastore().table(tableName);
  return table.deleteRow(rowId);
}

async function getCacheSegment(app, segmentName) {
  const cache = app.cache();
  return segmentName ? cache.segment(segmentName) : cache.segment();
}

module.exports = {
  escapeZcql,
  unwrapRows,
  getCatalystApp,
  zcqlQuery,
  insertRow,
  updateRow,
  deleteRow,
  getCacheSegment,
};
