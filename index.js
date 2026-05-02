import { parse } from 'csv-parse/sync';
import { stringify } from 'csv-stringify/sync';
import { readFileSync, writeFileSync } from 'fs';
import { resolveMx } from 'dns/promises';

const PROVIDERS = [
  [/google|gmail|googlemail/i, 'Google Workspace'],
  [/outlook|protection\.outlook|microsoft|exchangelabs/i, 'Microsoft 365'],
  [/zoho/i, 'Zoho Mail'],
  [/yandex/i, 'Yandex'],
  [/mail\.ru/i, 'Mail.ru'],
  [/proofpoint|pphosted/i, 'Proofpoint'],
  [/mimecast/i, 'Mimecast'],
  [/barracuda/i, 'Barracuda'],
  [/amazonaws|amazon|aws/i, 'Amazon SES'],
  [/sendgrid/i, 'SendGrid'],
  [/mailgun/i, 'Mailgun'],
  [/postmark/i, 'Postmark'],
  [/yahoo|ymail/i, 'Yahoo'],
  [/icloud|apple/i, 'iCloud'],
  [/secureserver|godaddy/i, 'GoDaddy / Open-Xchange'],
  [/fastmail|messagingengine/i, 'Fastmail'],
];
function classify(host) { for (const [re, name] of PROVIDERS) if (re.test(host)) return name; return 'Other'; }

const [input='input.csv', output='output.csv', col='email'] = process.argv.slice(2);
const rows = parse(readFileSync(input), { columns: true, skip_empty_lines: true });
const cache = {};
for (const r of rows) {
  const d = ((r[col]||'').split('@')[1]||'').trim().toLowerCase();
  if (!d) { r.esp = ''; continue; }
  if (!(d in cache)) {
    try { const mx = (await resolveMx(d)).sort((a,b)=>a.priority-b.priority); cache[d] = mx.length ? classify(mx[0].exchange) : 'no-mx'; }
    catch { cache[d] = 'error'; }
  }
  r.esp = cache[d];
}
writeFileSync(output, stringify(rows, { header: true }));
console.log(`OK identified ESP for ${rows.length} rows`);