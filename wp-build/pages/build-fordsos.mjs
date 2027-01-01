// For-DSOs page (id=22) — B2B sales sheet.
// 4-pillar icon grid + rollout timeline + terms detail rows.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const sectionsDir = resolve(here, '..', 'sections');
const nav    = JSON.parse(readFileSync(resolve(sectionsDir, '00-navbar.json'), 'utf-8'));
const footer = JSON.parse(readFileSync(resolve(sectionsDir, '08-footer.json'), 'utf-8'));

const P = 'pfordsos_';
const BONE = '#F3EEE5';
const INK  = '#1A1A1C';
const ACC  = '#B85C3C';

const heading = (id, title, klass, opt = {}) => ({
  id: P + id, elType: 'widget', widgetType: 'heading',
  settings: { title, header_size: opt.h || 'h2', _css_classes: klass, ...(opt.set || {}) }
});
const text = (id, html, klass, opt = {}) => ({
  id: P + id, elType: 'widget', widgetType: 'text-editor',
  settings: { editor: html, _css_classes: klass, ...(opt.set || {}) }
});

const ICONS = {
  cube:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 3 7.5v9L12 21l9-4.5v-9L12 3z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/></svg>',
  percent: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 18 12-12"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/></svg>',
  route:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 5h7a4 4 0 0 1 0 8h-4a4 4 0 0 0 0 8h7"/></svg>',
  signet:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>'
};

const CSS = `
.ap-dso *{box-sizing:border-box}
.ap-dso a{color:inherit}
.ap-eyebrow{font-family:Inter;font-size:12px;font-weight:500;letter-spacing:2px;text-transform:uppercase;color:${INK};margin:0}
.ap-eyebrow .elementor-heading-title{font:inherit;color:inherit;letter-spacing:inherit;margin:0}
.ap-h1 .elementor-heading-title{font-family:Fraunces;font-size:clamp(2.1rem,1rem + 4.6vw,4.75rem);font-weight:300;line-height:1.04;letter-spacing:-2px;color:${INK};margin:0}
.ap-h2 .elementor-heading-title{font-family:Fraunces;font-size:clamp(1.85rem,1rem + 2.5vw,2.6rem);font-weight:300;line-height:1.12;letter-spacing:-1px;color:${INK};margin:0}
.ap-h2-italic .elementor-heading-title{font-family:Fraunces;font-style:italic;font-size:clamp(1.95rem,1rem + 2.5vw,2.8rem);font-weight:300;line-height:1.08;letter-spacing:-1.2px;color:${INK};margin:0}
.ap-body{font-family:Inter;font-size:1.1875rem;line-height:1.7;color:rgba(26,26,28,0.88);max-width:62ch}
.ap-body p{margin:0}
.ap-body-dark{font-family:Inter;font-size:1.1875rem;line-height:1.7;color:rgba(243,238,229,0.88);max-width:62ch}
.ap-body-dark p{margin:0}
.ap-anchor-nav{font-family:Inter;font-size:13px;font-weight:500;letter-spacing:1.5px;text-transform:uppercase;margin:28px 0 0}
.ap-anchor-nav p{display:flex;gap:32px;flex-wrap:wrap;margin:0}
.ap-anchor-nav a{color:${INK};border-bottom:1px solid rgba(26,26,28,0.3);padding-bottom:4px;text-decoration:none;transition:border-color .2s}
.ap-anchor-nav a:hover{border-bottom-color:${INK}}

/* pillar cards */
.ap-pillar{padding:40px 36px;background:#FAF6EE;border:1px solid rgba(26,26,28,0.1);height:100%;display:flex;flex-direction:column;gap:18px;font-family:Inter;position:relative}
.ap-pillar p{margin:0}
.ap-pillar .icon{width:46px;height:46px;color:${ACC};display:flex;align-items:center;justify-content:center;background:${BONE};border:1px solid rgba(184,92,60,0.25);border-radius:50%}
.ap-pillar .icon svg{width:24px;height:24px}
.ap-pillar .kicker{font-size:11px;font-weight:600;letter-spacing:2.2px;text-transform:uppercase;color:rgba(26,26,28,0.55)}
.ap-pillar h4{font-family:Fraunces;font-size:1.55rem;font-weight:300;line-height:1.15;letter-spacing:-.5px;color:${INK};margin:0}
.ap-pillar .body{font-size:1.05rem;line-height:1.65;color:rgba(26,26,28,0.82);margin-top:auto}
.ap-pillar .nm{position:absolute;top:24px;right:32px;font-family:Fraunces;font-style:italic;font-size:14px;color:${ACC};letter-spacing:.4px}

/* timeline */
.ap-tl{font-family:Inter;color:${BONE}}
.ap-tl p{margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:48px;position:relative}
.ap-tl p::before{content:'';position:absolute;left:24px;right:24px;top:6px;height:1px;background:rgba(243,238,229,0.18)}
.ap-tl .phase{position:relative;padding-top:42px;display:block}
.ap-tl .phase::before{content:'';position:absolute;top:0;left:0;width:13px;height:13px;border-radius:50%;background:${ACC};box-shadow:0 0 0 4px ${INK}}
.ap-tl .ph{font-size:11px;font-weight:600;letter-spacing:2.2px;text-transform:uppercase;color:rgba(243,238,229,0.55);display:block;margin:0 0 14px}
.ap-tl .ti{font-family:Fraunces;font-size:1.65rem;font-weight:300;letter-spacing:-.5px;color:${BONE};display:block;margin:0 0 12px;line-height:1.15}
.ap-tl .td{font-size:1.05rem;line-height:1.65;color:rgba(243,238,229,0.82);display:block;margin:0}
.ap-tl .when{font-family:Fraunces;font-style:italic;font-size:13px;color:${ACC};display:block;margin:14px 0 0;letter-spacing:.3px}

/* terms rows */
.ap-term{font-family:Inter;padding:26px 0;border-bottom:1px solid rgba(26,26,28,0.14)}
.ap-term:first-of-type{border-top:1px solid rgba(26,26,28,0.14)}
.ap-term p{margin:0;display:grid;grid-template-columns:200px 1fr;gap:32px;align-items:start}
.ap-term strong{font-size:11px;font-weight:600;letter-spacing:2.2px;text-transform:uppercase;color:rgba(26,26,28,0.55);padding-top:6px}
.ap-term span{font-family:Fraunces;font-size:1.2rem;font-weight:300;line-height:1.4;color:${INK};letter-spacing:-.3px}
.ap-term em{font-style:italic;color:rgba(26,26,28,0.55);font-size:.85em;letter-spacing:0;margin-left:8px;font-family:Inter;font-weight:400}

.ap-cta-h .elementor-heading-title{font-family:Fraunces;font-style:italic;font-size:clamp(2.15rem,1rem + 5vw,4.75rem);font-weight:300;line-height:1.02;letter-spacing:-2px;color:${BONE};margin:0}
.ap-cta-eye .elementor-heading-title{font-family:Inter;font-size:12px;font-weight:500;letter-spacing:2px;text-transform:uppercase;color:${BONE};margin:0}
.ap-foot{font-family:Inter;font-size:12px;color:rgba(243,238,229,.5);letter-spacing:.3px}
.ap-foot p{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:24px;margin:0}
.ap-foot a{color:rgba(243,238,229,.7);text-decoration:none}
.ap-foot a.brand{font-family:Fraunces;font-size:18px;font-weight:500;letter-spacing:2px;color:${BONE};text-decoration:none}

/* fit qualification grid · two-column for/not-for */
.ap-fit-eye{font-family:Inter;font-size:11px;font-weight:600;letter-spacing:2.2px;text-transform:uppercase;color:rgba(26,26,28,0.55);margin:0 0 18px}
.ap-fit-eye p{margin:0}
.ap-fit-h .elementor-heading-title{font-family:Fraunces;font-style:italic;font-size:clamp(1.95rem,1rem + 2.5vw,2.8rem);font-weight:300;line-height:1.08;letter-spacing:-1.2px;color:${INK};margin:0}
.ap-fit{font-family:Inter;display:grid;grid-template-columns:1fr 1fr;gap:0;border-top:1px solid rgba(26,26,28,0.18)}
.ap-fit p{margin:0}
.ap-fit .col{padding:36px 40px 36px 0;border-bottom:1px solid rgba(26,26,28,0.14)}
.ap-fit .col:nth-child(even){padding-left:40px;border-left:1px solid rgba(26,26,28,0.14)}
.ap-fit .head{display:flex;align-items:baseline;gap:14px;margin:0 0 22px}
.ap-fit .head .mk{font-family:Fraunces;font-style:italic;font-size:18px;color:${ACC};letter-spacing:.3px}
.ap-fit .head .lbl{font-size:11px;font-weight:600;letter-spacing:2.2px;text-transform:uppercase;color:rgba(26,26,28,0.55)}
.ap-fit .intro{font-size:1.0625rem;line-height:1.6;color:rgba(26,26,28,0.82);margin:0 0 22px}
.ap-fit ul{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:18px}
.ap-fit li{position:relative;padding-left:22px;font-family:Fraunces;font-size:1.15rem;font-weight:300;line-height:1.4;letter-spacing:-.25px;color:${INK}}
.ap-fit li::before{content:'';position:absolute;left:0;top:11px;width:6px;height:6px;border-radius:50%;background:${ACC}}
.ap-fit li em{font-style:italic;color:rgba(26,26,28,0.55);font-size:.8em;letter-spacing:.2px;font-family:Inter;font-weight:400;display:block;margin-top:6px;line-height:1.5}

/* what-happens-next · numbered process steps */
.ap-pn-eye{font-family:Inter;font-size:11px;font-weight:600;letter-spacing:2.2px;text-transform:uppercase;color:rgba(26,26,28,0.55);margin:0 0 18px}
.ap-pn-eye p{margin:0}
.ap-pn-h .elementor-heading-title{font-family:Fraunces;font-style:italic;font-size:clamp(1.95rem,1rem + 2.5vw,2.8rem);font-weight:300;line-height:1.08;letter-spacing:-1.2px;color:${INK};margin:0}
.ap-pn{font-family:Inter;border-top:1px solid rgba(26,26,28,0.18)}
.ap-pn .row{display:grid;grid-template-columns:1fr 200px;gap:48px;padding:34px 0;border-bottom:1px solid rgba(26,26,28,0.14);align-items:start}
.ap-pn .row p{margin:0}
.ap-pn .num{font-family:Fraunces;font-style:italic;font-size:2.1rem;font-weight:300;line-height:1;color:${ACC};letter-spacing:-.5px}
.ap-pn .mid h5{font-family:Fraunces;font-size:1.55rem;font-weight:300;line-height:1.18;letter-spacing:-.4px;color:${INK};margin:0 0 8px}
.ap-pn .mid .body{font-size:1.05rem;line-height:1.65;color:rgba(26,26,28,0.82);margin:0}
.ap-pn .when{font-family:Inter;font-size:11px;font-weight:600;letter-spacing:2.2px;text-transform:uppercase;color:rgba(26,26,28,0.55);padding-top:10px}
.ap-pn .when em{font-style:normal;display:block;font-family:Fraunces;font-style:italic;font-size:14px;color:${ACC};text-transform:none;letter-spacing:.3px;margin-top:6px;font-weight:300}

/* FAQ — same accordion treatment as proof page */
.ap-faq{font-family:Inter;border-top:1px solid rgba(26,26,28,0.14)}
.ap-faq details{border-bottom:1px solid rgba(26,26,28,0.14);padding:0}
.ap-faq summary{list-style:none;cursor:pointer;padding:28px 56px 28px 0;font-family:Fraunces;font-size:clamp(1.2rem,1rem + .55vw,1.5rem);font-weight:300;line-height:1.32;letter-spacing:-.3px;color:${INK};position:relative;transition:color .2s}
.ap-faq summary::-webkit-details-marker{display:none}
.ap-faq summary::after{content:'+';position:absolute;right:6px;top:50%;transform:translateY(-50%);font-family:Inter;font-size:24px;font-weight:300;color:${ACC};transition:transform .25s}
.ap-faq details[open] summary{color:${ACC}}
.ap-faq details[open] summary::after{content:'–'}
.ap-faq .ans{padding:0 0 32px;font-size:1.0625rem;line-height:1.7;color:rgba(26,26,28,0.82);max-width:62ch}
.ap-faq .ans p{margin:0 0 14px}
.ap-faq .ans p:last-child{margin:0}
.ap-faq .ans em{font-family:Fraunces;font-style:italic;color:${ACC};font-size:.92em;letter-spacing:.2px}

@media(max-width:900px){.ap-tl p{grid-template-columns:1fr;gap:32px}.ap-tl p::before{display:none}.ap-tl .phase{padding-top:0;padding-left:32px}.ap-tl .phase::before{top:6px;left:0}}
@media(max-width:768px){.ap-term p{grid-template-columns:1fr;gap:8px}.ap-term strong{padding-top:0}.ap-fit{grid-template-columns:1fr}.ap-fit .col{padding:32px 0!important;border-left:none!important}.ap-pn .row{grid-template-columns:1fr;gap:14px}.ap-pn .when{padding-top:0}}
`.trim();

const styles = text('stylesV2', `<style>${CSS}</style>`, '');

// ── layout helpers ──────────────────────────────────────────────────
const pad = (t, b) => ({
  padding:        {unit:'px',top:String(t),right:'40',bottom:String(b),left:'40',isLinked:false},
  padding_tablet: {unit:'px',top:String(Math.round(t*.72)),right:'32',bottom:String(Math.round(b*.72)),left:'32',isLinked:false},
  padding_mobile: {unit:'px',top:String(Math.round(t*.52)),right:'22',bottom:String(Math.round(b*.52)),left:'22',isLinked:false} });
const section = (id, bg, t, b, widgets, extra = {}) => ({
  id: P+id, elType:'section', isInner:false,
  settings: { layout:'boxed', content_width:{unit:'px',size:1320}, ...pad(t,b), background_background:'classic', background_color:bg, css_classes:'ap-dso', ...extra },
  elements: [{ id: P+id+'col', elType:'column', settings:{ _column_size:100, space_between_widgets:{unit:'px',size:24} }, elements: widgets }]
});
const RULE = { border_border:'solid', border_width:{unit:'px',top:'1',right:'0',bottom:'0',left:'0',isLinked:false}, border_color:'rgba(26,26,28,0.12)' };

// ── FOR LAB GROUPS (address stays /for-dsos) ────────────────────────
const hero = section('hero', BONE, 200, 140, [
  styles,
  heading('hh1', 'See where robots fit across your dental labs', 'ap-h1', { h:'h1', set:{ _animation:'fadeInUp', _animation_delay:120 } }),
  text('hsub', '<p>BotAidRx assesses a dental lab case by case, at $750 per case. Start with one lab. Send a short form and a video walk-through, then talk with Dr. Lewis. The report shows which jobs a robot could help with in that lab and whether it could add a new service.</p>', 'ap-body', { set:{ _animation:'fadeInUp', _animation_delay:240 } })
]);
// Empty slot for the GoHighLevel inquiry form (same as homepage + optional number of labs). No form is built here.
const inquiry = section('inquiry', INK, 180, 180, [
  heading('inqh', 'Ask about your lab', 'ap-cta-h', { h:'h2', set:{ _animation:'fadeInUp' } }),
  { id: P+'inqslot', elType:'widget', widgetType:'html', settings:{ html:
    '<div id="ap-inquiry-form" style="max-width:680px;min-height:320px;border:1px dashed rgba(243,238,229,0.35);padding:28px;font-family:Inter;font-size:14px;line-height:1.7;color:rgba(243,238,229,0.6)">[INQUIRY FORM TO BE PASTED IN &mdash; not for publishing]<br/>Fields: Name &middot; Dental lab &middot; Work email &middot; Which jobs would you like help with? &middot; Number of labs (optional)<br/>Note: Please don&rsquo;t include patient names or details.<br/>Button: Send inquiry</div>' } }
], { _element_id:'inquiry' });

const data = [nav, hero, inquiry, footer];
writeFileSync(resolve(here, 'for-dsos.json'), JSON.stringify(data));
console.log('for-dsos →', JSON.stringify(data).length, 'bytes');
