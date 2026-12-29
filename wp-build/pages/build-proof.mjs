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

// ── HERO ────────────────────────────────────────────────────────────
const hero = {
  id: P+'hero', elType:'section', isInner:false,
  settings: {
    layout:'boxed', content_width:{unit:'px',size:1320},
    padding:        {unit:'px',top:'200',right:'40',bottom:'110',left:'40',isLinked:false},
    padding_tablet: {unit:'px',top:'160',right:'32',bottom:'80', left:'32',isLinked:false},
    padding_mobile: {unit:'px',top:'120',right:'22',bottom:'60', left:'22',isLinked:false},
    background_background:'classic', background_color: BONE,
    css_classes: 'ap-proof'
  },
  elements: [{
    id: P+'hcol', elType:'column',
    settings: { _column_size:100, space_between_widgets:{unit:'px',size:24} },
    elements: [
      styles,
      heading('heyebrow', 'METHODOLOGY · HOW WE EARN A YES', 'ap-eyebrow', { h:'h6' }),
      heading('hh1', 'We diagnose before you buy. And we tell you what isn&rsquo;t proven.', 'ap-h1', { h:'h1', set:{ _animation:'fadeInUp', _animation_delay:120 } }),
      text('hsub', '<p>How we decide whether a robot belongs at your lab bench, and what keeps that recommendation honest.</p>', 'ap-body', { set:{ _animation:'fadeInUp', _animation_delay:240, _element_custom_width:{unit:'%',size:62} } }),
      text('hnav', '<p><a href="#case01">Independence</a><a href="#case02">Experience</a><a href="#case03">How we rate</a><a href="#authority">Your consult</a><a href="#faq">FAQ</a></p>', 'ap-anchor-nav', { set:{ _animation:'fadeInUp', _animation_delay:360 } })
    ]
  }]
};

// ── CASE STUDY SECTION ──────────────────────────────────────────────
const caseSection = ({i, anchor, icon, brand, locations, stat, statSuffix, statCap, h2, metrics, body, last}) => ({
  id: P+'case'+i, elType:'section', isInner:false,
  settings: {
    layout:'boxed', content_width:{unit:'px',size:1320},
    padding:        {unit:'px',top:'110',right:'40',bottom: last ? '160' : '110', left:'40',isLinked:false},
    padding_tablet: {unit:'px',top:'80', right:'32',bottom: last ? '110' : '80',  left:'32',isLinked:false},
    padding_mobile: {unit:'px',top:'56', right:'22',bottom: last ? '76'  : '56',  left:'22',isLinked:false},
    background_background:'classic', background_color: BONE,
    border_border:'solid', border_width:{unit:'px',top:'1',right:'0',bottom:'0',left:'0',isLinked:false},
    border_color:'rgba(26,26,28,0.12)',
    _element_id: anchor, css_classes:'ap-proof'
  },
  elements: [{
    id: P+'case'+i+'col', elType:'column',
    settings: { _column_size:100, space_between_widgets:{unit:'px',size:0}, max_width:{unit:'px',size:980} },
    elements: [
      // header strip (icon + numbered + brand + locations)
      text('case'+i+'head', `<p>${ICONS[icon]}<span>${brand}</span><span class="sep"></span><span>${locations}</span></p>`, 'ap-case-head', { set:{ _animation:'fadeInUp' } }),
      // headline stat
      heading('case'+i+'stat', stat + (statSuffix ? `<em>${statSuffix}</em>` : ''), 'ap-stat', { h:'h2', set:{ _animation:'fadeInUp', _animation_delay:100 } }),
      // stat caption (small italic line)
      text('case'+i+'cap', `<p>${statCap}</p>`, 'ap-stat-cap', { set:{ _animation:'fadeInUp', _animation_delay:180 } }),
      // italic h2 narrative anchor
      heading('case'+i+'h2', h2, 'ap-h2-italic', { h:'h2', set:{ _animation:'fadeInUp', _animation_delay:260 } }),
      // metrics strip (3 columns)
      ...(metrics.length ? [text('case'+i+'met', `<p>${metrics.map(m=>`<span><strong>${m.k}</strong><em>${m.v}</em></span>`).join('')}</p>`, 'ap-metrics', { set:{ _animation:'fadeInUp', _animation_delay:340 } })] : []),
      // body paragraph
      text('case'+i+'b', `<p>${body}</p>`, 'ap-body', { set:{ _animation:'fadeInUp', _animation_delay:420 } })
    ]
  }]
});

const case1 = caseSection({
  i:1, anchor:'case01', icon:'network',
  brand:'Independence', locations:'The recommendation, kept honest',
  stat:'$0', statSuffix:'', statCap:'Compensation accepted from any robotic manufacturer or distributor',
  h2:'The right robot for a lab isn’t always the most capable one. Independence is what keeps the call honest.',
  metrics:[
    { k:'Platforms tracked', v:'Global market' },
    { k:'Compensation accepted', v:'None' },
    { k:'Filter', v:'Fit, not capability' }
  ],
  body:'A one-bench lab and a multi-site production lab don’t need the same robot. We recommend what fits your space, your products and the jobs you need done, not the platform with the loudest demo reel. Manufacturers do not pay us to recommend them.'
});

const case2 = caseSection({
  i:2, anchor:'case02', icon:'bolt',
  brand:'Experience', locations:'Four decades in prosthodontics',
  stat:'40+', statSuffix:'', statCap:'Years in prosthodontics',
  h2:'Four decades in prosthodontics',
  metrics:[
    { k:'Background', v:'Prosthodontics' },
    { k:'Focus', v:'Dental lab bench work' },
    { k:'Adapters', v:'Designed by Dr. Lewis' }
  ],
  body:'Dr. Ted Lewis, DMD, has spent more than four decades in prosthodontics. He also designs adapters that let robot hands grip real lab tools, because robot hands can’t hold dental lab instruments the way a technician does.'
});

const case3 = caseSection({
  i:3, anchor:'case03', icon:'growth', last:true,
  brand:'How we rate', locations:'Proven · Demonstrated · Not yet proven',
  stat:'3', statSuffix:'', statCap:'Ratings, each with the evidence behind it',
  h2:'Every skill gets an honest rating',
  metrics:[],
  body:'<strong>Proven:</strong> this robot setup has done this job repeatedly in real working conditions.<br/><strong>Demonstrated:</strong> it has been shown, but not yet proven in daily production.<br/><strong>Not yet proven:</strong> we haven’t seen good evidence yet, and we tell you so.'
});

// ── AUTHORITY · the people behind the prescription ─────────────────
const authoritySec = {
  id: P+'auth', elType:'section', isInner:false,
  settings: {
    layout:'boxed', content_width:{unit:'px',size:1080},
    padding:        {unit:'px',top:'130',right:'40',bottom:'140',left:'40',isLinked:false},
    padding_tablet: {unit:'px',top:'90', right:'32',bottom:'100',left:'32',isLinked:false},
    padding_mobile: {unit:'px',top:'64', right:'22',bottom:'72', left:'22',isLinked:false},
    background_background:'classic', background_color: BONE,
    border_border:'solid', border_width:{unit:'px',top:'1',right:'0',bottom:'0',left:'0',isLinked:false},
    border_color:'rgba(26,26,28,0.12)',
    _element_id:'authority', css_classes:'ap-proof'
  },
  elements:[{
    id: P+'authcol', elType:'column', settings:{ _column_size:100, space_between_widgets:{unit:'px',size:0} },
    elements:[
      text('authk', '<p>YOUR CONSULT</p>', 'ap-auth-eye', { set:{ _animation:'fadeInUp' } }),
      heading('authh', 'Your consult is with a dentist, not a salesperson.', 'ap-auth-h', { h:'h2', set:{ _animation:'fadeInUp', _animation_delay:120, _margin:{unit:'px',top:'0',right:'0',bottom:'56',left:'0',isLinked:false} } }),
      text('authc1', "<p class=\"role\">FOUNDER</p><h3 class=\"name\">Dr. Ted Lewis<em>DMD · 40+ years in prosthodontics</em></h3><p class=\"bio\">Dr. Lewis runs the 20-minute recorded call in your BotAidRx&trade; assessment. He goes over your lab video with you, along with the jobs you want help with.</p><p class=\"creds\"><span><strong>Experience</strong><em>40+ years in prosthodontics</em></span><span><strong>Your consult</strong><em>20 minutes, recorded</em></span><span><strong>Manufacturer pay</strong><em>None accepted</em></span></p>", 'ap-auth-card', { set:{ _animation:'fadeInUp', _animation_delay:200 } })
    ]
  }]
};

// ── FAQ · honest answers to the five hardest questions ─────────────
const faqRow = (i, q, ansHtml) => text('faq'+i,
  `<details${i===1?' open':''}><summary>${q}</summary><div class="ans">${ansHtml}</div></details>`,
  '', { set:{ _animation:'fadeInUp', _animation_delay: 60*i } });

const faqSec = {
  id: P+'faq', elType:'section', isInner:false,
  settings:{
    layout:'boxed', content_width:{unit:'px',size:1080},
    padding:        {unit:'px',top:'130',right:'40',bottom:'140',left:'40',isLinked:false},
    padding_tablet: {unit:'px',top:'90', right:'32',bottom:'100',left:'32',isLinked:false},
    padding_mobile: {unit:'px',top:'64', right:'22',bottom:'72', left:'22',isLinked:false},
    background_background:'classic', background_color: BONE,
    border_border:'solid', border_width:{unit:'px',top:'1',right:'0',bottom:'0',left:'0',isLinked:false},
    border_color:'rgba(26,26,28,0.12)',
    _element_id:'faq', css_classes:'ap-proof'
  },
  elements:[{
    id: P+'faqcol', elType:'column', settings:{ _column_size:100, space_between_widgets:{unit:'px',size:0} },
    elements:[
      text('faqk', '<p>WHAT WE GET ASKED</p>', 'ap-auth-eye', { set:{ _animation:'fadeInUp' } }),
      heading('faqh', 'The questions every operator asks before they sign.', 'ap-auth-h', { h:'h2', set:{ _animation:'fadeInUp', _animation_delay:120, _margin:{unit:'px',top:'0',right:'0',bottom:'48',left:'0',isLinked:false} } }),
      {
        id: P+'faqwrap', elType:'widget', widgetType:'text-editor',
        settings: { _css_classes:'ap-faq', editor: [
          "<details open><summary>Where are the case studies?</summary><div class=\"ans\"><p>We don&rsquo;t publish made-up case studies or stock-photo testimonials. What you get is a rating for each skill with the evidence behind it, including the skills that aren&rsquo;t proven yet.</p></div></details>",
          "<details><summary>Why a lease instead of selling us the hardware?</summary><div class=\"ans\"><p>Robots are changing quickly. A lease that renews annually means you aren&rsquo;t tied to a machine you bought outright.</p></div></details>",
          "<details><summary>What if a better robot comes out mid-contract?</summary><div class=\"ans\"><p>The contract renews annually, so that&rsquo;s the point to look again at what fits your lab.</p></div></details>",
          "<details><summary>Do you advise on surgical or clinical robots?</summary><div class=\"ans\"><p>No. BotAidRx focuses on dental lab work. It does not advise on surgical or clinical robotics.</p></div></details>",
          "<details><summary>Who is responsible for the finished appliance?</summary><div class=\"ans\"><p>Final responsibility for the appliance rests with the treating dentist, not Apical or the laboratory.</p></div></details>"
        ].join('') }
      }
    ]
  }]
};

// ── CTA (dark) ─────────────────────────────────────────────────────
const ctaSec = {
  id: P+'cta', elType:'section', isInner:false,
  settings: {
    layout:'boxed', content_width:{unit:'px',size:1320},
    padding:        {unit:'px',top:'180',right:'40',bottom:'180',left:'40',isLinked:false},
    padding_tablet: {unit:'px',top:'130',right:'32',bottom:'130',left:'32',isLinked:false},
    padding_mobile: {unit:'px',top:'96', right:'22',bottom:'96', left:'22',isLinked:false},
    background_background:'classic', background_color: INK, css_classes:'ap-proof'
  },
  elements: [{
    id: P+'ctacol', elType:'column', settings:{ _column_size:100, space_between_widgets:{unit:'px',size:32} },
    elements: [
      heading('ctak', 'NEXT', 'ap-cta-eye', { h:'h6', set:{ _animation:'fadeInUp' } }),
      heading('ctah', 'See what fits your lab.', 'ap-cta-h', { h:'h2', set:{ _animation:'fadeInUp', _animation_delay:120 } }),
      text('ctab', '<p>Start with a BotAidRx assessment, or book a 30-minute call with your lab lead and whoever signs off on budget.</p>', 'ap-body-dark', { set:{ _animation:'fadeInUp', _animation_delay:240 } }),
      { id: P+'ctabtn', elType:'widget', widgetType:'button',
        settings:{ text:'Book a demo', link:{url:'/#sec07cta'},
                   background_color:ACC, button_text_color:BONE, hover_background_color:BONE, hover_color:INK,
                   border_radius:{unit:'px',top:'0',right:'0',bottom:'0',left:'0',isLinked:true},
                   text_padding:{unit:'px',top:'20',right:'32',bottom:'20',left:'32',isLinked:false},
                   selected_icon:{value:'fas fa-arrow-right',library:'fa-solid'}, icon_align:'right',
                   _animation:'fadeInUp', _animation_delay:360 } }
    ]
  }]
};

// ── FOOTER ──────────────────────────────────────────────────────────
// footer imported from sections/08-footer.json (shared cross-page primitive)

// also update hero anchor nav to surface new sections
hero.elements[0].elements[4].settings.editor =
  '<p><a href="#case01">Independence</a><a href="#case02">Experience</a><a href="#case03">How we rate</a><a href="#authority">Your consult</a><a href="#faq">FAQ</a></p>';

// ── ASSEMBLE ────────────────────────────────────────────────────────
const data = [nav, hero, case1, case2, case3, authoritySec, faqSec, ctaSec, footer];
writeFileSync(resolve(here, 'proof.json'), JSON.stringify(data));
console.log('proof →', JSON.stringify(data).length, 'bytes');
