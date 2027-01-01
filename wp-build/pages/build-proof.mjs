// Proof page (id=21) — editorial big-stat layout.
// Each case study: huge headline number + supporting metrics strip + narrative.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const sectionsDir = resolve(here, '..', 'sections');
const nav    = JSON.parse(readFileSync(resolve(sectionsDir, '00-navbar.json'), 'utf-8'));
const footer = JSON.parse(readFileSync(resolve(sectionsDir, '08-footer.json'), 'utf-8'));

const P = 'pproof_';
const BONE = '#F3EEE5';
const INK  = '#1A1A1C';
const ACC  = '#B85C3C';

// ── helpers ─────────────────────────────────────────────────────────
const heading = (id, title, klass, opt = {}) => ({
  id: P + id, elType: 'widget', widgetType: 'heading',
  settings: { title, header_size: opt.h || 'h2', _css_classes: klass, ...(opt.set || {}) }
});
const text = (id, html, klass, opt = {}) => ({
  id: P + id, elType: 'widget', widgetType: 'text-editor',
  settings: { editor: html, _css_classes: klass, ...(opt.set || {}) }
});

// SVG icon strings (currentColor-friendly)
const ICONS = {
  network: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M12 7.5v3M9.5 11.5h5M7 17l2.5-4M17 17l-2.5-4"/></svg>',
  bolt:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/></svg>',
  growth:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18M5 16l4-5 4 3 6-8"/><path d="M14 6h5v5"/></svg>'
};

// ── page-level CSS ──────────────────────────────────────────────────
const CSS = `
.ap-proof *{box-sizing:border-box}
.ap-proof a{color:inherit}
.ap-eyebrow{font-family:Inter;font-size:12px;font-weight:500;letter-spacing:2px;text-transform:uppercase;color:${INK};margin:0}
.ap-eyebrow .elementor-heading-title{font:inherit;color:inherit;letter-spacing:inherit;margin:0}
.ap-h1 .elementor-heading-title{font-family:Fraunces;font-size:clamp(2.1rem,1rem + 4.6vw,4.75rem);font-weight:300;line-height:1.04;letter-spacing:-2px;color:${INK};margin:0}
.ap-h2-italic .elementor-heading-title{font-family:Fraunces;font-style:italic;font-size:clamp(2.1rem,1rem + 3vw,3.4rem);font-weight:300;line-height:1.05;letter-spacing:-1.4px;color:${INK};margin:0}
.ap-body{font-family:Inter;font-size:1.1875rem;line-height:1.7;color:rgba(26,26,28,0.88);max-width:62ch}
.ap-body p{margin:0}
.ap-body-dark{font-family:Inter;font-size:1.1875rem;line-height:1.7;color:rgba(243,238,229,0.88);max-width:62ch}
.ap-body-dark p{margin:0}

/* huge headline stat */
.ap-stat{font-family:Fraunces;font-weight:300;font-variant-numeric:tabular-nums;color:${INK};line-height:.92;letter-spacing:-5px;margin:0 0 12px}
.ap-stat .elementor-heading-title{font:inherit;color:inherit;letter-spacing:inherit;margin:0;font-size:clamp(4.5rem,3rem + 8vw,11rem)}
.ap-stat .elementor-heading-title em{font-style:italic;color:${ACC};font-size:.55em;letter-spacing:-1px;margin-left:8px;vertical-align:.18em}
.ap-stat-cap{font-family:Inter;font-size:15px;color:rgba(26,26,28,0.68);letter-spacing:.3px;line-height:1.55;margin:0 0 56px}
.ap-stat-cap p{margin:0}

/* case-row chrome */
.ap-case-head{display:flex;align-items:center;gap:18px;font-family:Inter;font-size:11px;font-weight:600;letter-spacing:2.2px;text-transform:uppercase;color:rgba(26,26,28,0.55);margin:0 0 28px}
.ap-case-head p{margin:0;display:flex;align-items:center;gap:18px}
.ap-case-head svg{width:22px;height:22px;color:${ACC};flex-shrink:0}
.ap-case-head .num{font-family:Fraunces;font-style:italic;font-size:15px;font-weight:300;color:${ACC};letter-spacing:.5px}
.ap-case-head .sep{width:32px;height:1px;background:rgba(26,26,28,0.25)}

/* supporting metric strip */
.ap-metrics{font-family:Inter;border-top:1px solid rgba(26,26,28,0.14);border-bottom:1px solid rgba(26,26,28,0.14);padding:22px 0;margin:32px 0 28px}
.ap-metrics p{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin:0}
.ap-metrics span{display:block}
.ap-metrics strong{display:block;font-size:11px;font-weight:600;letter-spacing:1.8px;text-transform:uppercase;color:rgba(26,26,28,0.55);margin-bottom:6px}
.ap-metrics em{font-style:normal;font-family:Fraunces;font-size:1.4rem;font-weight:300;color:${INK};font-variant-numeric:tabular-nums;letter-spacing:-.4px;display:block}

/* anchor nav under hero */
.ap-anchor-nav{font-family:Inter;font-size:13px;font-weight:500;letter-spacing:1.5px;text-transform:uppercase;margin:28px 0 0}
.ap-anchor-nav p{display:flex;gap:32px;flex-wrap:wrap;margin:0}
.ap-anchor-nav a{color:${INK};border-bottom:1px solid rgba(26,26,28,0.3);padding-bottom:4px;text-decoration:none;transition:border-color .2s}
.ap-anchor-nav a:hover{border-bottom-color:${INK}}

/* authority section — people behind the work */
.ap-auth-eye{font-family:Inter;font-size:11px;font-weight:600;letter-spacing:2.2px;text-transform:uppercase;color:rgba(26,26,28,0.55);margin:0 0 18px}
.ap-auth-eye p{margin:0}
.ap-auth-h .elementor-heading-title{font-family:Fraunces;font-style:italic;font-size:clamp(2rem,1rem + 3vw,3.4rem);font-weight:300;line-height:1.06;letter-spacing:-1.4px;color:${INK};margin:0}
.ap-auth-card{font-family:Inter;padding:36px 0 0;border-top:1px solid rgba(26,26,28,0.18);display:grid;grid-template-columns:180px 1fr;gap:8px 48px;align-items:start}
.ap-auth-card .role{grid-column:1;grid-row:1;font-size:11px;font-weight:600;letter-spacing:2.2px;text-transform:uppercase;color:rgba(26,26,28,0.55);margin:0 0 10px}
.ap-auth-card .name{grid-column:2;grid-row:1;font-family:Fraunces;font-size:1.7rem;font-weight:300;line-height:1.15;letter-spacing:-.5px;color:${INK};margin:0 0 6px}
.ap-auth-card .name em{font-style:italic;color:${ACC};font-size:.7em;letter-spacing:.4px;margin-left:8px}
.ap-auth-card .since{grid-column:1;grid-row:2;font-family:Fraunces;font-style:italic;font-size:14px;color:${ACC};letter-spacing:.3px;display:block;margin-bottom:18px}
.ap-auth-card .bio{grid-column:2;grid-row:2;font-size:1.05rem;line-height:1.7;color:rgba(26,26,28,0.85);margin:0}
.ap-auth-card .creds{grid-column:2;grid-row:3;display:grid;grid-template-columns:repeat(2,1fr);gap:14px 32px;margin:22px 0 0;padding-top:18px;border-top:1px solid rgba(26,26,28,0.1)}
.ap-auth-card .creds span{display:block}
.ap-auth-card .creds strong{display:block;font-size:10px;font-weight:600;letter-spacing:1.8px;text-transform:uppercase;color:rgba(26,26,28,0.5);margin-bottom:4px}
.ap-auth-card .creds em{font-style:normal;font-family:Fraunces;font-size:1.05rem;font-weight:300;color:${INK};letter-spacing:-.2px;display:block;line-height:1.35}

/* FAQ — accordion-less detail/summary */
.ap-faq{font-family:Inter;border-top:1px solid rgba(26,26,28,0.14)}
.ap-faq details{border-bottom:1px solid rgba(26,26,28,0.14);padding:0}
.ap-faq summary{list-style:none;cursor:pointer;padding:28px 56px 28px 0;font-family:Fraunces;font-size:clamp(1.2rem,1rem + .55vw,1.5rem);font-weight:300;line-height:1.32;letter-spacing:-.3px;color:${INK};position:relative;transition:color .2s}
.ap-faq summary::-webkit-details-marker{display:none}
.ap-faq summary::after{content:'+';position:absolute;right:6px;top:50%;transform:translateY(-50%);font-family:Inter;font-size:24px;font-weight:300;color:${ACC};transition:transform .25s,content .2s}
.ap-faq details[open] summary{color:${ACC}}
.ap-faq details[open] summary::after{content:'–'}
.ap-faq .ans{padding:0 0 32px;font-size:1.0625rem;line-height:1.7;color:rgba(26,26,28,0.82);max-width:62ch}
.ap-faq .ans p{margin:0 0 14px}
.ap-faq .ans p:last-child{margin:0}
.ap-faq .ans em{font-family:Fraunces;font-style:italic;color:${ACC};font-size:.92em;letter-spacing:.2px}

@media(max-width:768px){.ap-auth-card{grid-template-columns:1fr;gap:8px}.ap-auth-card .role,.ap-auth-card .name,.ap-auth-card .since,.ap-auth-card .bio,.ap-auth-card .creds{grid-column:1;grid-row:auto}.ap-auth-card .creds{grid-template-columns:1fr;gap:14px}}

/* CTA + footer reused style */
.ap-cta-h .elementor-heading-title{font-family:Fraunces;font-style:italic;font-size:clamp(2.15rem,1rem + 5vw,4.75rem);font-weight:300;line-height:1.02;letter-spacing:-2px;color:${BONE};margin:0}
.ap-cta-eye .elementor-heading-title{font-family:Inter;font-size:12px;font-weight:500;letter-spacing:2px;text-transform:uppercase;color:${BONE};margin:0}
.ap-foot{font-family:Inter;font-size:12px;color:rgba(243,238,229,.5);letter-spacing:.3px}
.ap-foot p{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:24px;margin:0}
.ap-foot a{color:rgba(243,238,229,.7);text-decoration:none}
.ap-foot a.brand{font-family:Fraunces;font-size:18px;font-weight:500;letter-spacing:2px;color:${BONE};text-decoration:none}

@media(max-width:768px){.ap-stat .elementor-heading-title{letter-spacing:-3px}.ap-metrics p{grid-template-columns:1fr;gap:18px}}
`.trim();

const styles = text('stylesV2', `<style>${CSS}</style>`, '');

// ── layout helpers ──────────────────────────────────────────────────
const pad = (t, b) => ({
  padding:        {unit:'px',top:String(t),right:'40',bottom:String(b),left:'40',isLinked:false},
  padding_tablet: {unit:'px',top:String(Math.round(t*.72)),right:'32',bottom:String(Math.round(b*.72)),left:'32',isLinked:false},
  padding_mobile: {unit:'px',top:String(Math.round(t*.52)),right:'22',bottom:String(Math.round(b*.52)),left:'22',isLinked:false} });
const section = (id, bg, t, b, widgets, extra = {}) => ({
  id: P+id, elType:'section', isInner:false,
  settings: { layout:'boxed', content_width:{unit:'px',size:1320}, ...pad(t,b), background_background:'classic', background_color:bg, css_classes:'ap-proof', ...extra },
  elements: [{ id: P+id+'col', elType:'column', settings:{ _column_size:100, space_between_widgets:{unit:'px',size:24} }, elements: widgets }]
});
const RULE = { border_border:'solid', border_width:{unit:'px',top:'1',right:'0',bottom:'0',left:'0',isLinked:false}, border_color:'rgba(26,26,28,0.12)' };

// ── HOW WE RATE (address stays /proof) ──────────────────────────────
const hero = section('hero', BONE, 200, 110, [
  styles,
  heading('hh1', 'How we decide where a robot belongs', 'ap-h1', { h:'h1', set:{ _animation:'fadeInUp', _animation_delay:120 } }),
  text('hsub', '<p>Dr. Lewis reviews each dental lab&rsquo;s own work, space and equipment before recommending a robot.</p>', 'ap-body', { set:{ _animation:'fadeInUp', _animation_delay:240 } })
]);
const block = (i, h, body, last) => section('blk'+i, BONE, 110, last ? 160 : 110, [
  heading('blk'+i+'h', h, 'ap-h2-italic', { h:'h2', set:{ _animation:'fadeInUp' } }),
  text('blk'+i+'b', '<p>' + body + '</p>', 'ap-body', { set:{ _animation:'fadeInUp', _animation_delay:120 } })
], RULE);
const evidence = block(1, 'Each skill is rated with its evidence', 'Every skill is rated Proven, Demonstrated, or Not yet proven. The report explains the evidence behind each rating.');
const report   = block(2, 'What your report contains', 'A rating table, findings about doorways, power, ventilation and Wi-Fi, a shortlist of two or three robots, adapter recommendations, and a 30, 60 and 90 day plan.');
const privacy  = block(3, 'Your lab&rsquo;s privacy', 'We ask you to keep patient information out of your intake answers and videos. We delete your video on request.', true);

const data = [nav, hero, evidence, report, privacy, footer];
writeFileSync(resolve(here, 'proof.json'), JSON.stringify(data));
console.log('proof →', JSON.stringify(data).length, 'bytes');
