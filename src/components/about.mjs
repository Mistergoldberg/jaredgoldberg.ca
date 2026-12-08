import {readFileSync} from 'node:fs';
import {page,image,projectGrid,essayGrid,contact,escapeHTML as e} from './editorial.mjs';
import {essayEntry} from './field-guide.mjs';
import {professional} from './professional.mjs';
export const about=JSON.parse(readFileSync(new URL('../content/about.json',import.meta.url)));
export function extractAbout(source){
 const intro=source.match(/<section id="intro"[\s\S]*?<\/section>/)?.[0];
 const title=intro?.match(/<h1>([\s\S]*?)<\/h1>/)?.[1];
 const paragraphs=[...intro.matchAll(/<p>([\s\S]*?)<\/p>/g)].map(m=>m[1]);
 const principles=[...intro.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m=>m[1]);
 const subhead=intro.match(/<div class="subhead">([\s\S]*?)<\/div>/)?.[1];
 if(!title||paragraphs.length!==7||principles.length!==3||!subhead)throw new Error('Unreviewed About source structure');
 const metadata=(source.match(/<head>([\s\S]*?)<\/head>/)[1].match(/<meta (?:name="(?:description|twitter:[^"]+)"|property="[^"]+")[^>]*>|<link rel="canonical"[^>]*>|<script type="application\/ld\+json">[\s\S]*?<\/script>/g)||[]).join('\n');
 return {title,paragraphs,principles,subhead,metadata};
}
export function aboutPage(source){
 const a=extractAbout(source),p=a.paragraphs;
 const portrait={src:'/assets/about/jared-profile-600.webp',srcset:'/assets/about/jared-profile-360.webp 360w, /assets/about/jared-profile-600.webp 600w',sizes:'(max-width: 48rem) calc(100vw - 40px), (min-width: 90rem) 480px, 36vw',width:600,height:600,alt:about.images.portrait.alt};
 const proposal=id=>`<p data-editorial-proposal="${id}">${e(about.proposals[id].text)}</p>`;
 const body=`<article class="about-profile">
 <header class="about-hero wrap" id="intro"><div class="about-hero-copy"><p class="eyebrow"><span class="about-label-desktop">About Jared</span><span class="about-label-mobile">Jared Goldberg · Designer, writer &amp; builder</span></p><h1>${a.title}</h1><p class="about-subhead">${a.subhead}</p></div><figure class="about-portrait">${image(portrait,{eager:true})}<figcaption>Jared Goldberg · Designer, writer &amp; builder</figcaption></figure></header>
 <section class="about-question wrap" aria-labelledby="about-question-title"><p class="eyebrow">The thread through it all</p><h2 id="about-question-title">${e(about.question)}</h2></section>
 <section class="about-experiences wrap" aria-labelledby="experiences-title"><div class="about-section-label"><p class="eyebrow">Experience</p><h2 id="experiences-title">The experiences that shaped my thinking</h2></div>
 <div class="about-story" id="family-wholesale"><div><p class="eyebrow">Before the frameworks</p><h3>Bottling glitter.<br>Learning expectations.</h3></div><div class="about-prose"><p>${p[0]}</p>${proposal('family')}</div></div>
 <div class="about-china" id="china"><figure>${image(professional.featured.hero)}<figcaption>${e(professional.featured.hero.caption)}</figcaption></figure><div class="about-prose"><p class="eyebrow">Over a decade in China</p><h3>Products, people<br>and the space between.</h3><p>${p[1]}</p><a class="text-link" href="/work/china.html">Read the China account <span aria-hidden="true">↗</span></a></div></div>
 <div class="about-story" id="retail"><div><p class="eyebrow">Inside Canadian retail</p><h3>Where systems<br>meet the shelf.</h3></div><div class="about-prose"><p>${p[2]}</p>${proposal('retail')}<nav class="about-context-links" aria-label="Professional accounts"><a href="/work/loblaw.html">Loblaw ↗</a><a href="/work/walmart.html">Walmart ↗</a><a href="/work/canadian-tire.html">Canadian Tire ↗</a></nav></div></div>
 </section>
 <section class="about-inquiry" id="independent-practice" aria-labelledby="inquiry-title"><div class="wrap about-inquiry-grid"><div><p class="eyebrow">An independent practice</p><h2 id="inquiry-title">Different forms,<br>same inquiry.</h2></div><div class="about-prose"><p>${p[3]}</p><p>${p[5]}</p></div></div></section>
 <section class="about-education wrap" id="education" aria-labelledby="education-title"><div><p class="eyebrow">Putting the questions to work</p><h2 id="education-title">Build something real.</h2></div><div class="about-prose">${proposal('education')}<p>What happens when kids learn money by using it?</p><a class="text-link" href="/projects/the-money-club/maiden-voyage/">Read the first pilot’s field notes <span aria-hidden="true">↗</span></a></div></section>
 </article>
 ${projectGrid({compact:true,introduction:'Art, software, photography and education.'})}
 <section class="about-method wrap" id="approach" aria-labelledby="approach-title"><div class="about-method-heading"><p class="eyebrow">How I approach problems</p><h2 id="approach-title">${p[4]}</h2></div><ol>${a.principles.map((principle,i)=>`<li><span aria-hidden="true">0${i+1}</span><p>${principle}</p></li>`).join('')}</ol></section>
 ${essayGrid(about.essaySelections.map(essayEntry))}
 <section class="about-index wrap" id="adventure" aria-labelledby="about-index-title"><h2 id="about-index-title">The wider practice</h2><div class="about-prose"><p>${p[6]}</p><nav class="about-context-links" aria-label="Continue exploring"><a href="/work/">Professional accounts ↗</a><a href="/writing/">The Field Guide ↗</a><a href="/projects/capital-works/">Capability Works ↗</a><a href="/projects/the-money-club/">The Money Club ↗</a></nav></div></section>${contact()}`;
 return page({title:'About | Jared Goldberg',path:'/about/',body,originalMetadata:a.metadata});
}
