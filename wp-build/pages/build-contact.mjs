// Contact page (id=23) — partner with us / segmented intake.
// Hero + 3 segmented path cards (DSO / Individual practitioner / Robotics company)
// then asymmetric concierge (email + meta) as the "or just email us" fallback.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const sectionsDir = resolve(here, '..', 'sections');
const nav    = JSON.parse(readFileSync(resolve(sectionsDir, '00-navbar.json'), 'utf-8'));
const footer = JSON.parse(readFileSync(resolve(sectionsDir, '08-footer.json'), 'utf-8'));

const P = 'pcontact_';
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
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/></svg>',
  cal:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v4M16 3v4"/></svg>',
  pin:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-7.5 8-13a8 8 0 1 0-16 0c0 5.5 8 13 8 13z"/><circle cx="12" cy="9" r="2.5"/></svg>',
  clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  net:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  tooth:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c-2.6 0-4.2 1.4-5.1 2.9-1 1.6-1.4 3.4-1.4 5 0 1.4.4 2.7.8 4 .4 1.4.7 2.8.9 4.2.2 1.5.6 2.9 1.6 2.9 1.1 0 1.4-1.6 1.7-3.2.2-1.1.4-2.2.5-2.5.1-.3.5-.3.6 0 .1.3.3 1.4.5 2.5.3 1.6.6 3.2 1.7 3.2 1 0 1.4-1.4 1.6-2.9.2-1.4.5-2.8.9-4.2.4-1.3.8-2.6.8-4 0-1.6-.4-3.4-1.4-5C16.2 4.4 14.6 3 12 3z"/></svg>',
  bot:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="7" width="16" height="13" rx="2"/><path d="M12 2v5"/><circle cx="12" cy="2.2" r="0.6" fill="currentColor"/><circle cx="9" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.2" fill="currentColor" stroke="none"/><path d="M9 16.5h6"/></svg>'
};

const CSS = `
.ap-contact *{box-sizing:border-box}
.ap-contact a{color:inherit}
.ap-eyebrow{font-family:Inter;font-size:12px;font-weight:500;letter-spacing:2px;text-transform:uppercase;color:${INK};margin:0}
.ap-eyebrow .elementor-heading-title{font:inherit;color:inherit;letter-spacing:inherit;margin:0}
.ap-h1-italic .elementor-heading-title{font-family:Fraunces;font-style:italic;font-size:clamp(2.3rem,1rem + 5.4vw,5.4rem);font-weight:300;line-height:1.0;letter-spacing:-2.4px;color:${INK};margin:0}
.ap-body{font-family:Inter;font-size:1.1875rem;line-height:1.7;color:rgba(26,26,28,0.88);max-width:62ch}
.ap-body p{margin:0}
.ap-body-dark{font-family:Inter;font-size:1.1875rem;line-height:1.7;color:rgba(243,238,229,0.88);max-width:62ch}
.ap-body-dark p{margin:0}

/* dominant email card */
.ap-prim{font-family:Inter;background:${INK};color:${BONE};padding:56px 56px 52px;display:flex;flex-direction:column;gap:28px;height:100%;position:relative;overflow:hidden}
.ap-prim p{margin:0}
.ap-prim .icon{width:48px;height:48px;color:${ACC};display:flex;align-items:center;justify-content:center;border:1px solid rgba(184,92,60,0.4);border-radius:50%}
.ap-prim .icon svg{width:24px;height:24px}
.ap-prim .kicker{font-size:11px;font-weight:600;letter-spacing:2.2px;text-transform:uppercase;color:rgba(243,238,229,0.55)}
.ap-prim .addr{font-family:Fraunces;font-style:italic;font-size:clamp(2rem,1rem + 3.4vw,3.4rem);font-weight:300;line-height:1.05;letter-spacing:-1.4px;color:${BONE};word-break:break-word}
.ap-prim .addr a{color:inherit;border-bottom:1px solid rgba(243,238,229,0.35);padding-bottom:6px;text-decoration:none;transition:border-color .2s}
.ap-prim .addr a:hover{border-bottom-color:${ACC}}
.ap-prim .copy{font-size:1.08rem;line-height:1.7;color:rgba(243,238,229,0.82);max-width:48ch;margin-top:auto}
.ap-prim .nm{position:absolute;top:32px;right:48px;font-family:Fraunces;font-style:italic;font-size:14px;color:${ACC};letter-spacing:.4px}

/* secondary stacked meta cards */
.ap-meta{font-family:Inter;background:${BONE};border:1px solid rgba(26,26,28,0.1);padding:36px 32px;display:flex;flex-direction:column;gap:14px}
.ap-meta p{margin:0}
.ap-meta .row{display:flex;align-items:center;gap:14px;font-size:11px;font-weight:600;letter-spacing:2.2px;text-transform:uppercase;color:rgba(26,26,28,0.55)}
.ap-meta svg{width:20px;height:20px;color:${ACC};flex-shrink:0}
.ap-meta h4{font-family:Fraunces;font-size:1.55rem;font-weight:300;line-height:1.18;letter-spacing:-.4px;color:${INK};margin:0}
.ap-meta .ml{font-size:1.05rem;line-height:1.6;color:rgba(26,26,28,0.82)}

/* segmented path cards */
.ap-paths-eye{font-family:Inter;font-size:11px;font-weight:600;letter-spacing:2.2px;text-transform:uppercase;color:rgba(26,26,28,0.55);margin:0 0 18px}
.ap-paths-eye p{margin:0}
.ap-paths-h .elementor-heading-title{font-family:Fraunces;font-style:italic;font-size:clamp(1.95rem,1rem + 2.5vw,2.8rem);font-weight:300;line-height:1.08;letter-spacing:-1.2px;color:${INK};margin:0}
.ap-path{font-family:Inter;background:#FAF6EE;border:1px solid rgba(26,26,28,0.1);padding:40px 36px;display:flex;flex-direction:column;gap:18px;height:100%;position:relative;transition:border-color .25s,transform .25s}
.ap-path:hover{border-color:${ACC};transform:translateY(-2px)}
.ap-path p{margin:0}
.ap-path .icon{width:46px;height:46px;color:${ACC};display:flex;align-items:center;justify-content:center;background:${BONE};border:1px solid rgba(184,92,60,0.25);border-radius:50%}
.ap-path .icon svg{width:24px;height:24px}
.ap-path .kicker{font-size:11px;font-weight:600;letter-spacing:2.2px;text-transform:uppercase;color:rgba(26,26,28,0.55)}
.ap-path h4{font-family:Fraunces;font-size:1.55rem;font-weight:300;line-height:1.18;letter-spacing:-.4px;color:${INK};margin:0}
.ap-path .body{font-size:1.0625rem;line-height:1.65;color:rgba(26,26,28,0.82);margin-top:0}
.ap-path ul{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:8px}
.ap-path ul li{position:relative;padding-left:18px;font-size:14px;line-height:1.5;color:rgba(26,26,28,0.78)}
.ap-path ul li::before{content:'';position:absolute;left:0;top:9px;width:5px;height:5px;border-radius:50%;background:${ACC}}
.ap-path .cta{margin-top:auto;padding-top:6px}
.ap-path .cta a{display:inline-flex;align-items:center;gap:10px;font-size:13px;font-weight:500;letter-spacing:1.5px;text-transform:uppercase;color:${INK};border-bottom:1px solid ${INK};padding:0 0 4px;text-decoration:none;transition:color .2s,border-color .2s}
.ap-path .cta a:hover{color:${ACC};border-bottom-color:${ACC}}
.ap-path .nm{position:absolute;top:24px;right:32px;font-family:Fraunces;font-style:italic;font-size:14px;color:${ACC};letter-spacing:.4px}

.ap-cta-h .elementor-heading-title{font-family:Fraunces;font-style:italic;font-size:clamp(2.15rem,1rem + 5vw,4.75rem);font-weight:300;line-height:1.02;letter-spacing:-2px;color:${BONE};margin:0}
.ap-cta-eye .elementor-heading-title{font-family:Inter;font-size:12px;font-weight:500;letter-spacing:2px;text-transform:uppercase;color:${BONE};margin:0}
.ap-foot{font-family:Inter;font-size:12px;color:rgba(243,238,229,.5);letter-spacing:.3px}
.ap-foot p{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:24px;margin:0}
.ap-foot a{color:rgba(243,238,229,.7);text-decoration:none}
.ap-foot a.brand{font-family:Fraunces;font-size:18px;font-weight:500;letter-spacing:2px;color:${BONE};text-decoration:none}

@media(max-width:900px){.ap-prim{padding:40px 32px}.ap-prim .nm{top:24px;right:24px}}
`.trim();

const styles = text('styles', `<style>${CSS}</style>`, '');

// ── layout helpers ──────────────────────────────────────────────────
const pad = (t, b) => ({
  padding:        {unit:'px',top:String(t),right:'40',bottom:String(b),left:'40',isLinked:false},
  padding_tablet: {unit:'px',top:String(Math.round(t*.72)),right:'32',bottom:String(Math.round(b*.72)),left:'32',isLinked:false},
  padding_mobile: {unit:'px',top:String(Math.round(t*.52)),right:'22',bottom:String(Math.round(b*.52)),left:'22',isLinked:false} });
const section = (id, bg, t, b, widgets, extra = {}) => ({
  id: P+id, elType:'section', isInner:false,
  settings: { layout:'boxed', content_width:{unit:'px',size:1320}, ...pad(t,b), background_background:'classic', background_color:bg, css_classes:'ap-contact', ...extra },
  elements: [{ id: P+id+'col', elType:'column', settings:{ _column_size:100, space_between_widgets:{unit:'px',size:24} }, elements: widgets }]
});
const RULE = { border_border:'solid', border_width:{unit:'px',top:'1',right:'0',bottom:'0',left:'0',isLinked:false}, border_color:'rgba(26,26,28,0.12)' };

// ── CONTACT ─────────────────────────────────────────────────────────
// [EMAIL TO BE CONFIRMED] is a draft marker: do not publish until the address is confirmed.
const hero = section('hero', BONE, 200, 200, [
  styles,
  heading('hh1', 'Ask about your dental lab', 'ap-h1-italic', { h:'h1', set:{ _animation:'fadeInUp', _animation_delay:120 } }),
  text('hsub', '<p>Tell us about your lab and the jobs you&rsquo;d like help with by sending an email to [EMAIL TO BE CONFIRMED] with the subject BotAidRx lab inquiry, or use the <a href="/#sec07cta">inquiry form on the homepage</a>. Please don&rsquo;t include patient names or details.</p>', 'ap-body', { set:{ _animation:'fadeInUp', _animation_delay:240 } }),
  text('hsub2', '<p>BotAidRx lab assessments are $750 per case. Dr. Ted Lewis, DMD, and Apical Dental are based in Indiana.</p>', 'ap-body', { set:{ _animation:'fadeInUp', _animation_delay:320 } })
]);

const data = [nav, hero, footer];
writeFileSync(resolve(here, 'contact.json'), JSON.stringify(data));
console.log('contact →', JSON.stringify(data).length, 'bytes');
