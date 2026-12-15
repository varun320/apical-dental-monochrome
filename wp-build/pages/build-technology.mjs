// Builds the Technology page (id=20) — BotAidRx lab-assessment layout.
// Dental-lab robotics only. Nothing here implies clinical / on-patient use.
// Each visible item is a separate Elementor widget (heading / text-editor / image / button).
// Typography styling lives in a single page-level <style> block via the ap-styles widget.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const sectionsDir = resolve(here, '..', 'sections');
const nav    = JSON.parse(readFileSync(resolve(sectionsDir, '00-navbar.json'), 'utf-8'));
const footer = JSON.parse(readFileSync(resolve(sectionsDir, '08-footer.json'), 'utf-8'));

const P = 'ptech_';
const BONE = '#F3EEE5';
const INK  = '#1A1A1C';
const ACC  = '#B85C3C';

// ── Images (Unsplash, free license). alt is a hard client requirement. ───
// NOTE: at deploy these get uploaded to the WP media library so alt attaches
// reliably and we stop hotlinking. Subjects: lab benches, dentures, robot arms.
const MEDIA = 'https://apicaldental.com/wp-content/uploads/2026/12';
const IMG = {
  hero:  { id:65, url: MEDIA+'/botaidrx-lab-denture-finishing.jpg',
           alt: "Dental technician's hands finishing a denture with lab forceps and a shade guide on a workbench" },
  step1: { id:66, url: MEDIA+'/botaidrx-finished-bridge-on-cast.jpg',
           alt: 'A finished dental bridge on a plaster working cast on a lab bench' },
  step2: { id:67, url: MEDIA+'/botaidrx-overdenture-on-model.jpg',
           alt: 'A finished implant-retained overdenture on a dental lab model' },
  step3: { id:68, url: MEDIA+'/botaidrx-robotic-arm-workcell.jpg',
           alt: 'A white six-axis robotic arm in a clean automated workcell' },
  step4: { id:69, url: MEDIA+'/botaidrx-industrial-robot-arm.jpg',
           alt: 'A blue industrial robotic arm working on a manufacturing line' },
};

// ── widget helpers ──────────────────────────────────────────────────
const heading = (id, title, klass, opt = {}) => ({
  id: P + id, elType: 'widget', widgetType: 'heading',
  settings: { title, header_size: opt.h || 'h2', _css_classes: klass, ...(opt.set || {}) }
});
const text = (id, html, klass, opt = {}) => ({
  id: P + id, elType: 'widget', widgetType: 'text-editor',
  settings: { editor: html, _css_classes: klass, ...(opt.set || {}) }
});

// ── page-level stylesheet (loaded once at top of page) ───────────────
const PAGE_CSS = `
.ap-page *{box-sizing:border-box}
.ap-eyebrow{font-family:Inter;font-size:12px;font-weight:500;letter-spacing:2px;text-transform:uppercase;color:${INK};margin:0 0 4px}
.ap-eyebrow .elementor-heading-title{font:inherit;color:inherit;letter-spacing:inherit}
.ap-h1 .elementor-heading-title{font-family:Fraunces;font-size:clamp(2.1rem,1rem + 4.6vw,4.75rem);font-weight:300;line-height:1.04;letter-spacing:-2px;color:${INK};margin:0}
.ap-h2 .elementor-heading-title{font-family:Fraunces;font-size:clamp(1.85rem,1rem + 2.5vw,2.6rem);font-weight:300;line-height:1.12;letter-spacing:-1px;color:${INK};margin:0}
.ap-h2-italic .elementor-heading-title{font-family:Fraunces;font-style:italic;font-size:clamp(1.95rem,1rem + 2.5vw,2.8rem);font-weight:300;line-height:1.08;letter-spacing:-1.2px;color:${INK};margin:0}
.ap-cta-h .elementor-heading-title{font-family:Fraunces;font-style:italic;font-size:clamp(2.15rem,1rem + 5vw,4.75rem);font-weight:300;line-height:1.02;letter-spacing:-2px;color:${BONE};margin:0}
.ap-cta-eye .elementor-heading-title{font-family:Inter;font-size:12px;font-weight:500;letter-spacing:2px;text-transform:uppercase;color:${BONE};margin:0}
.ap-body{font-family:Inter;font-size:1.1875rem;line-height:1.7;color:rgba(26,26,28,0.88)}
.ap-body p{margin:0}
.ap-body-dark{font-family:Inter;font-size:1.1875rem;line-height:1.7;color:rgba(243,238,229,0.88);max-width:560px}
.ap-body-dark p{margin:0}
.ap-anchor-nav{font-family:Inter;font-size:13px;font-weight:500;letter-spacing:1.5px;text-transform:uppercase;margin:18px 0 0}
.ap-anchor-nav p{display:flex;gap:32px;flex-wrap:wrap;margin:0}
.ap-anchor-nav a{color:${INK};border-bottom:1px solid rgba(26,26,28,0.3);padding-bottom:4px;text-decoration:none;transition:border-color .2s}
.ap-anchor-nav a:hover{border-bottom-color:${INK}}
.ap-step-num .elementor-heading-title{font-family:Fraunces;font-style:italic;font-size:clamp(4.2rem,2rem + 5vw,6.5rem);font-weight:300;line-height:.9;letter-spacing:-4px;color:${ACC};margin:0 0 6px}
.ap-step-meta{font-family:Inter;border-top:1px solid rgba(26,26,28,0.15);padding-top:24px;margin-top:6px}
.ap-step-meta p{margin:0;display:flex;gap:32px;flex-wrap:wrap}
.ap-step-meta strong{display:block;font-size:10px;font-weight:600;letter-spacing:1.8px;text-transform:uppercase;color:rgba(26,26,28,0.55);margin-bottom:6px}
.ap-step-meta span{font-size:15px;color:${INK};font-weight:500}
/* How we rate - dark strip */
.ap-rate{font-family:Inter}
.ap-rate .rate-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:0;margin:40px 0 0}
.ap-rate .rate-item{padding:0 36px;border-left:1px solid rgba(243,238,229,0.14)}
.ap-rate .rate-item:first-child{padding-left:0;border-left:0}
.ap-rate .rate-name{font-family:Fraunces;font-size:clamp(1.5rem,1rem + 1.4vw,2rem);font-weight:300;letter-spacing:-.5px;color:${BONE};margin:0 0 14px}
.ap-rate .rate-item.is-proven .rate-name{font-style:italic;color:${ACC}}
.ap-rate .rate-desc{font-size:15px;line-height:1.65;color:rgba(243,238,229,0.78);margin:0}
.ap-rate .rate-scale{display:block;font-size:10px;font-weight:600;letter-spacing:1.8px;text-transform:uppercase;color:rgba(243,238,229,0.45);margin:0 0 20px}
@media(max-width:860px){.ap-rate .rate-grid{grid-template-columns:1fr;gap:28px}.ap-rate .rate-item{padding:0 0 0 20px;border-left:2px solid rgba(243,238,229,0.18)}.ap-rate .rate-item:first-child{padding-left:20px;border-left:2px solid rgba(243,238,229,0.18)}}
.ap-ds-row{font-family:Inter;border-bottom:1px solid rgba(26,26,28,0.14);padding:30px 0}
.ap-ds-row:first-of-type{border-top:1px solid rgba(26,26,28,0.14)}
.ap-ds-row p{display:grid;grid-template-columns:56px 1fr;column-gap:28px;row-gap:10px;margin:0}
.ap-ds-row .ap-idx{font-family:Fraunces;font-style:italic;font-size:15px;font-weight:300;color:${ACC};letter-spacing:.4px;font-variant-numeric:tabular-nums;grid-row:1 / 3;grid-column:1;align-self:start;padding-top:10px;line-height:1}
.ap-ds-row strong{font-family:Inter;font-size:12px;font-weight:600;letter-spacing:2.2px;text-transform:uppercase;color:rgba(26,26,28,0.55);grid-column:2;display:block;align-self:end}
.ap-ds-row .ap-val{font-family:Fraunces;font-size:clamp(1.5rem,1rem + 1.3vw,1.95rem);line-height:1.18;color:${INK};font-weight:300;font-variant-numeric:tabular-nums;letter-spacing:-.4px;grid-column:2;display:block}
.ap-ds-row .ap-val em{font-style:italic;color:rgba(26,26,28,0.45);font-size:.7em;letter-spacing:0;margin-left:8px;font-variant-numeric:normal}
.ap-price{font-family:Inter;font-size:13px;font-weight:500;letter-spacing:1.5px;text-transform:uppercase;color:rgba(243,238,229,0.6)}
.ap-price p{margin:0}
.ap-disclaimer{font-family:Inter;font-size:13px;line-height:1.6;color:rgba(243,238,229,0.5);max-width:620px}
.ap-disclaimer p{margin:0}
.ap-step-img img,.ap-hero-img img{filter:saturate(.85) contrast(1.05);object-fit:cover;width:100%;height:100%}
@media(max-width:768px){.ap-step-meta p{gap:18px}.ap-ds-row{padding:22px 0}.ap-ds-row p{grid-template-columns:1fr;row-gap:6px}.ap-ds-row .ap-idx{grid-row:auto;grid-column:1;padding-top:0;margin-bottom:4px}.ap-ds-row strong{grid-column:1}.ap-ds-row .ap-val{grid-column:1;font-size:1.4rem}}
`.trim();

const styles = text('styles', `<style>${PAGE_CSS}</style>`, '');

// ── HERO ─────────────────────────────────────────────────────────────
// First BotAidRx mention on the page -> carries the (TM). Later mentions: plain.
const hero = {
  id: P+'hero', elType:'section', isInner:false,
  settings: {
    layout:'boxed', content_width:{unit:'px',size:1320}, gap:'extended',
    padding:        {unit:'px',top:'200',right:'40',bottom:'130',left:'40',isLinked:false},
    padding_tablet: {unit:'px',top:'160',right:'32',bottom:'96', left:'32',isLinked:false},
    padding_mobile: {unit:'px',top:'120',right:'22',bottom:'68', left:'22',isLinked:false},
    background_background:'classic', background_color: BONE,
    structure:'27', css_classes: 'ap-page'
  },
  elements: [
    { id: P+'heroL', elType:'column',
      settings: { _column_size: 58, _inline_size_tablet: 100, content_position:'center',
                  space_between_widgets:{unit:'px',size:24} },
      elements: [
        styles,
        heading('heyebrow', 'BotAidRx™ · Dental lab robotics', 'ap-eyebrow', { h:'h6' }),
        heading('hh1', 'Diagnose before you buy.', 'ap-h1', { h:'h1', set:{ _animation:'fadeInUp', _animation_delay:120 } }),
        text('hsub', "<p>Every skill, rated honestly. BotAidRx tells your lab what a robot would need to do at your bench, which robots fit your space, and what&rsquo;s real today.</p>", 'ap-body', { set:{ _animation:'fadeInUp', _animation_delay:240 } }),
        text('hnav', '<p><a href="#how">How it works</a><a href="#rate">How we rate</a><a href="#adapters">Adapters</a><a href="#get">What you get</a></p>', 'ap-anchor-nav', { set:{ _animation:'fadeInUp', _animation_delay:360 } })
      ]
    },
    { id: P+'heroR', elType:'column',
      settings: { _column_size: 42, _inline_size_tablet: 100,
                  margin_tablet:{unit:'px',top:'48',right:'0',bottom:'0',left:'0',isLinked:false} },
      elements: [
        { id: P+'himg', elType:'widget', widgetType:'image',
          settings: { image: { id: IMG.hero.id, url: IMG.hero.url, alt: IMG.hero.alt }, alt: IMG.hero.alt,
                      image_size:'full', _css_classes:'ap-hero-img',
                      height:{unit:'px',size:640}, height_tablet:{unit:'px',size:460}, height_mobile:{unit:'px',size:360},
                      _animation:'fadeIn', _animation_delay:300 } }
      ]
    }
  ]
};

// ── PROCESS STEPS (How it works, alternating image / text) ───────────
const stepSec = ({i, anchor, kicker, title, body, specs, img, imgRight}) => {
  const textCol = {
    id: P+'st'+i+'t', elType:'column',
    settings: { _column_size: 50, _inline_size_tablet: 100, content_position:'center',
                space_between_widgets:{unit:'px',size:20},
                padding:{unit:'px',top:'0',right: imgRight ? '48' : '0', bottom:'0', left: imgRight ? '0' : '48', isLinked:false},
                padding_tablet:{unit:'px',top:'0',right:'0',bottom:'0',left:'0',isLinked:true} },
    elements: [
      heading('st'+i+'num', '0'+i,   'ap-step-num',   { h:'h2', set:{ _animation:'fadeInUp' } }),
      heading('st'+i+'k',   kicker,  'ap-eyebrow',    { h:'h6', set:{ _animation:'fadeInUp', _animation_delay:100 } }),
      heading('st'+i+'h',   title,   'ap-h2',         { h:'h2', set:{ _animation:'fadeInUp', _animation_delay:180 } }),
      text   ('st'+i+'b',   '<p>'+body+'</p>',  'ap-body', { set:{ _animation:'fadeInUp', _animation_delay:260 } }),
      text   ('st'+i+'m',   '<p>'+specs.map(s=>'<span><strong>'+s.k+'</strong>'+s.v+'</span>').join('')+'</p>',
              'ap-step-meta', { set:{ _animation:'fadeInUp', _animation_delay:340 } })
    ]
  };
  const imgCol = {
    id: P+'st'+i+'i', elType:'column',
    settings: { _column_size: 50, _inline_size_tablet: 100,
                margin_tablet:{unit:'px',top:'32',right:'0',bottom:'0',left:'0',isLinked:false} },
    elements: [
      { id: P+'st'+i+'img', elType:'widget', widgetType:'image',
        settings: { image:{id:img.id, url:img.url, alt:img.alt}, alt:img.alt, image_size:'full', _css_classes:'ap-step-img',
                    height:{unit:'px',size:540}, height_tablet:{unit:'px',size:400}, height_mobile:{unit:'px',size:300},
                    _animation:'fadeIn', _animation_delay:200 } }
    ]
  };
  return {
    id: P+'st'+i, elType:'section', isInner:false,
    settings: {
      layout:'boxed', content_width:{unit:'px',size:1320}, gap:'extended',
      padding:        {unit:'px',top:'110',right:'40',bottom:'110',left:'40',isLinked:false},
      padding_tablet: {unit:'px',top:'80', right:'32',bottom:'80', left:'32',isLinked:false},
      padding_mobile: {unit:'px',top:'56', right:'22',bottom:'56', left:'22',isLinked:false},
      background_background:'classic', background_color: BONE,
      border_border:'solid', border_width:{unit:'px',top:'1',right:'0',bottom:'0',left:'0',isLinked:false},
      border_color:'rgba(26,26,28,0.08)',
      structure:'22', _element_id: anchor
    },
    elements: imgRight ? [textCol, imgCol] : [imgCol, textCol]
  };
};

const step1 = stepSec({
  i:1, anchor:'how', imgRight:true,
  kicker:'STEP 01 · THE HISTORY',
  title:'A 10-minute intake.',
  body:'We ask about your lab, your products, and the three jobs you most want help with. No sales pitch, no account to open.',
  specs:[{k:'Format',v:'10-minute intake'},{k:'You name',v:'Your top 3 jobs'}],
  img: IMG.step1
});
const step2 = stepSec({
  i:2, anchor:'step02', imgRight:false,
  kicker:'STEP 02 · THE EXAM',
  title:'A short walk-through video.',
  body:'A phone walk-through of your lab so we can see what a robot would actually have to live with: benches, doorways, equipment and utilities.',
  specs:[{k:'Format',v:'Phone walk-through video'},{k:'We look at',v:'Benches · doorways · utilities'}],
  img: IMG.step2
});
const step3 = stepSec({
  i:3, anchor:'step03', imgRight:true,
  kicker:'STEP 03 · THE CONSULT',
  title:'A 20-minute recorded call.',
  body:'A recorded call with Dr. Ted Lewis, DMD, to go over what you showed us and what you want the bench to do. You keep the recording.',
  specs:[{k:'With',v:'Dr. Ted Lewis, DMD'},{k:'Length',v:'20 minutes, recorded'}],
  img: IMG.step3
});
const step4 = stepSec({
  i:4, anchor:'step04', imgRight:false,
  kicker:'STEP 04 · THE PRESCRIPTION',
  title:'Your BotAidRx report.',
  body:'A written report, delivered within three business days, that rates each skill and lays out what it would take to run it at your bench.',
  specs:[{k:'Delivery',v:'Within 3 business days'},{k:'Format',v:'Written BotAidRx report'}],
  img: IMG.step4
});

// ── HOW WE RATE (dark strip) ─────────────────────────────────────────
const RATE_HTML = `
<div class="rate-grid">
  <div class="rate-item is-proven">
    <span class="rate-scale">Strongest evidence</span>
    <p class="rate-name">Proven</p>
    <p class="rate-desc">This robot setup has done this job repeatedly in real working conditions.</p>
  </div>
  <div class="rate-item">
    <span class="rate-scale">Shown, not yet routine</span>
    <p class="rate-name">Demonstrated</p>
    <p class="rate-desc">It has been shown, but not yet proven in daily production.</p>
  </div>
  <div class="rate-item">
    <span class="rate-scale">Honest unknown</span>
    <p class="rate-name">Not yet proven</p>
    <p class="rate-desc">We haven&rsquo;t seen good evidence yet, and we tell you so.</p>
  </div>
</div>`.trim();

const rateSec = {
  id: P+'rate', elType:'section', isInner:false,
  settings: {
    layout:'boxed', content_width:{unit:'px',size:1320}, gap:'no',
    padding:        {unit:'px',top:'110',right:'40',bottom:'110',left:'40',isLinked:false},
    padding_tablet: {unit:'px',top:'80', right:'32',bottom:'80', left:'32',isLinked:false},
    padding_mobile: {unit:'px',top:'64', right:'22',bottom:'64', left:'22',isLinked:false},
    background_background:'classic', background_color: INK,
    _element_id:'rate'
  },
  elements: [{
    id: P+'ratecol', elType:'column', settings:{ _column_size:100, space_between_widgets:{unit:'px',size:0} },
    elements: [
      heading('ratek', 'HOW WE RATE', 'ap-cta-eye', { h:'h6', set:{ _animation:'fadeInUp', _margin:{unit:'px',top:'0',right:'0',bottom:'20',left:'0',isLinked:false} } }),
      heading('rateh', 'Every skill gets one of three ratings, with the evidence behind it.', 'ap-cta-h', { h:'h2', set:{ _animation:'fadeInUp', _animation_delay:120, typography_font_size:{unit:'rem',size:2.4} } }),
      text   ('rategrid', RATE_HTML, 'ap-rate', { set:{ _animation:'fadeInUp', _animation_delay:240 } })
    ]
  }]
};

// ── ADAPTERS (bone, text only) ───────────────────────────────────────
const adaptersSec = {
  id: P+'adapters', elType:'section', isInner:false,
  settings: {
    layout:'boxed', content_width:{unit:'px',size:980}, gap:'no',
    padding:        {unit:'px',top:'120',right:'40',bottom:'120',left:'40',isLinked:false},
    padding_tablet: {unit:'px',top:'88', right:'32',bottom:'88', left:'32',isLinked:false},
    padding_mobile: {unit:'px',top:'64', right:'22',bottom:'64', left:'22',isLinked:false},
    background_background:'classic', background_color: BONE,
    border_border:'solid', border_width:{unit:'px',top:'1',right:'0',bottom:'0',left:'0',isLinked:false},
    border_color:'rgba(26,26,28,0.1)', _element_id:'adapters'
  },
  elements: [{
    id: P+'adcol', elType:'column', settings:{ _column_size:100, space_between_widgets:{unit:'px',size:24} },
    elements: [
      heading('adk', 'ADAPTERS', 'ap-eyebrow', { h:'h6' }),
      heading('adh', 'Robot hands weren&rsquo;t built to hold lab instruments.', 'ap-h2-italic', { h:'h2', set:{ _animation:'fadeInUp', _animation_delay:100 } }),
      text   ('adb', "<p>Robot hands can&rsquo;t hold dental lab instruments the way a technician does. Dr. Lewis designs adapters that let robot hands grip real lab tools. Where your report finds a gap, you get a plan to close it.</p>", 'ap-body', { set:{ _animation:'fadeInUp', _animation_delay:200 } })
    ]
  }]
};

// ── WHAT YOU GET (data sheet) ────────────────────────────────────────
const dsRow = (i,k,v) => text('ds'+i, '<p><span class="ap-idx">0'+i+'</span><strong>'+k+'</strong><span class="ap-val">'+v+'</span></p>', 'ap-ds-row', { set:{ _animation:'fadeInUp', _animation_delay: 60*i } });

const datasheet = {
  id: P+'ds', elType:'section', isInner:false,
  settings: {
    layout:'boxed', content_width:{unit:'px',size:1080}, gap:'no',
    padding:        {unit:'px',top:'120',right:'40',bottom:'140',left:'40',isLinked:false},
    padding_tablet: {unit:'px',top:'88', right:'32',bottom:'100',left:'32',isLinked:false},
    padding_mobile: {unit:'px',top:'64', right:'22',bottom:'72', left:'22',isLinked:false},
    background_background:'classic', background_color: BONE,
    border_border:'solid', border_width:{unit:'px',top:'1',right:'0',bottom:'0',left:'0',isLinked:false},
    border_color:'rgba(26,26,28,0.1)', _element_id:'get'
  },
  elements: [{
    id: P+'dscol', elType:'column', settings:{ _column_size:100, space_between_widgets:{unit:'px',size:0} },
    elements: [
      heading('dsk', 'WHAT YOU GET', 'ap-eyebrow',   { h:'h6', set:{ _animation:'fadeInUp', _margin:{unit:'px',top:'0',right:'0',bottom:'22',left:'0',isLinked:false} } }),
      heading('dsh', 'One report. Everything you need to decide.', 'ap-h2-italic', { h:'h2', set:{ _animation:'fadeInUp', _animation_delay:120, _margin:{unit:'px',top:'0',right:'0',bottom:'72',left:'0',isLinked:false} } }),
      dsRow(1,'Rating table',          'A skill-by-skill rating for your top jobs'),
      dsRow(2,'Room-fit findings',     'Narrowest point, power, ventilation, Wi-Fi'),
      dsRow(3,'Robot shortlist',       'Two or three robots that fit, with lease or buy options'),
      dsRow(4,'Instrument + adapters', 'Where a tool needs an adapter, and the plan to close it'),
      dsRow(5,'30 / 60 / 90-day plan', 'A staged roadmap from today to a running bench')
    ]
  }]
};

// ── CTA (dark) — price + assessment ──────────────────────────────────
const ctaSec = {
  id: P+'cta', elType:'section', isInner:false,
  settings: {
    layout:'boxed', content_width:{unit:'px',size:1320},
    padding:        {unit:'px',top:'160',right:'40',bottom:'160',left:'40',isLinked:false},
    padding_tablet: {unit:'px',top:'120',right:'32',bottom:'120',left:'32',isLinked:false},
    padding_mobile: {unit:'px',top:'88', right:'22',bottom:'88', left:'22',isLinked:false},
    background_background:'classic', background_color: INK, _element_id:'start'
  },
  elements: [{
    id: P+'ctacol', elType:'column', settings:{ _column_size:100, space_between_widgets:{unit:'px',size:28} },
    elements: [
      heading('ctak', 'THE ASSESSMENT', 'ap-cta-eye', { h:'h6', set:{ _animation:'fadeInUp' } }),
      heading('ctah', 'Know what a robot can actually do at your bench.', 'ap-cta-h', { h:'h2', set:{ _animation:'fadeInUp', _animation_delay:120 } }),
      text   ('ctaprice', '<p>$750 · BotAidRx Lab Assessment</p>', 'ap-price', { set:{ _animation:'fadeInUp', _animation_delay:200 } }),
      { id: P+'ctabtn', elType:'widget', widgetType:'button',
        settings: { text:'Start your BotAidRx assessment', link:{ url:'/contact' },
                    background_color:ACC, button_text_color:BONE, hover_background_color:BONE, hover_color:INK,
                    border_radius:{unit:'px',top:'0',right:'0',bottom:'0',left:'0',isLinked:true},
                    text_padding:{unit:'px',top:'20',right:'32',bottom:'20',left:'32',isLinked:false},
                    selected_icon:{value:'fas fa-arrow-right',library:'fa-solid'}, icon_align:'right',
                    _animation:'fadeInUp', _animation_delay:300 } },
      text   ('ctadis', '<p>BotAidRx focuses on dental lab work. It does not advise on surgical or clinical robotics.</p>', 'ap-disclaimer', { set:{ _animation:'fadeInUp', _animation_delay:380, _margin:{unit:'px',top:'20',right:'0',bottom:'0',left:'0',isLinked:false} } })
    ]
  }]
};

// ── ASSEMBLE ─────────────────────────────────────────────────────────
const data = [nav, hero, step1, step2, step3, step4, rateSec, adaptersSec, datasheet, ctaSec, footer];
writeFileSync(resolve(here, 'technology.json'), JSON.stringify(data));
console.log('technology →', JSON.stringify(data).length, 'bytes');
